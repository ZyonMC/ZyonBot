const entities: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&#39;",
};

export const escapeHtml = (text: string) =>
	text.replace(/[&<>"']/g, (c) => entities[c] ?? c);

/** Only http(s) URLs may reach an href/src attribute (blocks `javascript:` and friends). */
export const safeUrl = (url: string) =>
	/^https?:\/\//i.test(url) ? escapeHtml(url) : "";

type Rule = [pattern: RegExp, replace: (...groups: string[]) => string];

// Applied to already-escaped text, in order.
const INLINE_RULES: Rule[] = [
	[/\*\*(.+?)\*\*/g, (_, t = "") => `<strong>${t}</strong>`],
	[/__(.+?)__/g, (_, t = "") => `<u>${t}</u>`],
	[/(?<![*\w])\*(?!\s)(.+?)\*(?![*\w])/g, (_, t = "") => `<em>${t}</em>`],
	[/~~(.+?)~~/g, (_, t = "") => `<s>${t}</s>`],
	[
		/&lt;a?:\w+:(\d+)&gt;/g,
		(_, id = "") =>
			`<img class="emoji" src="https://cdn.discordapp.com/emojis/${id}.png" alt="emoji">`,
	],
	[
		/https?:\/\/[^\s<>"&]+(?:&amp;[^\s<>"&]+)*/g,
		(url = "") =>
			`<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`,
	],
];

function renderInline(text: string, names: ReadonlyMap<string, string>) {
	// Block elements (<pre>) already break the line; a stray newline around them would add a blank gap.
	let html = escapeHtml(text.replace(/^\n|\n$/g, ""));
	html = html.replace(
		/&lt;@!?(\d+)&gt;/g,
		(_, id: string) =>
			`<span class="mention">@${escapeHtml(names.get(id) ?? "usuario")}</span>`,
	);
	html = html
		.replace(/&lt;#(\d+)&gt;/g, '<span class="mention">#canal</span>')
		.replace(/&lt;@&amp;(\d+)&gt;/g, '<span class="mention">@rol</span>');
	for (const [pattern, replace] of INLINE_RULES)
		html = html.replace(pattern, replace as never);
	return html.replaceAll("\n", "<br>");
}

const CODE = /```(?:[\w+-]*\n)?([\s\S]*?)```|`([^`\n]+)`/g;

/** Discord-flavoured markdown → safe HTML. Code is rendered verbatim, everything else is escaped first. */
export function renderMarkdown(
	text: string,
	names: ReadonlyMap<string, string> = new Map(),
) {
	let html = "";
	let last = 0;
	for (const match of text.matchAll(CODE)) {
		html += renderInline(text.slice(last, match.index), names);
		html +=
			match[1] !== undefined
				? `<pre>${escapeHtml(match[1])}</pre>`
				: `<code>${escapeHtml(match[2] ?? "")}</code>`;
		last = (match.index ?? 0) + match[0].length;
	}
	return html + renderInline(text.slice(last), names);
}
