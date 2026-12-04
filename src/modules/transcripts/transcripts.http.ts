import { env } from "../../core/env";
import { findTranscript } from "./transcripts.storage";

/** Public link to a stored transcript. */
export const transcriptUrl = (token: string) => `${env.PUBLIC_URL}/t/${token}`;

/** Transcripts are user-generated HTML: forbid scripts/frames entirely and keep them out of search engines. */
const SECURITY_HEADERS = {
	"Content-Type": "text/html; charset=utf-8",
	"Content-Security-Policy":
		"default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
	"X-Content-Type-Options": "nosniff",
	"Referrer-Policy": "no-referrer",
	"X-Robots-Tag": "noindex, nofollow",
	"Cache-Control": "private, no-store",
} as const;

export const transcriptRoutes = {
	"/t/:token": async (req: Bun.BunRequest) => {
		const file = await findTranscript(req.params.token ?? "");
		return file
			? new Response(file, { headers: SECURITY_HEADERS })
			: new Response("Not found", { status: 404 });
	},
};
