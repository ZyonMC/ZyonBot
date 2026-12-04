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
	user: createUserOption({ description: "Usuario a banear", required: true }),
	reason: createStringOption({ description: "Razón del baneo" }),
};

@Declare({
	name: "ban",
	description: "Banea a un usuario",
	props: { requiredRoles: ROLE_GROUPS.ADMINS },
})
@Options(options)
export default class BanCommand extends Command {
	override run(ctx: CommandContext<typeof options>) {
		const { user, reason } = ctx.options;
		return runMemberAction({
			ctx,
			user,
			reason,
			type: "BAN",
			title: "Usuario baneado",
			apply: (member, why) =>
				ctx.client.bans.create(requireGuildId(ctx), member.id, { reason: why }),
		});
	}
}
