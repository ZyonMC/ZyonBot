import { AutoLoad, Command, Declare } from "seyfert";
import { ROLE_GROUPS } from "../../../core/config";

@Declare({
	name: "warn",
	description: "Gestión de advertencias",
	props: { requiredRoles: ROLE_GROUPS.MODERATORS },
})
@AutoLoad()
export default class WarnCommand extends Command {}
