import { expect, test } from "bun:test";
import { ROLES } from "../src/core/config";
import { ticketOverwrites } from "../src/modules/tickets/tickets.permissions";

const base = {
	ownerId: "owner",
	addedUserIds: ["friend"],
	claimedById: null,
};
const ids = (list: { id: string }[]) => list.map((o) => o.id);

test("open: owner, added users and staff can access", () => {
	expect(ids(ticketOverwrites("guild", { ...base, status: "OPEN" }))).toEqual([
		"guild",
		"owner",
		"friend",
		ROLES.STAFF,
	]);
});

test("claimed: staff role can't talk, claimer can", () => {
	const list = ticketOverwrites("guild", {
		...base,
		status: "CLAIMED",
		claimedById: "mod",
	});
	expect(list.find((o) => o.id === ROLES.STAFF)?.deny).toBeDefined();
	expect(ids(list)).toContain("mod");
});

test("closed: owner and added users lose access", () => {
	expect(ids(ticketOverwrites("guild", { ...base, status: "CLOSED" }))).toEqual(
		["guild", ROLES.STAFF],
	);
});
