import { expect, test } from "bun:test";
import type { TranscriptMessage } from "../src/modules/transcripts";
import { renderTranscript } from "../src/modules/transcripts";

const msg = (over: Partial<TranscriptMessage>): TranscriptMessage => ({
	id: "1",
	authorId: "123",
	authorName: "Ana",
	authorAvatarUrl: "https://cdn.discordapp.com/a.png",
	isBot: false,
	content: "",
	createdAt: new Date("2026-01-01T10:00:00Z"),
	attachments: [],
	embeds: [],
	...over,
});
const render = (...messages: TranscriptMessage[]) =>
	renderTranscript({ title: "T", generatedAt: new Date(0) }, messages);

test("escapes HTML in content and author names", () => {
	const html = render(
		msg({ content: "<script>alert(1)</script>", authorName: "<b>x</b>" }),
	);
	expect(html).not.toContain("<script>alert");
	expect(html).toContain("&lt;script&gt;");
	expect(html).toContain("&lt;b&gt;x&lt;/b&gt;");
});

test("renders markdown, code verbatim and resolves mentions", () => {
	const html = render(msg({ content: "**hola** `*no*` <@123>" }));
	expect(html).toContain("<strong>hola</strong>");
	expect(html).toContain("<code>*no*</code>");
	expect(html).toContain('class="mention">@Ana');
});

test("drops non-http attachment urls", () => {
	const html = render(
		msg({
			attachments: [{ name: "x", url: "javascript:alert(1)", isImage: false }],
		}),
	);
	expect(html).not.toContain("javascript:");
});

test("groups consecutive messages from the same author", () => {
	const html = render(
		msg({ id: "1" }),
		msg({ id: "2", createdAt: new Date("2026-01-01T10:01:00Z") }),
	);
	expect(html.match(/class="msg head"/g)).toHaveLength(1);
});
