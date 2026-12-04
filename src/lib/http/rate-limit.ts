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

export function assertCombinedRateLimit({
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
}) {
  const key = [host, ip, userId ?? "-"].join(":");
  const now = Date.now();
  pruneHits(now);
  const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < windowMs);

  if (recent.length >= limit) {
    throw rateLimited(Math.ceil((windowMs - (now - recent[0])) / 1000));
  }

  recent.push(now);
  hits.set(key, recent);
}
