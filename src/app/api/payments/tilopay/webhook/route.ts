import { createHmac, timingSafeEqual } from "node:crypto";

import { forbidden, validationError } from "@/domain/errors";
import { getApp } from "@/lib/composition/app";
import { getServerEnv } from "@/lib/env/server";
import { errorResponse } from "@/lib/http/errors";
import {
  assertCombinedRateLimit,
  clientIp,
  requestHost,
} from "@/lib/http/rate-limit";
import { createRequestId } from "@/lib/http/request-id";

const WEBHOOK_RATE_LIMIT = 60;
const WEBHOOK_RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_WEBHOOK_BYTES = 32 * 1024;
const SIGNATURE_HEADERS = ["x-tilopay-signature", "x-signature", "tilopay-signature"];

function readSignatureHeader(request: Request): string | null {
  for (const name of SIGNATURE_HEADERS) {
    const value = request.headers.get(name)?.trim();
    if (value) return value;
  }
  return null;
}

function decodeSignature(value: string): Buffer | null {
  const raw = value.replace(/^sha256=/i, "").trim();
  if (!raw) return null;

  if (/^[0-9a-f]{64}$/i.test(raw)) {
    return Buffer.from(raw, "hex");
  }

  const base64 = Buffer.from(raw, "base64");
  return base64.length === 32 ? base64 : null;
}

function hasValidSignature(rawText: string, header: string, secret: string): boolean {
  const provided = decodeSignature(header);
  if (!provided) return false;

  const expected = createHmac("sha256", secret).update(rawText, "utf8").digest();
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

function strField(
  data: Record<string, unknown>,
  ...keys: string[]
): string | null {
  for (const k of keys) {
    const val = data[k];
    if (typeof val === "string" && val.trim()) return val.trim();
    if (typeof val === "number" && Number.isFinite(val)) return String(val);
  }
  return null;
}

async function readWebhookPayload(
  request: Request,
): Promise<{ data: Record<string, unknown>; rawText: string }> {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > MAX_WEBHOOK_BYTES) {
    throw validationError("La notificación excede el límite permitido");
  }

  const rawText = await request.text();
  if (rawText.length > MAX_WEBHOOK_BYTES) {
    throw validationError("La notificación excede el límite permitido");
  }

  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams(rawText);
    const out: Record<string, unknown> = {};
    for (const [k, v] of params.entries()) {
      out[k] = v;
    }
    return { data: out, rawText };
  }

  if (!rawText.trim()) return { data: {}, rawText };
  try {
    const parsed = JSON.parse(rawText);
    return {
      data: parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {},
      rawText,
    };
  } catch {
    const params = new URLSearchParams(rawText);
    const out: Record<string, unknown> = {};
    for (const [k, v] of params.entries()) {
      out[k] = v;
    }
    return { data: out, rawText };
  }
}

export async function POST(request: Request) {
  const requestId = createRequestId();

  try {
    await assertCombinedRateLimit({
      ip: `${clientIp(request)}:tilopay-webhook`,
      host: requestHost(request),
      limit: WEBHOOK_RATE_LIMIT,
      windowMs: WEBHOOK_RATE_WINDOW_MS,
    });

    const { data, rawText } = await readWebhookPayload(request);

    const signature = readSignatureHeader(request);
    const webhookSecret = getServerEnv().TILOPAY_WEBHOOK_SECRET;
    if (webhookSecret && signature && !hasValidSignature(rawText, signature, webhookSecret)) {
      throw forbidden("Firma de webhook inválida");
    }

    const orderNumber = strField(data, "orderNumber", "order", "returnData");

    if (!orderNumber) {
      return Response.json(
        { ok: false, ignored: true },
        { status: 200, headers: { "x-request-id": requestId } },
      );
    }

    const result = await getApp().confirmTilopayWaitlistPayment({
      orderNumber,
      callbackCode: strField(data, "code"),
      callbackDescription: strField(data, "description"),
      callbackAuth: strField(data, "auth"),
      callbackTransactionId: strField(
        data,
        "tilopay-transaction",
        "tilopayTransactionId",
        "tpt",
        "id_tilopay",
      ),
    });

    return Response.json(
      { ok: true, confirmed: result.confirmed },
      { status: 200, headers: { "x-request-id": requestId } },
    );
  } catch (error) {
    return errorResponse(error, requestId);
  }
}
