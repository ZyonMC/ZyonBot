import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
	discordId: text("discord_id").primaryKey(),
	joinedAt: timestamp("joined_at").notNull().defaultNow(),
});
