import { Client, type UsingClient } from "seyfert";
import { ui } from "../shared";
import { UserError } from "./errors";
import * as middlewares from "./middlewares";

const SUFFIXES = {
	commands: ".command.ts",
	events: ".event.ts",
	components: ".component.ts",
} as const;

type ErrorBody = ReturnType<typeof ui.ephemeral>;

interface Replier {
	client: UsingClient;
	editOrReply(body: ErrorBody): unknown;
}

/** One error policy for commands, components and modals: UserError → shown as-is, anything else → logged. */
function onRunError(ctx: Replier, error: unknown) {
	if (error instanceof UserError)
		return ctx.editOrReply(
			ui.ephemeral(ui.error("No se pudo completar", error.message)),
		);

	ctx.client.logger.error(error);
	return ctx.editOrReply(
		ui.ephemeral(ui.error("Error", "Algo salió mal. Inténtalo de nuevo.")),
	);
}

const onMiddlewaresError = (
	ctx: Pick<Replier, "editOrReply">,
	reason: string,
) => ctx.editOrReply(ui.ephemeral(ui.error("Acceso denegado", reason)));

/** Builds the bot client: suffix-based module loading + shared error handling. */
export function createClient() {
	const hooks = { onRunError, onMiddlewaresError };

	const client = new Client({
		// Runs on every application command; a no-op unless the command sets props.requiredRoles.
		globalMiddlewares: ["requireRoles"],
		commands: { defaults: hooks },
		components: { defaults: hooks },
		modals: { defaults: hooks },
	});

	client.setServices({ middlewares });

	// Only load files that follow the naming convention; helpers/services are ignored.
	const loaders = [
		[client.commands, SUFFIXES.commands],
		[client.events, SUFFIXES.events],
		[client.components, SUFFIXES.components],
	] as const;
	for (const [loader, suffix] of loaders) {
		if (loader) loader.filter = (path) => path.endsWith(suffix);
	}

	return client;
}
