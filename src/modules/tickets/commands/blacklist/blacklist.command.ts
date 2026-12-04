import { AutoLoad, Command, Declare } from "seyfert";
import { ROLE_GROUPS } from "../../../../core/config";

@Declare({
	name: "blacklist",
	description: "Lista negra de tickets",
	props: { requiredRoles: ROLE_GROUPS.MODERATORS },
})
@AutoLoad()
export default class BlacklistCommand extends Command {}
