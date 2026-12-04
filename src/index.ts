import type { Client, ParseClient } from "seyfert";
import { createClient } from "./core/client";
import type { RoleId } from "./core/config";
import { runMigrations } from "./core/db/migrate";
import { startHttpServer } from "./core/http";
import type * as middlewares from "./core/middlewares";
import { transcriptRoutes } from "./modules/transcripts/transcripts.http";

const client = createClient();

await runMigrations();
await client.start();
await client.uploadCommands({ cachePath: "./commands.json" });
startHttpServer(client, transcriptRoutes);

declare module "seyfert" {
	interface SeyfertRegistry {
		client: ParseClient<Client<true>>;
		middlewares: typeof middlewares;
	}
	/** `@Declare({ props: { requiredRoles: [...] } })` — read by the `requireRoles` middleware. */
	interface ExtraProps {
		requiredRoles?: readonly RoleId[];
	}
}
