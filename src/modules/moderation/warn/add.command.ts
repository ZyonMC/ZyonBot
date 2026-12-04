import {
	type CommandContext,
	createStringOption,
	createUserOption,
	Declare,
	Options,
	SubCommand,
} from "seyfert";
import { ui } from "../../../shared";
import { DEFAULT_REASON } from "../moderation.action";
import { resolveTarget } from "../moderation.guard";
import { countWarns, record } from "../moderation.service";

const options = {
	user: createUserOption({ description: "Usuario a advertir", required: true }),
	reason: createStringOption({ description: "Razón de la advertencia" }),
};

@Declare({ name: "add", description: "Advierte a un usuario" })
@Options(options)
export default class WarnAddCommand extends SubCommand {
	override async run(ctx: CommandContext<typeof options>) {
		const { user, reason = DEFAULT_REASON } = ctx.options;
		const member = await resolveTarget(ctx, user);
		if (!member) return;

		const action = await record(ctx.client, {
			type: "WARN",
			targetId: member.id,
			moderatorId: ctx.author.id,
			reason,
		});
		const total = await countWarns(member.id);
		return ctx.write(
			ui.ephemeral(
				ui.success(
					`Advertencia · Caso #${action.caseNumber}`,
					`**${member.username}** ahora tiene **${total}** advertencia(s).\n**Razón:** ${reason}`,
				),
			),
		);
	}
}
