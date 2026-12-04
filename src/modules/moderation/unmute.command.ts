import {
	Command,
	type CommandContext,
	createStringOption,
	createUserOption,
	Declare,
	Options,
} from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import { runMemberAction } from "./moderation.action";

const options = {
	user: createUserOption({
		description: "Usuario a desilenciar",
		required: true,
	}),
	reason: createStringOption({ description: "Razón" }),
};

@Declare({
	name: "unmute",
	description: "Quita el silencio a un usuario",
	props: { requiredRoles: ROLE_GROUPS.MODERATORS },
})
@Options(options)
export default class UnmuteCommand extends Command {
	override run(ctx: CommandContext<typeof options>) {
		const { user, reason } = ctx.options;
		return runMemberAction({
			ctx,
			user,
			reason,
			type: "UNMUTE",
			title: "Silencio removido",
			apply: (member, why) => member.timeout(null, why),
		});
	}
}
