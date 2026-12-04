import type { CommandContext, InteractionGuildMember, User } from "seyfert";
import type { ModAction } from "../../core/db";
import { ui } from "../../shared";
import { resolveTarget } from "./moderation.guard";
import { record } from "./moderation.service";

export const DEFAULT_REASON = "Sin razón";

interface MemberAction {
	ctx: Pick<CommandContext, "author" | "client" | "write">;
	user: User | InteractionGuildMember;
	type: ModAction["type"];
	title: string;
	reason?: string;
	durationMs?: number;
	/** Performs the actual Discord call. */
	apply: (member: InteractionGuildMember, reason: string) => Promise<unknown>;
}

/** Shared pipeline of every member-targeted command: guard → apply → audit → reply. */
export async function runMemberAction({
	ctx,
	user,
	type,
	title,
	reason = DEFAULT_REASON,
	durationMs,
	apply,
}: MemberAction) {
	const member = await resolveTarget(ctx, user);
	if (!member) return;

	await apply(member, reason);
	const action = await record(ctx.client, {
		type,
		targetId: member.id,
		moderatorId: ctx.author.id,
		reason,
		durationMs,
	});

	return ctx.write(
		ui.ephemeral(
			ui.success(
				`${title} · Caso #${action.caseNumber}`,
				`**Usuario:** ${member.username}\n**Razón:** ${reason}`,
			),
		),
	);
}
