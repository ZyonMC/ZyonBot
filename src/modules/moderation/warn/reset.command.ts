import {
	type CommandContext,
	createUserOption,
	Declare,
	Options,
	SubCommand,
} from "seyfert";
import { ui } from "../../../shared";
import { revokeAllWarns } from "../moderation.service";

const options = {
	user: createUserOption({ description: "Usuario", required: true }),
};

@Declare({
	name: "reset",
	description: "Elimina todas las advertencias activas",
})
@Options(options)
export default class WarnResetCommand extends SubCommand {
	override async run(ctx: CommandContext<typeof options>) {
		const count = await revokeAllWarns(ctx.options.user.id);
		return ctx.write(
			ui.ephemeral(
				ui.success(
					"Advertencias reiniciadas",
					`${count} advertencia(s) revocada(s).`,
				),
			),
		);
	}
}
