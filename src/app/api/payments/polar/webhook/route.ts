import { validationError } from "@/domain/errors";
import { getApp } from "@/lib/composition/app";
import { errorResponse } from "@/lib/http/errors";
import {
  assertCombinedRateLimit,
  clientIp,
  requestHost,
} from "@/lib/http/rate-limit";
import { createRequestId } from "@/lib/http/request-id";

const WEBHOOK_RATE_LIMIT = 240;
const WEBHOOK_RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_WEBHOOK_BYTES = 1024 * 1024;

async function readWebhookBody(request: Request): Promise<string> {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > MAX_WEBHOOK_BYTES) {
    throw validationError("La notificación excede el límite permitido");
  }

  const raw = await request.text();
  if (raw.length > MAX_WEBHOOK_BYTES) {
    throw validationError("La notificación excede el límite permitido");
  }
  if (!raw.trim()) {
    throw validationError("La notificación está vacía");
  }
  return raw;
}

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    await assertCombinedRateLimit({
      ip: clientIp(request),
      host: requestHost(request),
      userId: "polar-webhook",
      limit: WEBHOOK_RATE_LIMIT,
      windowMs: WEBHOOK_RATE_WINDOW_MS,
    });

    const body = await readWebhookBody(request);
    const headers = {
      "webhook-id": request.headers.get("webhook-id") ?? "",
      "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
      "webhook-signature": request.headers.get("webhook-signature") ?? "",
    };
    if (!headers["webhook-id"]) {
      throw validationError("Falta webhook-id");
    }

    const app = getApp();
    const event = await app.polar.verifyWebhook({ body, headers });
    const result = await app.handlePolarWebhook({
      webhookId: headers["webhook-id"],
      event,
    });

    return Response.json(
      { ok: true, ...result },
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
