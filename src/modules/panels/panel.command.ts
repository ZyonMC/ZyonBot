import { Command, Declare, Options } from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import { TicketsPanel } from "./tickets.panel";
import { VerificationPanel } from "./verification.panel";

/** Add a new panel = add a SubCommand to this list. */
@Declare({
	name: "panel",
	description: "Envía paneles interactivos",
	props: { requiredRoles: ROLE_GROUPS.ADMINS },
})
@Options([TicketsPanel, VerificationPanel])
export default class PanelCommand extends Command {}
