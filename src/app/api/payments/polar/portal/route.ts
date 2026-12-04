import { getApp } from "@/lib/composition/app";
import { errorResponse } from "@/lib/http/errors";
import { requirePanelActor } from "@/lib/http/panel-request";
import {
  assertCombinedRateLimit,
  clientIp,
  requestHost,
} from "@/lib/http/rate-limit";
import { createRequestId } from "@/lib/http/request-id";

const PORTAL_RATE_LIMIT = 10;
const PORTAL_RATE_WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    const actor = await requirePanelActor(request);
    await assertCombinedRateLimit({
      ip: clientIp(request),
      host: requestHost(request),
      userId: `polar-portal:${actor.email}`,
      limit: PORTAL_RATE_LIMIT,
      windowMs: PORTAL_RATE_WINDOW_MS,
    });

    const origin = new URL(request.url).origin;
    const portal = await getApp().openPolarPortal(actor, origin);

    return Response.json(
      { url: portal.url },
      {
        status: 200,
        headers: {
          "x-request-id": requestId,
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  } catch (error) {
    return errorResponse(error, requestId);
  }
}
