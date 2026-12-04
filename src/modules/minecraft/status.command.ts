import { Command, type CommandContext, Declare } from "seyfert";
import { LINKS } from "../../core/config";

interface McStatus {
	online: boolean;
	version?: string;
	players?: { online: number; max: number };
}

@Declare({ name: "status", description: "Estado del servidor ZyonMC" })
export default class StatusCommand extends Command {
	override async run(ctx: CommandContext) {
		const res = await fetch(`https://api.mcsrvstat.us/3/${LINKS.IP}`);
		const server = (await res.json()) as McStatus;

		if (!server.online)
			return ctx.write({
				content: `🔴 **ZyonMC** (${LINKS.IP}) está offline.`,
			});
		await ctx.write({
			content: `🟢 **ZyonMC** (${LINKS.IP})\n👥 ${server.players?.online}/${server.players?.max} · ${server.version}`,
		});
	}
}
