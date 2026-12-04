import { getApp } from "@/lib/composition/app";
import { errorResponse } from "@/lib/http/errors";
import { readJsonBody, requirePanelActor } from "@/lib/http/panel-request";
import {
  assertCombinedRateLimit,
  clientIp,
  requestHost,
} from "@/lib/http/rate-limit";
import { createRequestId } from "@/lib/http/request-id";

const CHECKOUT_RATE_LIMIT = 10;
const CHECKOUT_RATE_WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    const actor = await requirePanelActor(request);
    await assertCombinedRateLimit({
      ip: clientIp(request),
      host: requestHost(request),
      userId: `polar-checkout:${actor.email}`,
      limit: CHECKOUT_RATE_LIMIT,
      windowMs: CHECKOUT_RATE_WINDOW_MS,
    });

    const body = (await readJsonBody(request)) as {
      stage: unknown;
      referralCode?: unknown;
    };
    const origin = new URL(request.url).origin;
    const checkout = await getApp().startPolarCheckout(actor, body, origin);

    return Response.json(
      {
        url: checkout.url,
        stage: checkout.stage,
        trialDays: checkout.trialDays,
      },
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
