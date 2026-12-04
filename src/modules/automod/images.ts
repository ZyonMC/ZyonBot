import type { Message } from "seyfert";
import { CHANNELS, ROLE_GROUPS } from "../../core/config";
import type { Step } from "../../core/events";
import { flash, hasAnyRole, ui } from "../../shared";

const hasImage = (message: Message) =>
	message.attachments.some((a) => a.contentType?.startsWith("image/"));

/** Images channel: non-staff messages must carry at least one image. */
export const requireImages: Step<Message> = async (message, client) => {
	if (
		!CHANNELS.IMAGES ||
		message.channelId !== CHANNELS.IMAGES ||
		message.author.bot
	)
		return;
	if (
		hasImage(message) ||
		hasAnyRole(message.member?.roles.keys ?? [], ROLE_GROUPS.STAFF)
	)
		return;

	await message.delete("Canal solo para imágenes");
	void flash(
		client,
		message.channelId,
		ui.error("Este canal es solo para imágenes"),
	);
	return true;
};
