import type { CommandContext } from "seyfert";
import type { Actor } from "../../tickets.service";

export const actorOf = (
	ctx: Pick<CommandContext, "author" | "member">,
): Actor => ({
	id: ctx.author.id,
	username: ctx.author.username,
	roles: ctx.member?.roles.keys ?? [],
});
