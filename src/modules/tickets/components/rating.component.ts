import { ComponentCommand, type ComponentContext } from "seyfert";
import { ui } from "../../../shared";
import { patterns } from "../tickets.ids";
import { rateTicket } from "../tickets.service";

/** Rating select (sent by DM when a ticket closes). */
export default class TicketRatingSelect extends ComponentCommand {
	override componentType = "StringSelect" as const;
	override customId = patterns.rate;

	override async run(ctx: ComponentContext<"StringSelect">) {
		const ticketId = patterns.rate.exec(ctx.customId)?.[1] ?? "";
		await rateTicket(
			ctx.client,
			ticketId,
			ctx.author.id,
			Number(ctx.interaction.values[0]),
		);
		return ctx.update(ui.reply(ui.success("¡Gracias por tu calificación!")));
	}
}
