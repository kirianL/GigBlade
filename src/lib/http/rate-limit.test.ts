import { afterEach, describe, expect, it, vi } from "vitest";

import { assertCombinedRateLimit } from "./rate-limit";

afterEach(() => {
	vi.unstubAllEnvs();
	vi.unstubAllGlobals();
});

describe("assertCombinedRateLimit", () => {
	it("bloquea al superar el límite en memoria", async () => {
		const input = {
			ip: "203.0.113.10",
			host: "memory.test",
			limit: 2,
			windowMs: 60_000,
		};
		await assertCombinedRateLimit(input);
		await assertCombinedRateLimit(input);
		await expect(assertCombinedRateLimit(input)).rejects.toThrow();
	});

	it("usa el backend KV cuando está configurado", async () => {
		vi.stubEnv("KV_REST_API_URL", "https://kv.example");
		vi.stubEnv("KV_REST_API_TOKEN", "token");
		const fetchMock = vi.fn(
			async () =>
				new Response(JSON.stringify([{ result: 9 }, { result: 1 }]), {
					status: 200,
					headers: { "content-type": "application/json" },
				}),
		);
		vi.stubGlobal("fetch", fetchMock);

		await expect(
			assertCombinedRateLimit({
				ip: "203.0.113.11",
				host: "kv.test",
				limit: 3,
				windowMs: 60_000,
			}),
		).rejects.toThrow();

		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect((fetchMock.mock.calls[0] as unknown[])?.[0]).toBe(
			"https://kv.example/pipeline",
		);
	});
});
