import { join } from "node:path";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { db } from "./client";

/** Applies pending SQL migrations from ./drizzle. Safe to call on every boot. */
export const runMigrations = () =>
	migrate(db, { migrationsFolder: join(import.meta.dir, "../../../drizzle") });

if (import.meta.main) {
	await runMigrations();
	console.log("Migrations applied");
	process.exit(0);
}
