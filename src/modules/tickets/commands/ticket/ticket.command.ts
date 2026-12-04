import { AutoLoad, Command, Declare } from "seyfert";
import { ROLE_GROUPS } from "../../../../core/config";

@Declare({
	name: "ticket",
	description: "Gestión de tickets",
	props: { requiredRoles: ROLE_GROUPS.STAFF },
})
@AutoLoad()
export default class TicketCommand extends Command {}
