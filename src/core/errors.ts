/** An error whose message is safe to show to the end user as-is. */
export class UserError extends Error {
	override name = "UserError";
}
