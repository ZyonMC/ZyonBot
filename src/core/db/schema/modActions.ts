import {
	index,
	integer,
	pgEnum,
	pgTable,
	serial,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

export const modActionType = pgEnum("mod_action_type", [
	"WARN",
	"MUTE",
	"UNMUTE",
	"KICK",
	"BAN",
	"UNBAN",
	"PURGE",
	"LOCK",
	"UNLOCK",
	"SLOWMODE",
]);

/** Single audit trail for every moderation action. Warns are rows with `revokedAt = null`. */
export const modActions = pgTable(
	"mod_actions",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		caseNumber: serial("case_number").notNull(),
		type: modActionType("type").notNull(),
		/** User id, or channel id for channel-wide actions (purge, lock, slowmode). */
		targetId: text("target_id").notNull(),
		moderatorId: text("moderator_id").notNull(),
		reason: text("reason").notNull(),
		durationMs: integer("duration_ms"),
		revokedAt: timestamp("revoked_at"),
		createdAt: timestamp("created_at").notNull().defaultNow(),
	},
	(t) => [index("mod_actions_target_idx").on(t.targetId, t.type)],
);

export type ModAction = typeof modActions.$inferSelect;
export type NewModAction = typeof modActions.$inferInsert;
