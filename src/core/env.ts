/** Fails fast at boot when a required variable is missing. */
const required = (key: string): string => {
	const value = process.env[key];
	if (!value) throw new Error(`Missing required environment variable: ${key}`);
	return value;
};

export const env = {
	BOT_TOKEN: required("BOT_TOKEN"),
	POSTGRES_URL: required("POSTGRES_URL"),
	REDIS_URL: required("REDIS_URL"),
	/** Litebans database, only needed by the minecraft module. */
	LITEBANS_URL: process.env.LITEBANS_URL,
	OPENAI_API_KEY: process.env.OPENAI_API_KEY,
	PORT: Number(process.env.PORT ?? 8000),
	/** Public base URL used in links the bot posts (e.g. https://bot.zyonmc.net). */
	PUBLIC_URL: (
		process.env.PUBLIC_URL ?? `http://localhost:${process.env.PORT ?? 8000}`
	).replace(/\/$/, ""),
} as const;
