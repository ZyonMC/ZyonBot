import { Command, type CommandContext, Declare } from "seyfert";

@Declare({ name: "ping", description: "Latencia del bot" })
export default class PingCommand extends Command {
	override run(ctx: CommandContext) {
		return ctx.write({ content: `🏓 ${ctx.client.gateway.latency}ms` });
	}
}
