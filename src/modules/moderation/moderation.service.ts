import { and, desc, eq, isNull } from "drizzle-orm";
import { Embed, type UsingClient } from "seyfert";
import { LOG_CHANNELS } from "../../core/config";
import {
	db,
	type ModAction,
	modActions,
	type NewModAction,
} from "../../core/db";

const COLORS: Record<
	ModAction["type"],
	"Red" | "Orange" | "Green" | "Blue" | "Yellow"
> = {
	BAN: "Red",
	KICK: "Orange",
	MUTE: "Orange",
	WARN: "Yellow",
	UNBAN: "Green",
	UNMUTE: "Green",
	UNLOCK: "Green",
	LOCK: "Blue",
	PURGE: "Blue",
	SLOWMODE: "Blue",
};

/** Persists an action and mirrors it to the moderation log channel (when configured). */
export async function record(
	client: UsingClient,
	action: NewModAction,
): Promise<ModAction> {
	const [saved] = await db.insert(modActions).values(action).returning();
	if (!saved) throw new Error("mod action was not persisted");
	await announce(client, saved);
	return saved;
}

async function announce(client: UsingClient, action: ModAction) {
	if (!LOG_CHANNELS.MODERATION) return;
	const embed = new Embed()
		.setColor(COLORS[action.type])
		.setTitle(`Caso #${action.caseNumber} · ${action.type}`)
		.addFields(
			{
				name: "Objetivo",
				value: `<@${action.targetId}> (\`${action.targetId}\`)`,
				inline: true,
			},
			{ name: "Moderador", value: `<@${action.moderatorId}>`, inline: true },
			{ name: "Razón", value: action.reason },
		)
		.setTimestamp();
	await client.messages
		.write(LOG_CHANNELS.MODERATION, { embeds: [embed] })
		.catch((e) => client.logger.error("audit log:", e));
}

const activeWarns = (userId: string) =>
	and(
		eq(modActions.targetId, userId),
		eq(modActions.type, "WARN"),
		isNull(modActions.revokedAt),
	);

export const countWarns = async (userId: string) =>
	(await db.select().from(modActions).where(activeWarns(userId))).length;

export const listWarns = (userId: string) =>
	db
		.select()
		.from(modActions)
		.where(activeWarns(userId))
		.orderBy(desc(modActions.createdAt));

/** Revokes the most recent active warn. Returns it, or undefined when there was none. */
export async function revokeLastWarn(userId: string) {
	const [last] = await listWarns(userId);
	if (!last) return undefined;
	await db
		.update(modActions)
		.set({ revokedAt: new Date() })
		.where(eq(modActions.id, last.id));
	return last;
}

export async function revokeAllWarns(userId: string) {
	const revoked = await db
		.update(modActions)
		.set({ revokedAt: new Date() })
		.where(activeWarns(userId))
		.returning({ id: modActions.id });
	return revoked.length;
}

export const history = (targetId: string, limit = 10) =>
	db
		.select()
		.from(modActions)
		.where(eq(modActions.targetId, targetId))
		.orderBy(desc(modActions.createdAt))
		.limit(limit);
