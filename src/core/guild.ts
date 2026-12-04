import { UserError } from "./errors";

/** Guild id of an interaction, or a friendly error when it was used outside a server. */
export function requireGuildId(ctx: { guildId?: string }): string {
	if (!ctx.guildId)
		throw new UserError(
			"Este comando solo puede usarse dentro de un servidor.",
		);
	return ctx.guildId;
}
