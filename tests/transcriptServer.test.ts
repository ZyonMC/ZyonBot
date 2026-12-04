import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	findTranscript,
	isValidToken,
	newToken,
	saveTranscript,
} from "../src/modules/transcripts/transcripts.storage";

let dir: string;
beforeAll(async () => {
	dir = await mkdtemp(join(tmpdir(), "tr-"));
});
afterAll(() => rm(dir, { recursive: true, force: true }));

test("tokens are 32 hex chars and unique", () => {
	const a = newToken();
	expect(isValidToken(a)).toBe(true);
	expect(a).not.toBe(newToken());
});

test("stores and finds a transcript by token", async () => {
	const token = newToken();
	await saveTranscript(token, "<p>hola</p>", dir);
	expect(await (await findTranscript(token, dir))?.text()).toBe("<p>hola</p>");
});

test("rejects traversal, malformed and unknown tokens", async () => {
	expect(await findTranscript("../../etc/passwd", dir)).toBeUndefined();
	expect(await findTranscript("ticket-1", dir)).toBeUndefined();
	expect(await findTranscript(newToken(), dir)).toBeUndefined();
	await expect(saveTranscript("../x", "", dir)).rejects.toThrow();
});
