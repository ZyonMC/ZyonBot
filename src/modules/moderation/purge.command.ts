import {
	Command,
	type CommandContext,
	createIntegerOption,
	createStringOption,
	Declare,
	Options,
} from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import { ui } from "../../shared";
import { DEFAULT_REASON } from "./moderation.action";
import { record } from "./moderation.service";

const options = {
	amount: createIntegerOption({
		description: "Mensajes a borrar",
		min_value: 2,
		max_value: 100,
		required: true,
	}),
	reason: createStringOption({ description: "Razón" }),
};

@Declare({
	name: "purge",
	description: "Borra mensajes del canal",
	props: { requiredRoles: ROLE_GROUPS.STAFF },
})
@Options(options)
export default class PurgeCommand extends Command {
	override async run(ctx: CommandContext<typeof options>) {
		const { amount, reason = DEFAULT_REASON } = ctx.options;

		const messages = await ctx.client.messages.list(ctx.channelId, {
			limit: amount,
		});
		await ctx.client.messages.purge(
			messages.map((m) => m.id),
			ctx.channelId,
			reason,
		);
		await record(ctx.client, {
			type: "PURGE",
			targetId: ctx.channelId,
			moderatorId: ctx.author.id,
			reason,
		});

		return ctx.write(
			ui.ephemeral(ui.success(`${messages.length} mensajes eliminados`)),
		);
	}
}
