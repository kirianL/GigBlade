import { validationError } from "@/domain/errors";
import {
  readMixUrl,
  readSoundcloudArtworkFromHtml,
  readSoundcloudArtworkUrl,
} from "@/domain/site-mixes";
import { errorResponse } from "@/lib/http/errors";
import {
	assertCombinedRateLimit,
	clientIp,
	requestHost,
} from "@/lib/http/rate-limit";
import { createRequestId } from "@/lib/http/request-id";

const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;
const MAX_PAGE_REDIRECTS = 3;
const CACHE_TTL_MS = 60 * 60 * 1000;
const SOUNDCLOUD_PAGE_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

const thumbnailCache = new Map<string, { href: string; expiresAt: number }>();

function isSoundcloudPageUrl(href: string): boolean {
  try {
    const url = new URL(href);
    const host = url.hostname.trim().toLowerCase().replace(/^www\./, "");
    return (
      url.protocol === "https:" &&
      (host === "soundcloud.com" || host === "on.soundcloud.com" || host === "m.soundcloud.com")
    );
  } catch {
    return false;
  }
}

async function fetchSoundcloudPage(
  trackUrl: string,
  signal: AbortSignal,
): Promise<Response | undefined> {
  let currentUrl = trackUrl;

  for (let hop = 0; hop <= MAX_PAGE_REDIRECTS; hop += 1) {
    const response = await fetch(currentUrl, {
      signal,
      redirect: "manual",
      headers: {
        accept: "text/html,application/xhtml+xml",
        "user-agent": SOUNDCLOUD_PAGE_UA,
      },
    });

    if (response.status < 300 || response.status >= 400) return response;

    await response.body?.cancel().catch(() => {});

    const location = response.headers.get("location");
    if (!location) return undefined;

    let nextUrl: string;
    try {
      nextUrl = new URL(location, currentUrl).toString();
    } catch {
      return undefined;
    }

    if (!isSoundcloudPageUrl(nextUrl)) return undefined;
    currentUrl = nextUrl;
  }

  return undefined;
}

async function fetchSoundcloudArtwork(trackUrl: string, signal: AbortSignal): Promise<string | undefined> {
  try {
    const pageResponse = await fetchSoundcloudPage(trackUrl, signal);
    if (pageResponse?.ok && isSoundcloudPageUrl(pageResponse.url)) {
      const html = await pageResponse.text();
      const fromPage = readSoundcloudArtworkFromHtml(html);
      if (fromPage) return fromPage;
    }
  } catch (error) {
    if (signal.aborted) throw error;
  }

  try {
    const oembedResponse = await fetch(
      `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(trackUrl)}`,
      {
        signal,
        redirect: "error",
        headers: {
          accept: "application/json",
          "user-agent": SOUNDCLOUD_PAGE_UA,
        },
      },
    );
    if (!oembedResponse.ok) return undefined;
    const body = (await oembedResponse.json().catch(() => null)) as {
      thumbnail_url?: unknown;
    } | null;
    return readSoundcloudArtworkUrl(body?.thumbnail_url);
  } catch (error) {
    if (signal.aborted) throw error;
    return undefined;
  }
}

export async function GET(request: Request) {
  const requestId = createRequestId();

  try {
    await assertCombinedRateLimit({
      ip: clientIp(request),
      host: requestHost(request),
      userId: "mix-cover",
      limit: RATE_LIMIT,
      windowMs: RATE_WINDOW_MS,
    });

    const rawUrl = new URL(request.url).searchParams.get("url") ?? "";
    const mix = readMixUrl(rawUrl);
    if (!mix || mix.platform !== "soundcloud") {
      throw validationError("El mix no es un link de SoundCloud.");
    }

    const cached = thumbnailCache.get(mix.url);
    if (cached && cached.expiresAt > Date.now()) {
      return Response.json(
        { thumbnailUrl: cached.href },
        { headers: { "x-request-id": requestId, "cache-control": "public, max-age=3600" } },
      );
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    let thumbnailUrl: string | undefined;
    try {
      thumbnailUrl = await fetchSoundcloudArtwork(mix.url, controller.signal);
    } finally {
      clearTimeout(timer);
    }

    if (!thumbnailUrl) {
      return Response.json(
        { thumbnailUrl: null },
        { headers: { "x-request-id": requestId } },
      );
    }

    thumbnailCache.set(mix.url, {
      href: thumbnailUrl,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return Response.json(
      { thumbnailUrl },
      { headers: { "x-request-id": requestId, "cache-control": "public, max-age=3600" } },
    );
  } catch (error) {
    return errorResponse(error, requestId);
  }
}
