import type { Container, UsingClient } from "seyfert";
import { reply } from "./ui";

/** Posts a short-lived notice and removes it after `ttlMs`. */
export async function flash(
	client: UsingClient,
	channelId: string,
	card: Container,
	ttlMs = 3_000,
) {
	const notice = await client.messages.write(channelId, reply(card));
	await Bun.sleep(ttlMs);
	await client.messages.delete(notice.id, channelId).catch(() => undefined); // may already be gone
}
