import { Command, type CommandContext, Declare } from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import { setChannelLocked } from "./moderation.channel";

@Declare({
	name: "lock",
	description: "Bloquea el canal actual",
	props: { requiredRoles: ROLE_GROUPS.MODERATORS },
})
export default class LockCommand extends Command {
	override run(ctx: CommandContext) {
		return setChannelLocked(ctx, true);
	}
}
