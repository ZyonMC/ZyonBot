import { createMiddleware } from "seyfert";
import { hasAnyRole } from "../../shared/roles";

/**
 * Restricts a command to members holding at least one of `props.requiredRoles`.
 * Commands without `requiredRoles` are open to everyone.
 */
export const requireRoles = createMiddleware<void>(
	({ context, next, stop }) => {
		const required = context.command.props.requiredRoles;
		if (
			!required?.length ||
			hasAnyRole(context.member?.roles.keys ?? [], required)
		)
			return next();
		return stop("No tienes permisos para usar este comando.");
	},
);
