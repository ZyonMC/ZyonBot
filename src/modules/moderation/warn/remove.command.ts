import {
	type CommandContext,
	createUserOption,
	Declare,
	Options,
	SubCommand,
} from "seyfert";
import { ui } from "../../../shared";
import { revokeLastWarn } from "../moderation.service";

const options = {
	user: createUserOption({ description: "Usuario", required: true }),
};

@Declare({ name: "remove", description: "Quita la última advertencia" })
@Options(options)
export default class WarnRemoveCommand extends SubCommand {
	override async run(ctx: CommandContext<typeof options>) {
		const revoked = await revokeLastWarn(ctx.options.user.id);
		return ctx.write(
			ui.ephemeral(
				revoked
					? ui.success("Advertencia removida", `Caso #${revoked.caseNumber}`)
					: ui.error(
							"Sin advertencias",
							"Ese usuario no tiene advertencias activas.",
						),
			),
		);
	}
}
