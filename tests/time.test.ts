import { expect, test } from "bun:test";
import { parseDuration } from "../src/shared";

test("parseDuration", () => {
	expect(parseDuration("30m")).toBe(1_800_000);
	expect(parseDuration("2H")).toBe(7_200_000);
	expect(parseDuration("7d")).toBe(604_800_000);
	expect(parseDuration("abc")).toBeNull();
});
