import {
	Command,
	type CommandContext,
	createIntegerOption,
	Declare,
	Options,
} from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import { ui } from "../../shared";
import { record } from "./moderation.service";

const options = {
	seconds: createIntegerOption({
		description: "Segundos entre mensajes (0 = desactivar)",
		min_value: 0,
		max_value: 21_600,
		required: true,
	}),
};

@Declare({
	name: "slowmode",
	description: "Configura el modo lento del canal",
	props: { requiredRoles: ROLE_GROUPS.MODERATORS },
})
@Options(options)
export default class SlowmodeCommand extends Command {
	override async run(ctx: CommandContext<typeof options>) {
		const { seconds } = ctx.options;
		await ctx.client.channels.edit(ctx.channelId, {
			rate_limit_per_user: seconds,
		});
		await record(ctx.client, {
			type: "SLOWMODE",
			targetId: ctx.channelId,
			moderatorId: ctx.author.id,
			reason: `${seconds}s`,
			durationMs: seconds * 1000,
		});
		return ctx.write(
			ui.ephemeral(
				ui.success(
					seconds ? `Modo lento: ${seconds}s` : "Modo lento desactivado",
				),
			),
		);
	}
}
