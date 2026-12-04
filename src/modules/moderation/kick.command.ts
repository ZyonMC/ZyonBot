import {
	Command,
	type CommandContext,
	createStringOption,
	createUserOption,
	Declare,
	Options,
} from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import { requireGuildId } from "../../core/guild";
import { runMemberAction } from "./moderation.action";

const options = {
	user: createUserOption({ description: "Usuario a expulsar", required: true }),
	reason: createStringOption({ description: "Razón de la expulsión" }),
};

@Declare({
	name: "kick",
	description: "Expulsa a un usuario",
	props: { requiredRoles: ROLE_GROUPS.MODERATORS },
})
@Options(options)
export default class KickCommand extends Command {
	override run(ctx: CommandContext<typeof options>) {
		const { user, reason } = ctx.options;
		return runMemberAction({
			ctx,
			user,
			reason,
			type: "KICK",
			title: "Usuario expulsado",
			apply: (member, why) =>
				ctx.client.members.kick(requireGuildId(ctx), member.id, why),
		});
	}
}
