import { config } from "seyfert";
import { env } from "./src/core/env";

export default config.bot({
	token: env.BOT_TOKEN,
	intents: [
		"Guilds",
		"GuildMembers",
		"GuildModeration",
		"GuildVoiceStates",
		"GuildMessages",
		"GuildMessageReactions",
		"MessageContent",
	],
	locations: {
		base: "src",
		// Every feature lives in src/modules/<name>/; files are told apart by suffix
		// (*.command.ts, *.event.ts, *.component.ts) — see src/core/client.ts.
		commands: "modules",
		events: "modules",
		components: "modules",
	},
});
