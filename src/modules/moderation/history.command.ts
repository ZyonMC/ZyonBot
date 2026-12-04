import {
	Command,
	type CommandContext,
	createUserOption,
	Declare,
	Options,
} from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import { ui } from "../../shared";
import { history } from "./moderation.service";

const options = {
	user: createUserOption({
		description: "Usuario a consultar",
		required: true,
	}),
};

@Declare({
	name: "history",
	description: "Historial de sanciones de un usuario",
	props: { requiredRoles: ROLE_GROUPS.STAFF },
})
@Options(options)
export default class HistoryCommand extends Command {
	override async run(ctx: CommandContext<typeof options>) {
		const { user } = ctx.options;
		const actions = await history(user.id);
		if (!actions.length)
			return ctx.write(
				ui.ephemeral(
					ui.info("Sin historial", `${user.username} no tiene sanciones.`),
				),
			);

		const lines = actions.map((a) => {
			const revoked = a.revokedAt ? " ~~(revocada)~~" : "";
			return `**#${a.caseNumber}** \`${a.type}\` <t:${Math.floor(a.createdAt.getTime() / 1000)}:d> — ${a.reason}${revoked}`;
		});
		return ctx.write(
			ui.ephemeral(
				ui.card("Blue", `Historial de ${user.username}`, lines.join("\n")),
			),
		);
	}
}
