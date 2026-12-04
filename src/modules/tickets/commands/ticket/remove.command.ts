import {
	type CommandContext,
	createUserOption,
	Declare,
	Options,
	SubCommand,
} from "seyfert";
import { requireGuildId } from "../../../../core/guild";
import { ui } from "../../../../shared";
import { removeUser } from "../../tickets.service";
import { actorOf } from "./user";

const options = {
	user: createUserOption({ description: "Usuario a quitar", required: true }),
};

@Declare({ name: "remove", description: "Quita un usuario del ticket" })
@Options(options)
export default class TicketRemoveCommand extends SubCommand {
	override async run(ctx: CommandContext<typeof options>) {
		const { user } = ctx.options;
		await removeUser(
			ctx.client,
			requireGuildId(ctx),
			actorOf(ctx),
			ctx.channelId,
			user.id,
		);
		return ctx.write(
			ui.ephemeral(
				ui.success("Usuario removido", `<@${user.id}> ya no ve el ticket.`),
			),
		);
	}
}
