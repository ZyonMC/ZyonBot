import {
	type CommandContext,
	createStringOption,
	Declare,
	Options,
	SubCommand,
} from "seyfert";
import { ui } from "../../../../shared";
import { renameTicket } from "../../tickets.service";
import { actorOf } from "./user";

const options = {
	name: createStringOption({
		description: "Nuevo nombre",
		required: true,
		min_length: 2,
		max_length: 80,
	}),
};

@Declare({ name: "rename", description: "Renombra el ticket" })
@Options(options)
export default class TicketRenameCommand extends SubCommand {
	override async run(ctx: CommandContext<typeof options>) {
		await renameTicket(
			ctx.client,
			actorOf(ctx),
			ctx.channelId,
			ctx.options.name,
		);
		return ctx.write(ui.ephemeral(ui.success("Ticket renombrado")));
	}
}
