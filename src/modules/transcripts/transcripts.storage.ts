import { mkdir } from "node:fs/promises";
import { join } from "node:path";

export const TRANSCRIPTS_DIR = join(process.cwd(), "data", "transcripts");

/** Tokens are 128 random bits: unguessable, so the URL itself is the access control. */
const TOKEN = /^[a-f0-9]{32}$/;

export const isValidToken = (token: string) => TOKEN.test(token);
export const newToken = () => crypto.randomUUID().replaceAll("-", "");

const fileOf = (token: string, dir: string) =>
	Bun.file(join(dir, `${token}.html`));

/** Writes (or overwrites) the transcript for a token. */
export async function saveTranscript(
	token: string,
	html: string,
	dir = TRANSCRIPTS_DIR,
) {
	if (!isValidToken(token)) throw new Error("invalid transcript token");
	await mkdir(dir, { recursive: true });
	await Bun.write(fileOf(token, dir), html);
}

/** Returns the stored file, or undefined for malformed tokens / unknown transcripts. */
export async function findTranscript(token: string, dir = TRANSCRIPTS_DIR) {
	if (!isValidToken(token)) return undefined;
	const file = fileOf(token, dir);
	return (await file.exists()) ? file : undefined;
}
