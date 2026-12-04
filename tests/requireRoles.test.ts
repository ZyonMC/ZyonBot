import { expect, test } from "bun:test";
import { ROLES } from "../src/core/config";
import { requireRoles } from "../src/core/middlewares";

const run = async (
	requiredRoles: readonly string[] | undefined,
	memberRoles: string[],
) => {
	const calls: string[] = [];
	await requireRoles({
		context: {
			command: { props: { requiredRoles } },
			member: { roles: { keys: memberRoles } },
		},
		next: () => calls.push("next"),
		stop: () => calls.push("stop"),
	} as never);
	return calls;
};

test("open command passes", async () =>
	expect(await run(undefined, [])).toEqual(["next"]));
test("matching role passes", async () =>
	expect(await run([ROLES.ADMIN], [ROLES.ADMIN])).toEqual(["next"]));
test("missing role is denied", async () =>
	expect(await run([ROLES.ADMIN], [ROLES.USER])).toEqual(["stop"]));
