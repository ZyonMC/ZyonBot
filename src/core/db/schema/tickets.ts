import {
	index,
	jsonb,
	pgEnum,
	pgTable,
	serial,
	smallint,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

export const ticketStatus = pgEnum("ticket_status", [
	"OPEN",
	"CLAIMED",
	"CLOSED",
]);

export const tickets = pgTable(
	"tickets",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		/** Human-friendly sequential number (#0001). */
		number: serial("number").notNull(),
		channelId: text("channel_id").notNull().unique(),
		ownerId: text("owner_id").notNull(),
		category: text("category").notNull(),
		status: ticketStatus("status").notNull().default("OPEN"),
		claimedById: text("claimed_by_id"),
		closedById: text("closed_by_id"),
		addedUserIds: jsonb("added_user_ids")
			.$type<string[]>()
			.notNull()
			.default([]),
		transcriptId: text("transcript_id"),
		createdAt: timestamp("created_at").notNull().defaultNow(),
		closedAt: timestamp("closed_at"),
	},
	(t) => [
		index("tickets_owner_idx").on(t.ownerId),
		index("tickets_status_idx").on(t.status),
	],
);

export type Ticket = typeof tickets.$inferSelect;
export type TicketStatus = Ticket["status"];

export const ticketRatings = pgTable("ticket_ratings", {
	ticketId: uuid("ticket_id")
		.primaryKey()
		.references(() => tickets.id, { onDelete: "cascade" }),
	stars: smallint("stars"),
	messageId: text("message_id"),
	createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const ticketBlacklist = pgTable("ticket_blacklist", {
	userId: text("user_id").primaryKey(),
	reason: text("reason").notNull(),
	createdAt: timestamp("created_at").notNull().defaultNow(),
});
