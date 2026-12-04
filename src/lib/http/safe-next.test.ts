import { describe, expect, it } from "vitest";

import { getSafeNext } from "./safe-next";

describe("getSafeNext", () => {
	it("keeps internal paths", () => {
		expect(getSafeNext("/overview")).toBe("/overview");
		expect(getSafeNext("/studio?dj=nox")).toBe("/studio?dj=nox");
	});

	it("falls back for missing or external targets", () => {
		expect(getSafeNext(null)).toBe("/");
		expect(getSafeNext("")).toBe("/");
		expect(getSafeNext("https://evil.example")).toBe("/");
		expect(getSafeNext("//evil.example")).toBe("/");
	});

	it("blocks browser-normalized open redirects", () => {
		expect(getSafeNext("/\\evil.example")).toBe("/");
		expect(getSafeNext("/\t/evil.example")).toBe("/");
	});
});
