import { type CommandContext, Declare, SubCommand } from "seyfert";
import { ui } from "../../shared";
import { panelMessage } from "../tickets/tickets.ui";

@Declare({
	name: "tickets",
	description: "Envía el panel de tickets a este canal",
})
export class TicketsPanel extends SubCommand {
	override async run(ctx: CommandContext) {
		await ctx.client.messages.write(ctx.channelId, panelMessage(ctx.client));
		return ctx.write(ui.ephemeral(ui.success("Panel de tickets enviado")));
	}
}
