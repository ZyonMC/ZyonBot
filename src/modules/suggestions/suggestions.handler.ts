import { Container, type Message, Section, Thumbnail } from "seyfert";
import { CHANNELS } from "../../core/config";
import { db, suggestions } from "../../core/db";
import type { Step } from "../../core/events";
import { truncate, ui } from "../../shared";

const suggestionCard = (message: Message) =>
	new Container().setColor("Blue").addComponents(
		new Section()
			.addComponents(
				ui.text(`### 💡 Nueva sugerencia
**Autor:** <@${message.author.id}>`),
			)
			.setAccessory(new Thumbnail().setMedia(message.author.avatarURL())),
		ui.divider(),
		ui.text(`${truncate(message.content, 3_500)}

-# ¡Reacciona para votar!`),
	);

/** Turns every message in the suggestions channel into a votable embed with its own thread. */
export const createSuggestion: Step<Message> = async (message, client) => {
	if (!CHANNELS.SUGGESTIONS || message.channelId !== CHANNELS.SUGGESTIONS)
		return;
	if (message.author.bot || !message.content.trim()) return;

	const post = await client.messages.write(
		message.channelId,
		ui.reply(suggestionCard(message)),
	);
	await db.insert(suggestions).values({
		messageId: post.id,
		authorId: message.author.id,
		content: message.content,
	});

	await Promise.all([
		message.delete(),
		post.react("✅").then(() => post.react("❌")), // sequential: keeps the vote buttons in a stable order
		client.messages.thread(post.channelId, post.id, {
			name: `Sugerencia - ${message.author.username}`,
		}),
	]);
	return true;
};
