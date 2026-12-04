import type { CommandContext } from "seyfert";
import { ROLES } from "../../core/config";
import { ui } from "../../shared";
import { record } from "./moderation.service";

/** Denies/restores SendMessages for the verified role in the current channel. */
export async function setChannelLocked(ctx: CommandContext, locked: boolean) {
	await ctx.client.channels.editOverwrite(ctx.channelId, ROLES.VERIFIED, {
		type: 0,
		allow: locked ? [] : ["SendMessages"],
		deny: locked ? ["SendMessages"] : [],
	});
	await record(ctx.client, {
		type: locked ? "LOCK" : "UNLOCK",
		targetId: ctx.channelId,
		moderatorId: ctx.author.id,
		reason: locked ? "Canal bloqueado" : "Canal desbloqueado",
	});
	return ctx.write(
		ui.reply(
			locked
				? ui.error("🔒 Canal bloqueado")
				: ui.success("🔓 Canal desbloqueado"),
		),
	);
}
