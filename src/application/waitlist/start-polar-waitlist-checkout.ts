import type { PolarBillingRepository } from "@/application/ports/polar-billing-repository";
import type { PolarGateway } from "@/application/ports/polar-gateway";
import type { ReferralRepository } from "@/application/ports/referral-repository";
import type { WaitlistPaymentRepository } from "@/application/ports/waitlist-payment-repository";
import type { WaitlistRepository } from "@/application/ports/waitlist-repository";
import { collectBookedMeetingSlots } from "@/application/waitlist/collect-booked-meeting-slots";
import { serviceUnavailable, validationError } from "@/domain/errors";
import {
  INITIAL_ACTIVATION_PRICE,
  POLAR_METADATA,
  type PolarCheckoutSession,
} from "@/domain/polar";
import {
  formatPaymentAmount,
  generateOrderNumber,
  type PaymentCurrency,
  type WaitlistPaymentOrder,
} from "@/domain/waitlist-payment";
import {
  isWaitlistDraft,
  normalizeWaitlistDraft,
  waitlistRequestSchema,
} from "@/domain/waitlist";
import { verifyTurnstileToken } from "@/infrastructure/cloudflare/turnstile";

const SLOT_CONFLICT_WINDOW_MS = 25 * 60 * 1000;
const PAYMENT_HOLD_TTL_MS = 15 * 60 * 1000;

export type StartPolarWaitlistCheckoutResult =
  | { discarded: true }
  | { discarded: false; alreadyJoined: true; meetingAt: string | null }
  | {
      discarded: false;
      alreadyJoined: false;
      orderNumber: string;
      checkoutUrl: string;
      amount: number;
      currency: PaymentCurrency;
      amountFormatted: string;
      order: WaitlistPaymentOrder;
    };

/**
 * Reserva la reunión con un checkout de Polar del producto de activación.
 *
 * El `$120` de la cita es el mismo pago de activación del plan: cuando el
 * webhook confirme la orden, la cuenta de facturación queda activada y la
 * cita se registra en la lista de espera. Nada se confirma desde la URL de
 * éxito del checkout.
 */
export async function startPolarWaitlistCheckout(
  deps: {
    waitlist: WaitlistRepository;
    waitlistPayments: WaitlistPaymentRepository;
    billing: PolarBillingRepository;
    gateway: PolarGateway;
    products: { initialProductId?: string | null };
    referrals?: ReferralRepository;
  },
  input: {
    rawInput: unknown;
    origin: string;
    remoteIp?: string | null;
    supersedeOrderNumber?: string | null;
  },
): Promise<StartPolarWaitlistCheckoutResult> {
  const { waitlist, waitlistPayments, billing, gateway } = deps;

  const parsed = waitlistRequestSchema.safeParse(
    input.rawInput && typeof input.rawInput === "object" ? input.rawInput : {},
  );
  if (!parsed.success) {
    throw validationError("La solicitud no es válida");
  }

  const draft = normalizeWaitlistDraft(parsed.data);
  if (!isWaitlistDraft(draft)) {
    return { discarded: true };
  }

  if (!draft.meetingAt) {
    throw validationError("Seleccioná un día y una hora para nuestra reunión.");
  }

  const turnstileConfigured = Boolean(
    process.env.TURNSTILE_SECRET_KEY?.trim() &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim(),
  );
  if (turnstileConfigured || draft.turnstileToken) {
    const turnstileCheck = await verifyTurnstileToken({
      token: draft.turnstileToken,
      remoteIp: input.remoteIp,
    });
    if (!turnstileCheck.success) {
      throw validationError(
        turnstileCheck.error ||
          "Validación de seguridad de Cloudflare fallida. Intentá de nuevo.",
      );
    }
  }

  if (input.supersedeOrderNumber?.trim()) {
    await waitlistPayments.markFailed({
      orderNumber: input.supersedeOrderNumber.trim(),
      responseCode: "SUPERSEDED",
      description: "Reemplazada por una nueva sesión del usuario",
    });
  }

  const existing = await waitlist.findByEmail(draft.email);
  if (existing) {
    return {
      discarded: false,
      alreadyJoined: true,
      meetingAt: existing.meetingAt ?? null,
    };
  }

  const requestedTime = new Date(draft.meetingAt).getTime();
  if (!Number.isNaN(requestedTime)) {
    const activeSlots = await collectBookedMeetingSlots(
      waitlist,
      waitlistPayments,
    );
    const conflict = activeSlots.some((iso) => {
      const bookedTime = new Date(iso).getTime();
      if (Number.isNaN(bookedTime)) return false;
      return Math.abs(bookedTime - requestedTime) < SLOT_CONFLICT_WINDOW_MS;
    });
    if (conflict) {
      throw validationError(
        "Ese horario acaba de ocuparse. Por favor elegí otra hora disponible.",
      );
    }
  }

  const productId = deps.products.initialProductId;
  if (!productId) {
    throw serviceUnavailable(
      "La pasarela de pago Polar no está configurada en el servidor.",
    );
  }

  const account = await billing.ensureAccount({
    email: draft.email,
    name: draft.artistName,
    referralCode: draft.referralCode ?? null,
  });

  const amount = INITIAL_ACTIVATION_PRICE.amount;
  const currency = INITIAL_ACTIVATION_PRICE.currency;
  const orderNumber = generateOrderNumber();
  const expiresAt = new Date(Date.now() + PAYMENT_HOLD_TTL_MS).toISOString();

  const order = await waitlistPayments.createPendingOrder({
    orderNumber,
    draft,
    meetingAt: draft.meetingAt,
    amount,
    currency,
    expiresAt,
  });

  const cleanOrigin = input.origin.replace(/\/+$/, "");
  const successUrl = new URL("/acceso", cleanOrigin);
  successUrl.searchParams.set("polar", "return");
  const returnUrl = new URL("/acceso", cleanOrigin);
  returnUrl.searchParams.set("polar", "cancelled");

  const metadata: Record<string, string | number | boolean> = {
    [POLAR_METADATA.accountId]: account.id,
    [POLAR_METADATA.stage]: "initial",
    [POLAR_METADATA.email]: account.email,
    [POLAR_METADATA.waitlistOrder]: orderNumber,
  };
  if (account.name) metadata[POLAR_METADATA.name] = account.name;
  if (account.referralCode) {
    metadata[POLAR_METADATA.referral] = account.referralCode;
  }

  let checkout: PolarCheckoutSession;
  try {
    checkout = await gateway.createCheckout({
      stage: "initial",
      productId,
      externalCustomerId: account.id,
      customerEmail: account.email,
      customerName: account.name,
      successUrl: successUrl.toString(),
      returnUrl: returnUrl.toString(),
      metadata,
    });
  } catch (error) {
    await waitlistPayments
      .markFailed({
        orderNumber,
        responseCode: "POLAR_ERROR",
        description: "No se pudo crear el checkout de Polar",
      })
      .catch(() => undefined);
    throw error;
  }

  const now = new Date().toISOString();
  await billing.saveCheckout({
    id: checkout.id,
    billingAccountId: account.id,
    stage: "initial",
    status: checkout.status,
    productId,
    url: checkout.url,
    expiresAt: checkout.expiresAt,
    createdAt: now,
    updatedAt: now,
  });

  return {
    discarded: false,
    alreadyJoined: false,
    orderNumber,
    checkoutUrl: checkout.url,
    amount,
    currency,
    amountFormatted: formatPaymentAmount(amount, currency),
    order,
  };
}
