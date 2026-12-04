import {
	type CommandContext,
	createStringOption,
	createUserOption,
	Declare,
	Options,
	SubCommand,
} from "seyfert";
import { ui } from "../../../../shared";
import { addToBlacklist } from "../../tickets.repository";

const options = {
	user: createUserOption({ description: "Usuario", required: true }),
	reason: createStringOption({ description: "Razón", required: true }),
};

@Declare({ name: "add", description: "Impide a un usuario abrir tickets" })
@Options(options)
export default class BlacklistAddCommand extends SubCommand {
	override async run(ctx: CommandContext<typeof options>) {
		const { user, reason } = ctx.options;
		await addToBlacklist(user.id, reason);
		return ctx.write(
			ui.ephemeral(
				ui.success("Añadido a la lista negra", `<@${user.id}> — ${reason}`),
			),
		);
	}
}
