import type { UsingClient } from "seyfert";
import { ChannelType } from "seyfert/lib/types";
import { CHANNELS, ROLE_GROUPS } from "../../core/config";
import type { Ticket } from "../../core/db";
import { UserError } from "../../core/errors";
import { hasAnyRole } from "../../shared";
import { MAX_ACTIVE_TICKETS_PER_USER } from "./tickets.ids";
import { type TicketAccess, ticketOverwrites } from "./tickets.permissions";
import * as repo from "./tickets.repository";
import { archiveTicket } from "./tickets.transcript";
import { getTicketType } from "./tickets.types";
import { ratingMessage, welcomeMessage } from "./tickets.ui";

export interface Actor {
	id: string;
	username: string;
	roles: readonly string[];
}

export const isStaff = (actor: Actor) =>
	ROLE_GROUPS.STAFF.some((role) => actor.roles.includes(role));

export function assertStaff(actor: Actor) {
	if (!isStaff(actor)) throw new UserError("Solo el staff puede hacer esto.");
}

/** Loads the ticket bound to a channel or fails with a friendly error. */
export async function requireTicket(channelId: string) {
	const ticket = await repo.findByChannel(channelId);
	if (!ticket) throw new UserError("Este canal no es un ticket.");
	return ticket;
}

const syncPermissions = (
	client: UsingClient,
	guildId: string,
	ticket: Ticket,
) =>
	client.channels.edit(ticket.channelId, {
		permission_overwrites: ticketOverwrites(guildId, ticket),
	});

const wrongState = () =>
	new UserError("El ticket no está en un estado válido para esa acción.");

interface OpenInput {
	guildId: string;
	user: { id: string };
	typeId: string;
	answers: Record<string, string>;
}

export async function openTicket(
	client: UsingClient,
	{ guildId, user, typeId, answers }: OpenInput,
) {
	const type = getTicketType(typeId);
	if (!type) throw new UserError("Categoría de ticket desconocida.");

	const blacklisted = await repo.findBlacklisted(user.id);
	if (blacklisted)
		throw new UserError(
			`Estás en la lista negra de tickets.\n**Razón:** ${blacklisted.reason}`,
		);

	if ((await repo.countActiveByOwner(user.id)) >= MAX_ACTIVE_TICKETS_PER_USER) {
		throw new UserError(
			`Ya tienes ${MAX_ACTIVE_TICKETS_PER_USER} tickets abiertos. Cierra uno para abrir otro.`,
		);
	}

	const number = await repo.reserveNumber();
	const draft: TicketAccess = {
		ownerId: user.id,
		addedUserIds: [],
		status: "OPEN",
		claimedById: null,
	};

	const channel = await client.guilds.channels.create(guildId, {
		name: `${type.channelPrefix}-${String(number).padStart(4, "0")}`,
		type: ChannelType.GuildText,
		parent_id: type.categoryId,
		permission_overwrites: ticketOverwrites(guildId, draft),
	});

	// Never leave an orphan channel if persistence fails.
	const ticket = await repo
		.insert({
			number,
			channelId: channel.id,
			ownerId: user.id,
			category: type.id,
		})
		.catch(async (error) => {
			await client.channels.delete(channel.id).catch(() => undefined);
			throw error;
		});

	await client.messages.write(
		channel.id,
		welcomeMessage(type, ticket, answers),
	);

	return ticket;
}

export async function claimTicket(
	client: UsingClient,
	guildId: string,
	actor: Actor,
	channelId: string,
) {
	assertStaff(actor);
	const ticket = await repo.transition(channelId, ["OPEN"], {
		status: "CLAIMED",
		claimedById: actor.id,
	});
	if (!ticket)
		throw new UserError("Este ticket ya fue reclamado o está cerrado.");
	await syncPermissions(client, guildId, ticket);
	return ticket;
}

export async function unclaimTicket(
	client: UsingClient,
	guildId: string,
	actor: Actor,
	channelId: string,
) {
	const current = await requireTicket(channelId);
	if (
		current.claimedById !== actor.id &&
		!hasAnyRole(actor.roles, ROLE_GROUPS.MODERATORS)
	) {
		throw new UserError(
			"Solo quien reclamó el ticket (o un moderador) puede liberarlo.",
		);
	}
	const ticket = await repo.transition(channelId, ["CLAIMED"], {
		status: "OPEN",
		claimedById: null,
	});
	if (!ticket) throw wrongState();
	await syncPermissions(client, guildId, ticket);
	return ticket;
}

