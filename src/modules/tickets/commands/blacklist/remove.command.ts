import {
	type CommandContext,
	createUserOption,
	Declare,
	Options,
	SubCommand,
} from "seyfert";
import { ui } from "../../../../shared";
import { removeFromBlacklist } from "../../tickets.repository";

const options = {
	user: createUserOption({ description: "Usuario", required: true }),
};

@Declare({
	name: "remove",
	description: "Quita a un usuario de la lista negra",
})
@Options(options)
export default class BlacklistRemoveCommand extends SubCommand {
	override async run(ctx: CommandContext<typeof options>) {
		const { user } = ctx.options;
		const removed = await removeFromBlacklist(user.id);
		return ctx.write(
			ui.ephemeral(
				removed
					? ui.success("Removido", `<@${user.id}>`)
					: ui.error("No estaba en la lista negra"),
			),
		);
	}
}
