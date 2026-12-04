import type { UsingClient } from "seyfert";
import { ActionRow, AttachmentBuilder, Button, Container, File } from "seyfert";
import { ButtonStyle } from "seyfert/lib/types";
import { LOG_CHANNELS } from "../../core/config";
import type { Ticket } from "../../core/db";
import { ui } from "../../shared";
import { createTranscript, seyfertSource } from "../transcripts";
import { transcriptUrl } from "../transcripts/transcripts.http";
import { newToken, saveTranscript } from "../transcripts/transcripts.storage";
import * as repo from "./tickets.repository";

/**
 * Archives the ticket conversation: stored under an unguessable token (served by the
 * built-in HTTP server) and posted to the ticket log channel with a link + the raw file.
 * Re-archiving a ticket keeps its link stable.
 */
export async function archiveTicket(client: UsingClient, ticket: Ticket) {
	const token = ticket.transcriptId ?? newToken();
	const html = await createTranscript(
		seyfertSource(client),
		ticket.channelId,
		`Ticket #${ticket.number}`,
	);

	await saveTranscript(token, html);
	await repo.setTranscript(ticket.channelId, token);

	const filename = `ticket-${ticket.number}.html`;
	const staff = ticket.claimedById ? `<@${ticket.claimedById}>` : "Nadie";
	const link = new Button()
		.setStyle(ButtonStyle.Link)
		.setLabel("Ver transcript")
		.setEmoji("🔗")
		.setURL(transcriptUrl(token));

	const message = new Container()
		.setColor("Blue")
		.addComponents(
			ui.text(
				`### Transcript · Ticket #${ticket.number}\n**Usuario:** <@${ticket.ownerId}>\n**Staff:** ${staff}`,
			),
			new ActionRow<Button>().setComponents([link]),
			new File().setMedia(`attachment://${filename}`),
		);

	await client.messages.write(LOG_CHANNELS.TICKETS, {
		...ui.reply(message),
		files: [
			new AttachmentBuilder()
				.setName(filename)
				.setFile("buffer", Buffer.from(html)),
		],
	});
}
