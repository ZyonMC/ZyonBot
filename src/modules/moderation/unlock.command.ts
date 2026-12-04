import { Command, type CommandContext, Declare } from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import { setChannelLocked } from "./moderation.channel";

@Declare({
	name: "unlock",
	description: "Desbloquea el canal actual",
	props: { requiredRoles: ROLE_GROUPS.MODERATORS },
})
export default class UnlockCommand extends Command {
	override run(ctx: CommandContext) {
		return setChannelLocked(ctx, false);
	}
}
