import type { Message, UsingClient } from "seyfert";
import type { MessageSource, TranscriptMessage } from "./transcripts.types";

const PAGE_SIZE = 100;
const DEFAULT_LIMIT = 5_000;

const toTranscriptMessage = (m: Message): TranscriptMessage => ({
	id: m.id,
	authorId: m.author.id,
	authorName: m.author.username,
	authorAvatarUrl: m.author.avatarURL(),
	isBot: m.author.bot ?? false,
	content: m.content,
	createdAt: new Date(m.createdTimestamp),
	attachments: m.attachments.map((a) => ({
		name: a.filename,
		url: a.url,
		isImage: a.contentType?.startsWith("image/") ?? false,
	})),
	embeds: m.embeds.map((e) => ({
		title: e.title,
		description: e.description,
		color: e.color,
		fields: e.fields?.map(({ name, value }) => ({ name, value })) ?? [],
	})),
});

/** Seyfert-backed source: pages through the channel history (newest → oldest) and returns it oldest first. */
export const seyfertSource = (
	client: UsingClient,
	limit = DEFAULT_LIMIT,
): MessageSource => ({
	async fetchAll(channelId) {
		const collected: Message[] = [];
		let before: string | undefined;

		while (collected.length < limit) {
			const page = await client.messages.list(channelId, {
				limit: PAGE_SIZE,
				before,
			});
			collected.push(...page);
			if (page.length < PAGE_SIZE) break;
			before = page.at(-1)?.id;
		}
		return collected.reverse().map(toTranscriptMessage);
	},
});
