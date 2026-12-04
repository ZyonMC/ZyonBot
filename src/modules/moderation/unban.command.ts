import {
	Command,
	type CommandContext,
	createStringOption,
	Declare,
	Options,
} from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import { requireGuildId } from "../../core/guild";
import { ui } from "../../shared";
import { DEFAULT_REASON } from "./moderation.action";
import { record } from "./moderation.service";

const options = {
	user_id: createStringOption({
		description: "ID del usuario baneado",
		required: true,
	}),
	reason: createStringOption({ description: "Razón del desbaneo" }),
};

@Declare({
	name: "unban",
	description: "Desbanea a un usuario",
	props: { requiredRoles: ROLE_GROUPS.ADMINS },
})
@Options(options)
export default class UnbanCommand extends Command {
	override async run(ctx: CommandContext<typeof options>) {
		const { user_id: userId, reason = DEFAULT_REASON } = ctx.options;

		const ban = await ctx.client.bans
			.fetch(requireGuildId(ctx), userId)
			.catch(() => null);
		if (!ban)
			return ctx.write(
				ui.ephemeral(
					ui.error("No baneado", "Ese usuario no tiene un ban activo."),
				),
			);

		await ctx.client.bans.remove(requireGuildId(ctx), userId, reason);
		const action = await record(ctx.client, {
			type: "UNBAN",
			targetId: userId,
			moderatorId: ctx.author.id,
			reason,
		});
		return ctx.write(
			ui.ephemeral(
				ui.success(
					`Usuario desbaneado · Caso #${action.caseNumber}`,
					`<@${userId}>`,
				),
			),
		);
	}
}
