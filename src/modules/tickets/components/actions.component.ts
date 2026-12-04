import { ComponentCommand, type ComponentContext } from "seyfert";
import { ui } from "../../../shared";
import { patterns, type TicketAction } from "../tickets.ids";
import * as service from "../tickets.service";
import { archiveTicket } from "../tickets.transcript";
import { closedMessage, confirmCloseMessage } from "../tickets.ui";

type Ctx = ComponentContext<"Button">;

/** Each ticket button maps to one handler; add a button = add a TicketAction + an entry here. */
const handlers: Record<
	TicketAction,
	(ctx: Ctx, actor: service.Actor, guildId: string) => unknown
> = {
	claim: async (ctx, actor, guildId) => {
		await service.claimTicket(ctx.client, guildId, actor, ctx.channelId);
		return ctx.write(
			ui.reply(ui.success("Ticket reclamado", `Atendido por <@${actor.id}>.`)),
		);
	},

	unclaim: async (ctx, actor, guildId) => {
		await service.unclaimTicket(ctx.client, guildId, actor, ctx.channelId);
		return ctx.write(
			ui.reply(
				ui.info("Ticket liberado", `<@${actor.id}> ya no atiende este ticket.`),
			),
		);
	},

	close: async (ctx, actor) => {
		const ticket = await service.requireTicket(ctx.channelId);
		if (ticket.ownerId !== actor.id) service.assertStaff(actor);
		return ctx.write(confirmCloseMessage());
	},

	"confirm-close": async (ctx, actor, guildId) => {
		await ctx.deferUpdate();
		await service.closeTicket(ctx.client, guildId, actor, ctx.channelId);
		return ctx.client.messages.write(ctx.channelId, closedMessage(actor.id));
	},

	reopen: async (ctx, actor, guildId) => {
		await service.reopenTicket(ctx.client, guildId, actor, ctx.channelId);
		return ctx.write(
			ui.reply(
				ui.success("Ticket re-abierto", `Re-abierto por <@${actor.id}>.`),
			),
		);
	},

	transcript: async (ctx, actor) => {
		service.assertStaff(actor);
		await ctx.deferReply(true);
		await archiveTicket(ctx.client, await service.requireTicket(ctx.channelId));
		return ctx.editOrReply(
			ui.ephemeral(
				ui.success("Transcript enviado", "Revisa el canal de logs de tickets."),
			),
		);
	},

	delete: async (ctx, actor) => {
		service.assertStaff(actor);
		const ticket = await service.requireTicket(ctx.channelId);
		if (ticket.status === "CLOSED") {
			await ctx.write(
				ui.reply(
					ui.error("Eliminando ticket", "Este canal se borrará en 5 segundos."),
				),
			);
			await Bun.sleep(5_000);
		}
		return service.deleteTicket(ctx.client, actor, ctx.channelId); // throws the proper error if not closed
	},
};

/** Single entry point for every ticket button. */
export default class TicketActionButtons extends ComponentCommand {
	override componentType = "Button" as const;
	override customId = patterns.action;

	override run(ctx: Ctx) {
		const action = patterns.action.exec(ctx.customId)?.[1] as TicketAction;
		const actor: service.Actor = {
			id: ctx.author.id,
			username: ctx.author.username,
			roles: ctx.member?.roles.keys ?? [],
		};
		return handlers[action](ctx, actor, ctx.guildId ?? "");
	}
}
