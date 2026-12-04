import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const suggestions = pgTable("suggestions", {
	messageId: text("message_id").primaryKey(),
	authorId: text("author_id").notNull(),
	content: text("content").notNull(),
	createdAt: timestamp("created_at").notNull().defaultNow(),
});
