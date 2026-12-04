import {
	type CommandContext,
	InteractionGuildMember,
	type User,
} from "seyfert";
import { ui } from "../../shared";

type Ctx = Pick<CommandContext, "author" | "write">;

/**
 * Validates a moderation target. Replies with the reason and returns null when the
 * action must not proceed (self-target, not in the guild, or above the bot's hierarchy).
 */
export async function resolveTarget(
	ctx: Ctx,
	user: User | InteractionGuildMember,
) {
	const deny = (message: string) => {
		void ctx.write(ui.ephemeral(ui.error("Acción no permitida", message)));
		return null;
	};

	if (user.id === ctx.author.id)
		return deny("No puedes sancionarte a ti mismo.");
	if (!(user instanceof InteractionGuildMember))
		return deny("Ese usuario no está en el servidor.");
	if (!(await user.moderatable()))
		return deny("Su rol es igual o superior al mío.");
	return user;
}
