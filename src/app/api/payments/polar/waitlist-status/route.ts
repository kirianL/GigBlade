import { getApp } from "@/lib/composition/app";
import { errorResponse } from "@/lib/http/errors";
import {
  assertCombinedRateLimit,
  clientIp,
  requestHost,
} from "@/lib/http/rate-limit";
import { createRequestId } from "@/lib/http/request-id";
import {
  clearTilopayOrderCookieHeader,
  readCookieFromHeader,
  TILOPAY_ORDER_COOKIE,
  verifyTilopayOrderCookie,
} from "@/infrastructure/tilopay/signed-order-cookie";

const STATUS_RATE_LIMIT = 120;
const STATUS_RATE_WINDOW_MS = 10 * 60 * 1000;

export async function GET(request: Request) {
  const requestId = createRequestId();

  try {
    await assertCombinedRateLimit({
      ip: `${clientIp(request)}:polar-waitlist-status`,
      host: requestHost(request),
      limit: STATUS_RATE_LIMIT,
      windowMs: STATUS_RATE_WINDOW_MS,
    });

    const rawCookie = readCookieFromHeader(
      request.headers.get("cookie"),
      TILOPAY_ORDER_COOKIE,
    );
    const order = verifyTilopayOrderCookie(rawCookie);

    const headers = new Headers({
      "x-request-id": requestId,
      "Cache-Control": "no-store, max-age=0",
    });

    if (!order) {
      return Response.json(
        {
          confirmed: false,
          pending: false,
          message:
            "No encontramos la sesión de pago. Por favor seleccioná tu horario e intentá de nuevo.",
          draft: null,
        },
        { status: 200, headers },
      );
    }

    const result = await getApp().getPolarWaitlistStatus(order.orderNumber);
    if (result.confirmed) {
      headers.set("Set-Cookie", clearTilopayOrderCookieHeader());
    }

    return Response.json(result, { status: 200, headers });
  } catch (error) {
    return errorResponse(error, requestId);
  }
}
