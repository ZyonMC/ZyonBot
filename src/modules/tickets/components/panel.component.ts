import { ComponentCommand, type ComponentContext } from "seyfert";
import { UserError } from "../../../core/errors";
import { ids } from "../tickets.ids";
import { getTicketType } from "../tickets.types";
import { openingModal } from "../tickets.ui";

/** Panel select → shows the opening modal for the chosen ticket type. */
export default class TicketPanelSelect extends ComponentCommand {
	override componentType = "StringSelect" as const;
	override customId = ids.panelSelect;

	override run(ctx: ComponentContext<"StringSelect">) {
		const type = getTicketType(ctx.interaction.values[0] ?? "");
		if (!type) throw new UserError("Categoría de ticket desconocida.");
		return ctx.modal(openingModal(type));
	}
}
