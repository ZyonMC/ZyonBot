import { createEvent } from "seyfert";
import { runPipeline } from "../../core/events";
import { blockDiscordInvites } from "../automod/discord-links";
import { requireImages } from "../automod/images";
import { createSuggestion } from "../suggestions/suggestions.handler";

/** Order matters: moderation first, so removed messages never reach feature handlers. */
const pipeline = [blockDiscordInvites, requireImages, createSuggestion];

export default createEvent({
	data: { name: "messageCreate" },
	run: (message, client) => runPipeline(pipeline, message, client),
});