/** Owner or staff can close. Locks the channel, archives a transcript and asks the owner for a rating. */
export async function closeTicket(
	client: UsingClient,
	guildId: string,
	actor: Actor,
	channelId: string,
) {
	const current = await requireTicket(channelId);
	if (current.ownerId !== actor.id) assertStaff(actor);

	const ticket = await repo.transition(channelId, ["OPEN", "CLAIMED"], {
		status: "CLOSED",
		closedById: actor.id,
		closedAt: new Date(),
	});
	if (!ticket) throw new UserError("Este ticket ya está cerrado.");

	await syncPermissions(client, guildId, ticket);
	await archiveTicket(client, ticket).catch((e) =>
		client.logger.error("transcript:", e),
	);
	await requestRating(client, ticket);
	return ticket;
}

export async function reopenTicket(
	client: UsingClient,
	guildId: string,
	actor: Actor,
	channelId: string,
) {
	assertStaff(actor);
	const ticket = await repo.transition(channelId, ["CLOSED"], {
		status: "OPEN",
		claimedById: null,
		closedById: null,
		closedAt: null,
	});
	if (!ticket) throw wrongState();
	await syncPermissions(client, guildId, ticket);
	return ticket;
}

export async function deleteTicket(
	client: UsingClient,
	actor: Actor,
	channelId: string,
) {
	assertStaff(actor);
	const ticket = await requireTicket(channelId);
	if (ticket.status !== "CLOSED")
		throw new UserError("Cierra el ticket antes de borrarlo.");
	await client.channels.delete(channelId);
}

export async function addUser(
	client: UsingClient,
	guildId: string,
	actor: Actor,
	channelId: string,
	userId: string,
) {
	assertStaff(actor);
	const ticket = await requireTicket(channelId);
	if (ticket.status === "CLOSED")
		throw new UserError("El ticket está cerrado.");
	if (userId === ticket.ownerId || ticket.addedUserIds.includes(userId))
		throw new UserError("Ese usuario ya está en el ticket.");

	const updated = await repo.setAddedUsers(channelId, [
		...ticket.addedUserIds,
		userId,
	]);
	await syncPermissions(client, guildId, updated);
}

export async function removeUser(
	client: UsingClient,
	guildId: string,
	actor: Actor,
	channelId: string,
	userId: string,
) {
	assertStaff(actor);
	const ticket = await requireTicket(channelId);
	if (!ticket.addedUserIds.includes(userId))
		throw new UserError("Ese usuario no fue añadido a este ticket.");

	const updated = await repo.setAddedUsers(
		channelId,
		ticket.addedUserIds.filter((id) => id !== userId),
	);
	await syncPermissions(client, guildId, updated);
}

export async function renameTicket(
	client: UsingClient,
	actor: Actor,
	channelId: string,
	name: string,
) {
	assertStaff(actor);
	await requireTicket(channelId);
	await client.channels.edit(channelId, { name });
}

// ── Rating ──

async function requestRating(client: UsingClient, ticket: Ticket) {
	await repo.createRating(ticket.id);
	const dm = await client.users.createDM(ticket.ownerId).catch(() => null);
	if (dm)
		await client.messages
			.write(dm.id, ratingMessage(ticket))
			.catch(() => undefined); // DMs may be closed
}

/** Stores the stars (once) and mirrors them to the ratings channel when configured. */
export async function rateTicket(
	client: UsingClient,
	ticketId: string,
	userId: string,
	stars: number,
) {
	const ticket = await repo.findById(ticketId);
	if (!ticket || ticket.ownerId !== userId)
		throw new UserError("No puedes calificar este ticket.");
	if (!(await repo.saveRating(ticketId, stars)))
		throw new UserError("Ya calificaste este ticket.");

	if (CHANNELS.QUALIFICATIONS) {
		await client.messages.write(CHANNELS.QUALIFICATIONS, {
			content: `⭐ Ticket #${ticket.number} calificado con **${stars}/5** por <@${userId}>.`,
		});
	}
}
