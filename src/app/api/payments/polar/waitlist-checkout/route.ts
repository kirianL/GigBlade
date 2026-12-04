import { getApp } from "@/lib/composition/app";
import { errorResponse } from "@/lib/http/errors";
import {
  assertValidPublicOrigin,
  readPublicJsonBody,
  resolveSafeRequestOrigin,
} from "@/lib/http/public-post";
import {
  assertCombinedRateLimit,
  clientIp,
  requestHost,
} from "@/lib/http/rate-limit";
import { createRequestId } from "@/lib/http/request-id";
import {
  buildTilopayOrderCookieHeader,
  readCookieFromHeader,
  signTilopayOrderCookie,
  TILOPAY_ORDER_COOKIE,
  verifyTilopayOrderCookie,
} from "@/infrastructure/tilopay/signed-order-cookie";

const SESSION_RATE_LIMIT = 8;
const SESSION_RATE_WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    const ip = clientIp(request);
    await assertCombinedRateLimit({
      ip: `${ip}:polar-waitlist-checkout`,
      host: requestHost(request),
      limit: SESSION_RATE_LIMIT,
      windowMs: SESSION_RATE_WINDOW_MS,
    });
    assertValidPublicOrigin(request);

    const priorCookie = readCookieFromHeader(
      request.headers.get("cookie"),
      TILOPAY_ORDER_COOKIE,
    );
    const priorOrder = verifyTilopayOrderCookie(priorCookie);

    const body = await readPublicJsonBody(request);
    const origin = resolveSafeRequestOrigin(request);
    const result = await getApp().startPolarWaitlistCheckout(
      body,
      origin,
      ip,
      priorOrder?.orderNumber ?? null,
    );

    if (result.discarded) {
      return Response.json(
        { discarded: true },
        {
          status: 200,
          headers: {
            "x-request-id": requestId,
            "Cache-Control": "no-store, max-age=0",
          },
        },
      );
    }

    if (result.alreadyJoined) {
      return Response.json(
        { alreadyJoined: true, meetingAt: result.meetingAt },
        {
          status: 200,
          headers: {
            "x-request-id": requestId,
            "Cache-Control": "no-store, max-age=0",
          },
        },
      );
    }

    const signedCookie = signTilopayOrderCookie(result.order);
    return Response.json(
      {
        alreadyJoined: false,
        orderNumber: result.orderNumber,
        checkoutUrl: result.checkoutUrl,
        amount: result.amount,
        currency: result.currency,
        amountFormatted: result.amountFormatted,
      },
      {
        status: 200,
        headers: {
          "x-request-id": requestId,
          "Cache-Control": "no-store, max-age=0",
          "Set-Cookie": buildTilopayOrderCookieHeader(signedCookie),
        },
      },
    );
  } catch (error) {
    return errorResponse(error, requestId);
  }
}
