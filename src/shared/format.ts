const ELLIPSIS = "…";

/** Cuts text to Discord's embed limits. */
export const truncate = (text: string, max: number) =>
	text.length <= max ? text : text.slice(0, max - ELLIPSIS.length) + ELLIPSIS;

/** Wraps text in a code block that user content can't break out of. */
export const codeBlock = (text: string, max = 1000) =>
	`\`\`\`${truncate(text, max).replaceAll("```", "`​``")}\`\`\``;
