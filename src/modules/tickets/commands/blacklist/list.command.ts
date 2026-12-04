import { type CommandContext, Declare, SubCommand } from "seyfert";
import { ui } from "../../../../shared";
import { listBlacklist } from "../../tickets.repository";

@Declare({ name: "list", description: "Lista a los usuarios bloqueados" })
export default class BlacklistListCommand extends SubCommand {
	override async run(ctx: CommandContext) {
		const entries = await listBlacklist();
		if (!entries.length)
			return ctx.write(ui.ephemeral(ui.info("Lista negra vacía")));
		const lines = entries
			.slice(0, 25)
			.map((e) => `<@${e.userId}> — ${e.reason}`);
		return ctx.write(
			ui.ephemeral(
				ui.card("Red", `Lista negra (${entries.length})`, lines.join("\n")),
			),
		);
	}
}
