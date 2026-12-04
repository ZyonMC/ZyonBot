import { ModalCommand, type ModalContext } from "seyfert";
import { ui } from "../../../shared";
import { patterns } from "../tickets.ids";
import { openTicket } from "../tickets.service";
import { getTicketType } from "../tickets.types";
import { linkToChannel } from "../tickets.ui";

/** Opening modal submit → creates the ticket channel. */
export default class TicketOpenModal extends ModalCommand {
	override customId = patterns.openModal;

	override async run(ctx: ModalContext) {
		await ctx.deferReply(true);

		const typeId = patterns.openModal.exec(ctx.customId)?.[1] ?? "";
		const type = getTicketType(typeId);
		const answers = Object.fromEntries(
			(type?.fields ?? []).map((f) => [
				f.id,
				String(ctx.getInputValue(f.id, true)),
			]),
		);

		const guildId = ctx.guildId ?? "";
		const ticket = await openTicket(ctx.client, {
			guildId,
			user: ctx.author,
			typeId,
			answers,
		});

		return ctx.editOrReply(
			ui.ephemeral(
				ui
					.success("Ticket creado", `Tu ticket está en <#${ticket.channelId}>.`)
					.addComponents(linkToChannel(guildId, ticket.channelId)),
			),
		);
	}
}
