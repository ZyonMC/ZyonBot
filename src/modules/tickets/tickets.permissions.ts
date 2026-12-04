import { PermissionFlagsBits as P } from "seyfert/lib/types";
import { ROLES } from "../../core/config";
import type { Ticket } from "../../core/db";

const ROLE = 0;
const MEMBER = 1;

const PARTICIPANT =
	P.ViewChannel |
	P.SendMessages |
	P.AttachFiles |
	P.EmbedLinks |
	P.ReadMessageHistory;
const READ_ONLY = P.ViewChannel | P.ReadMessageHistory;

type Overwrite = { id: string; type: 0 | 1; allow?: string; deny?: string };
const allow = (id: string, type: 0 | 1, bits: bigint): Overwrite => ({
	id,
	type,
	allow: bits.toString(),
});
const deny = (id: string, type: 0 | 1, bits: bigint): Overwrite => ({
	id,
	type,
	deny: bits.toString(),
});

export type TicketAccess = Pick<
	Ticket,
	"ownerId" | "addedUserIds" | "status" | "claimedById"
>;

/**
 * Full permission overwrite set for a ticket channel, derived purely from its state.
 * Always applied as a whole so channel permissions can never drift from the database.
 *
 *  OPEN    → owner + added users + staff can talk
 *  CLAIMED → same, but only the claimer (not the whole staff role) can talk
 *  CLOSED  → owner/added users lose access, staff keeps read-only
 */
export function ticketOverwrites(
	guildId: string,
	ticket: TicketAccess,
): Overwrite[] {
	const overwrites = [deny(guildId, ROLE, P.ViewChannel)];

	if (ticket.status === "CLOSED") {
		overwrites.push(allow(ROLES.STAFF, ROLE, READ_ONLY));
		return overwrites;
	}

	for (const userId of [ticket.ownerId, ...ticket.addedUserIds])
		overwrites.push(allow(userId, MEMBER, PARTICIPANT));

	if (ticket.status === "CLAIMED" && ticket.claimedById) {
		overwrites.push({
			id: ROLES.STAFF,
			type: ROLE,
			allow: READ_ONLY.toString(),
			deny: P.SendMessages.toString(),
		});
		overwrites.push(allow(ticket.claimedById, MEMBER, PARTICIPANT));
	} else {
		overwrites.push(allow(ROLES.STAFF, ROLE, PARTICIPANT));
	}
	return overwrites;
}
