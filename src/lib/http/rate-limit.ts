import { rateLimited } from "@/domain/errors";

const hits = new Map<string, number[]>();
const MAX_TRACKED_KEYS = 10_000;
const MAX_KEY_RETENTION_MS = 60 * 60 * 1000;

function pruneHits(now: number) {
	if (hits.size <= MAX_TRACKED_KEYS) return;
	for (const [key, stamps] of hits) {
		const last = stamps[stamps.length - 1] ?? 0;
		if (now - last > MAX_KEY_RETENTION_MS) hits.delete(key);
	}
	// Still oversized (distributed flood): drop the oldest keys so memory
	// stays bounded. A dropped key simply starts its window again.
	while (hits.size > MAX_TRACKED_KEYS) {
		const oldest = hits.keys().next();
		if (oldest.done) break;
		hits.delete(oldest.value);
	}
}

export function clientIp(request: Request): string {
	const realIp =
		request.headers.get("x-vercel-forwarded-for") ||
		request.headers.get("cf-connecting-ip") ||
		request.headers.get("x-real-ip");
	if (realIp) {
		const parts = realIp.split(",");
		return parts[parts.length - 1]?.trim() || "unknown";
	}

	const forwarded = request.headers.get("x-forwarded-for");
	if (forwarded) {
		const parts = forwarded.split(",");
		return parts[parts.length - 1]?.trim() || "unknown";
	}

	return "unknown";
}

export function requestHost(request: Request): string {
	return request.headers.get("host") ?? "unknown";
}

/**
 * Backend distribuido opcional. Con `KV_REST_API_URL`/`KV_REST_API_TOKEN`
 * (Vercel KV) o `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` el límite
 * se comparte entre instancias; sin ellos se usa el Map en memoria.
 */
function kvConfig(): { url: string; token: string } | null {
	const url = (
		process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
	)?.trim();
	const token = (
		process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
	)?.trim();
	return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

async function kvHit(key: string, windowMs: number): Promise<number | null> {
	const config = kvConfig();
	if (!config) return null;

	try {
		const response = await fetch(`${config.url}/pipeline`, {
			method: "POST",
			headers: {
				authorization: `Bearer ${config.token}`,
				"content-type": "application/json",
			},
			body: JSON.stringify([
				["INCR", key],
				["PEXPIRE", key, windowMs, "NX"],
			]),
			cache: "no-store",
		});
		if (!response.ok) return null;
		const payload = (await response.json()) as Array<{
			result?: unknown;
			error?: string;
		}>;
		const count = Number(payload?.[0]?.result);
		return Number.isFinite(count) ? count : null;
	} catch {
		// Si KV falla, seguimos con el límite local en vez de abrir la puerta.
		return null;
	}
}

export async function assertCombinedRateLimit({
	ip,
	host,
	userId,
	limit,
	windowMs,
}: {
	ip: string;
	host: string;
	userId?: string;
	limit: number;
	windowMs: number;
}): Promise<void> {
	const key = [host, ip, userId ?? "-"].join(":");

	const distributed = await kvHit(`rl:${key}`, windowMs);
	if (distributed !== null) {
		if (distributed > limit) {
			throw rateLimited(Math.ceil(windowMs / 1000));
		}
		return;
	}

	const now = Date.now();
	pruneHits(now);
	const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < windowMs);

	if (recent.length >= limit) {
		throw rateLimited(Math.ceil((windowMs - (now - recent[0])) / 1000));
	}

	recent.push(now);
	hits.set(key, recent);
}
