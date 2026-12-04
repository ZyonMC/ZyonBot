import {
	type CommandContext,
	createUserOption,
	Declare,
	Options,
	SubCommand,
} from "seyfert";
import { requireGuildId } from "../../../../core/guild";
import { ui } from "../../../../shared";
import { addUser } from "../../tickets.service";
import { actorOf } from "./user";

const options = {
	user: createUserOption({ description: "Usuario a añadir", required: true }),
};

@Declare({ name: "add", description: "Añade un usuario al ticket" })
@Options(options)
export default class TicketAddCommand extends SubCommand {
	override async run(ctx: CommandContext<typeof options>) {
		const { user } = ctx.options;
		await addUser(
			ctx.client,
			requireGuildId(ctx),
			actorOf(ctx),
			ctx.channelId,
			user.id,
		);
		return ctx.write(
			ui.ephemeral(
				ui.success(
					"Usuario añadido",
					`<@${user.id}> ahora puede ver el ticket.`,
				),
			),
		);
	}
}
