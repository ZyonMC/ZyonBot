/** True when `memberRoles` contains at least one of `required`. */
export const hasAnyRole = (
	memberRoles: readonly string[],
	required: readonly string[],
) => required.some((role) => memberRoles.includes(role));
