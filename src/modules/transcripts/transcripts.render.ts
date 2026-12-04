import { escapeHtml, renderMarkdown, safeUrl } from "./transcripts.markdown";
import { STYLES } from "./transcripts.styles";
import type {
	TranscriptEmbed,
	TranscriptMessage,
	TranscriptMeta,
} from "./transcripts.types";

/** Consecutive messages from the same author closer than this share one header. */
const GROUP_WINDOW_MS = 7 * 60_000;

const time = (date: Date) =>
	`${date.toISOString().replace("T", " ").slice(0, 16)} UTC`;

function renderEmbed(
	embed: TranscriptEmbed,
	names: ReadonlyMap<string, string>,
) {
	const color =
		embed.color === undefined
			? ""
			: ` style="--c:#${embed.color.toString(16).padStart(6, "0")}"`;
	const fields = embed.fields
		.map(
			(f) =>
				`<div class="field"><b>${escapeHtml(f.name)}</b>${renderMarkdown(f.value, names)}</div>`,
		)
		.join("");
	const title = embed.title ? `<h3>${escapeHtml(embed.title)}</h3>` : "";
	const description = embed.description
		? `<div>${renderMarkdown(embed.description, names)}</div>`
		: "";
	return `<div class="embed"${color}>${title}${description}${fields}</div>`;
}

function renderAttachment({
	name,
	url,
	isImage,
}: TranscriptMessage["attachments"][number]) {
	const href = safeUrl(url);
	if (!href) return "";
	return isImage
		? `<div class="att"><a href="${href}" target="_blank" rel="noopener noreferrer"><img src="${href}" alt="${escapeHtml(name)}" loading="lazy"></a></div>`
		: `<div class="att"><a href="${href}" target="_blank" rel="noopener noreferrer">📎 ${escapeHtml(name)}</a></div>`;
}

function renderMessage(
	message: TranscriptMessage,
	withHeader: boolean,
	names: ReadonlyMap<string, string>,
) {
	const lead = withHeader
		? `<img class="avatar" src="${safeUrl(message.authorAvatarUrl)}" alt="">`
		: '<div class="gutter"></div>';
	const header = withHeader
		? `<div><span class="name">${escapeHtml(message.authorName)}</span>${message.isBot ? '<span class="tag">BOT</span>' : ""}<span class="time">${time(message.createdAt)}</span></div>`
		: "";
	const content = message.content
		? `<div>${renderMarkdown(message.content, names)}</div>`
		: "";
	const extras =
		message.attachments.map(renderAttachment).join("") +
		message.embeds.map((e) => renderEmbed(e, names)).join("");

	return `<div class="msg${withHeader ? " head" : ""}" id="m-${escapeHtml(message.id)}">${lead}<div class="body">${header}${content}${extras}</div></div>`;
}

/** Pure function: messages (oldest first) → self-contained HTML document. */
export function renderTranscript(
	meta: TranscriptMeta,
	messages: readonly TranscriptMessage[],
) {
	const names = new Map(messages.map((m) => [m.authorId, m.authorName]));

	const body = messages
		.map((message, i) => {
			const prev = messages[i - 1];
			const grouped =
				prev &&
				prev.authorId === message.authorId &&
				message.createdAt.getTime() - prev.createdAt.getTime() <
					GROUP_WINDOW_MS;
			return renderMessage(message, !grouped, names);
		})
		.join("\n");

	return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(meta.title)}</title><style>${STYLES}</style></head><body><header><h1>${escapeHtml(meta.title)}</h1><p>${messages.length} mensajes · generado ${time(meta.generatedAt)}</p></header><main>${body}</main></body></html>`;
}
