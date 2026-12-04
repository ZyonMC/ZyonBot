const UNITS_MS = { m: 60_000, h: 3_600_000, d: 86_400_000 } as const;

/** Parses durations like `30m`, `2h`, `7d` into milliseconds. Returns null when invalid. */
export function parseDuration(input: string): number | null {
	const match = /^(\d+)([mhd])$/i.exec(input.trim());
	if (!match) return null;
	const [, amount = "", unit = ""] = match;
	return Number(amount) * UNITS_MS[unit.toLowerCase() as keyof typeof UNITS_MS];
}
