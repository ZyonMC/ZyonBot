import { SQL } from "bun";
import { drizzle } from "drizzle-orm/bun-sql";
import { env } from "../env";
import * as schema from "./schema";

export const db = drizzle({ client: new SQL(env.POSTGRES_URL), schema });
export type Database = typeof db;
