import type { Message } from "seyfert";
import { ROLE_GROUPS } from "../../core/config";
import type { Step } from "../../core/events";
import { flash, hasAnyRole, ui } from "../../shared";

const INVITE =
	/(?:https?:\/\/)?(?:www\.)?(?:discord\.(?:gg|io|me|li)|discord(?:app)?\.com\/invite)\/\S+/i;

/** Deletes Discord invites posted by non-staff. */
export const blockDiscordInvites: Step<Message> = async (message, client) => {
	if (message.author.bot || !INVITE.test(message.content)) return;
	if (hasAnyRole(message.member?.roles.keys ?? [], ROLE_GROUPS.STAFF)) return;

	await message.delete("Invitación de Discord no permitida");
	void flash(
		client,
		message.channelId,
		ui.error("No se permiten enlaces de Discord"),
	);
	return true;
};
