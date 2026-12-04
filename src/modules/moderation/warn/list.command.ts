import {
	type CommandContext,
	createUserOption,
	Declare,
	Options,
	SubCommand,
} from "seyfert";
import { ui } from "../../../shared";
import { listWarns } from "../moderation.service";

const options = {
	user: createUserOption({ description: "Usuario", required: true }),
};

@Declare({ name: "list", description: "Lista las advertencias activas" })
@Options(options)
export default class WarnListCommand extends SubCommand {
	override async run(ctx: CommandContext<typeof options>) {
		const { user } = ctx.options;
		const warns = await listWarns(user.id);
		if (!warns.length)
			return ctx.write(
				ui.ephemeral(
					ui.info("Sin advertencias", `${user.username} está limpio.`),
				),
			);

		const lines = warns.map(
			(w) =>
				`**#${w.caseNumber}** <t:${Math.floor(w.createdAt.getTime() / 1000)}:d> por <@${w.moderatorId}> — ${w.reason}`,
		);
		return ctx.write(
			ui.ephemeral(
				ui.card(
					"Yellow",
					`Advertencias de ${user.username} (${warns.length})`,
					lines.join("\n"),
				),
			),
		);
	}
}
