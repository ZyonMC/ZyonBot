import { renderTranscript } from "./transcripts.render";
import type { MessageSource, TranscriptMeta } from "./transcripts.types";

export { renderTranscript } from "./transcripts.render";
export { seyfertSource } from "./transcripts.source";
export type * from "./transcripts.types";

/** Builds a standalone HTML transcript of a channel from any message source. */
export async function createTranscript(
	source: MessageSource,
	channelId: string,
	title: string,
	now = new Date(),
) {
	const meta: TranscriptMeta = { title, generatedAt: now };
	return renderTranscript(meta, await source.fetchAll(channelId));
}
