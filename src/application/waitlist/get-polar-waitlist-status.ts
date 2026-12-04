import type { WaitlistPaymentRepository } from "@/application/ports/waitlist-payment-repository";
import type { WaitlistRepository } from "@/application/ports/waitlist-repository";
import {
  formatPaymentAmount,
  type PaymentCurrency,
  type WaitlistPaymentOrder,
} from "@/domain/waitlist-payment";

export type RestorablePolarDraft = {
  artistName: string;
  email: string;
  phone: string;
  country: "CR" | "US";
  city: string;
  instagram: string;
  meetingAt: string;
  referralCode: string;
};

export type PolarWaitlistStatusResult =
  | {
      confirmed: true;
      alreadyJoined: boolean;
      artistName: string;
      country: "CR" | "US";
      meetingAt: string;
      payment: {
        orderNumber: string;
        amount: number;
        currency: PaymentCurrency;
        amountFormatted: string;
        authCode: string | null;
      };
    }
  | { confirmed: false; pending: true }
  | {
      confirmed: false;
      pending: false;
      message: string;
      draft: RestorablePolarDraft | null;
    };

function buildRestorableDraft(
  order: WaitlistPaymentOrder,
): RestorablePolarDraft {
  return {
    artistName: order.artistName,
    email: order.email,
    phone: order.phone ?? "",
    country: order.country,
    city: order.city ?? "",
    instagram: order.instagram ?? "",
    meetingAt: order.meetingAt,
    referralCode: order.referralCode ?? "",
  };
}

/**
 * Estado de la cita iniciada con Polar.
 *
 * Solo lee nuestro registro, que únicamente escriben webhooks verificados.
 * Si el pago todavía no llegó, devuelve `pending` para que el formulario
 * vuelva a consultar; nunca confirma desde el retorno del checkout.
 */
export async function getPolarWaitlistStatus(
  deps: {
    waitlist: WaitlistRepository;
    waitlistPayments: WaitlistPaymentRepository;
  },
  orderNumber: string,
  now: Date = new Date(),
): Promise<PolarWaitlistStatusResult> {
  const order = await deps.waitlistPayments.findByOrderNumber(orderNumber);
  if (!order) {
    return {
      confirmed: false,
      pending: false,
      message:
        "No encontramos la sesión de pago. Por favor seleccioná tu horario e intentá de nuevo.",
      draft: null,
    };
  }

  if (order.status === "paid") {
    const existing = await deps.waitlist.findByEmail(order.email);
    return {
      confirmed: true,
      alreadyJoined: Boolean(
        existing &&
          existing.paymentOrderNumber &&
          existing.paymentOrderNumber !== order.orderNumber,
      ),
      artistName: order.artistName,
      country: order.country,
      meetingAt: existing?.meetingAt ?? order.meetingAt,
      payment: {
        orderNumber: order.orderNumber,
        amount: order.amount,
        currency: order.currency,
        amountFormatted: formatPaymentAmount(order.amount, order.currency),
        authCode: order.authCode,
      },
    };
  }

  const expiresAt = Date.parse(order.expiresAt);
  const stillPending =
    order.status === "pending" &&
    (!Number.isFinite(expiresAt) || expiresAt > now.getTime());
  if (stillPending) {
    return { confirmed: false, pending: true };
  }

  const message =
    order.status === "failed"
      ? "El pago no se completó. Podés intentar nuevamente."
      : "La sesión de pago expiró. Podés intentar nuevamente.";

  return {
    confirmed: false,
    pending: false,
    message,
    draft: buildRestorableDraft(order),
  };
}
