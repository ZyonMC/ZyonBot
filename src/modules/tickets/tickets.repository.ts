import { and, desc, eq, inArray, sql } from "drizzle-orm";
import {
	db,
	one,
	type Ticket,
	type TicketStatus,
	ticketBlacklist,
	ticketRatings,
	tickets,
} from "../../core/db";

export const findByChannel = async (channelId: string) =>
	(
		await db
			.select()
			.from(tickets)
			.where(eq(tickets.channelId, channelId))
			.limit(1)
	)[0];

export const findById = async (id: string) =>
	(await db.select().from(tickets).where(eq(tickets.id, id)).limit(1))[0];

/** Reserves the next human-friendly ticket number (#0001…) from the table's sequence. */
export async function reserveNumber() {
	const rows = await db.execute<{ n: number }>(
		sql`select nextval('tickets_number_seq')::int as n`,
	);
	return one(rows).n;
}

export const insert = async (values: typeof tickets.$inferInsert) =>
	one(await db.insert(tickets).values(values).returning());

export const countActiveByOwner = async (ownerId: string) =>
	one(
		await db
			.select({ n: sql<number>`count(*)::int` })
			.from(tickets)
			.where(
				and(
					eq(tickets.ownerId, ownerId),
					inArray(tickets.status, ["OPEN", "CLAIMED"]),
				),
			),
	).n;

/**
 * Atomic state transition: only applies if the ticket is currently in one of `from`.
 * Returns the updated ticket, or undefined if the state didn't match (e.g. double click).
 */
export async function transition(
	channelId: string,
	from: TicketStatus[],
	patch: Partial<Ticket>,
) {
	const [updated] = await db
		.update(tickets)
		.set(patch)
		.where(and(eq(tickets.channelId, channelId), inArray(tickets.status, from)))
		.returning();
	return updated;
}

export const setAddedUsers = async (
	channelId: string,
	addedUserIds: string[],
) =>
	one(
		await db
			.update(tickets)
			.set({ addedUserIds })
			.where(eq(tickets.channelId, channelId))
			.returning(),
	);

export const setTranscript = (channelId: string, transcriptId: string) =>
	db
		.update(tickets)
		.set({ transcriptId })
		.where(eq(tickets.channelId, channelId));

// ── Blacklist ──
export const findBlacklisted = async (userId: string) =>
	(
		await db
			.select()
			.from(ticketBlacklist)
			.where(eq(ticketBlacklist.userId, userId))
			.limit(1)
	)[0];

export const addToBlacklist = (userId: string, reason: string) =>
	db
		.insert(ticketBlacklist)
		.values({ userId, reason })
		.onConflictDoUpdate({ target: ticketBlacklist.userId, set: { reason } });

export const removeFromBlacklist = async (userId: string) =>
	(
		await db
			.delete(ticketBlacklist)
			.where(eq(ticketBlacklist.userId, userId))
			.returning()
	).length > 0;

export const listBlacklist = () =>
	db.select().from(ticketBlacklist).orderBy(desc(ticketBlacklist.createdAt));

// ── Ratings ──
export const createRating = (ticketId: string) =>
	db.insert(ticketRatings).values({ ticketId }).onConflictDoNothing();

/** Records the stars once; returns false if it was already rated. */
export async function saveRating(ticketId: string, stars: number) {
	const updated = await db
		.update(ticketRatings)
		.set({ stars })
		.where(
			and(
				eq(ticketRatings.ticketId, ticketId),
				sql`${ticketRatings.stars} is null`,
			),
		)
		.returning();
	return updated.length > 0;
}
