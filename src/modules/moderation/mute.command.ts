import {
	Command,
	type CommandContext,
	createStringOption,
	createUserOption,
	Declare,
	Options,
} from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import { parseDuration, ui } from "../../shared";
import { runMemberAction } from "./moderation.action";

const MAX_TIMEOUT_MS = 28 * 86_400_000; // Discord limit: 28 days

const options = {
	user: createUserOption({
		description: "Usuario a silenciar",
		required: true,
	}),
	duration: createStringOption({
		description: "Duración: 30m, 2h, 7d",
		required: true,
	}),
	reason: createStringOption({ description: "Razón del silencio" }),
};

@Declare({
	name: "mute",
	description: "Silencia a un usuario",
	props: { requiredRoles: ROLE_GROUPS.MODERATORS },
})
@Options(options)
export default class MuteCommand extends Command {
	override run(ctx: CommandContext<typeof options>) {
		const { user, duration, reason } = ctx.options;
		const durationMs = parseDuration(duration);

		if (!durationMs || durationMs > MAX_TIMEOUT_MS) {
			return ctx.write(
				ui.ephemeral(
					ui.error("Duración inválida", "Usa `30m`, `2h` o `7d` (máximo 28d)."),
				),
			);
		}

		return runMemberAction({
			ctx,
			user,
			reason,
			durationMs,
			type: "MUTE",
			title: "Usuario silenciado",
			apply: (member, why) => member.timeout(durationMs, why),
		});
	}
}
