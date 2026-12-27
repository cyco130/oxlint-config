import { describe, it, test } from "vitest";

describe.only("a", () => {
	it.only("b", () => {});
	test.only("c", () => {});
	test("d", () => {});
});
