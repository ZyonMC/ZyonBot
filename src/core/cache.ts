import { RedisClient } from "bun";
import { env } from "./env";

/** Shared Redis connection (Bun native, lazily connected on first command). */
export const redis = new RedisClient(env.REDIS_URL);
