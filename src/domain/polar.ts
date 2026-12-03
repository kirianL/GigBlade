import { validationError } from "@/domain/errors";
import type { TenantStatus } from "@/domain/tenant";

/**
 * Contrato interno de facturación con Polar.
 *
 * Regla de oro: el `success_url` del checkout NUNCA es prueba de pago.
 * Solo un webhook verificado (firma de Polar) actualiza estos registros.
 */

export type PolarCheckoutStage = "initial" | "subscription";

export type PolarSubscriptionStatus =
  | "incomplete"
  | "incomplete_expired"
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "unpaid"
  | "paused"
  | "trial_ended";

export type BillingAccessStatus =
  | "pending"
  | "active"
  | "past_due"
  | "canceled"
  | "revoked";

export type PolarOrderKind = "initial" | "monthly" | "other";

export type PolarBillingAccount = {
  id: string;
  email: string;
  name: string | null;
  tenantId: string | null;
  panelSlug: string | null;
  referralCode: string | null;
  initialOrderId: string | null;
  initialPaidAt: string | null;
  initialAmountCents: number | null;
  initialCurrency: string | null;
  subscriptionId: string | null;
  subscriptionStatus: PolarSubscriptionStatus | null;
  subscriptionEndedAt: string | null;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  accessStatus: BillingAccessStatus;
  createdAt: string;
  updatedAt: string;
};

export type PolarCheckoutRecord = {
  id: string;
  billingAccountId: string;
  stage: PolarCheckoutStage;
  status: string;
  productId: string;
  url: string;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PolarOrderRecord = {
  id: string;
  billingAccountId: string | null;
  checkoutId: string | null;
  customerId: string | null;
  productId: string | null;
  kind: PolarOrderKind;
  status: string;
  paid: boolean;
  amountCents: number;
  currency: string | null;
  billingReason: string | null;
  subscriptionId: string | null;
  metadata: Record<string, string | number | boolean>;
  referralRecordedAt: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PolarSubscriptionRecord = {
  id: string;
  billingAccountId: string | null;
  customerId: string | null;
  productId: string | null;
  status: PolarSubscriptionStatus;
  amountCents: number;
  currency: string | null;
  recurringInterval: string | null;
  recurringIntervalCount: number | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  trialStart: string | null;
  trialEnd: string | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  endsAt: string | null;
  endedAt: string | null;
  metadata: Record<string, string | number | boolean>;
  createdAt: string;
  updatedAt: string;
};

export type PolarCheckoutSession = {
  id: string;
  url: string;
  status: string;
  expiresAt: string | null;
};

/** Datos normalizados de una orden de Polar (subconjunto que usamos). */
export type PolarOrderSnapshot = {
  id: string;
  status: string;
  paid: boolean;
  totalAmountCents: number;
  currency: string;
  productId: string | null;
  customerId: string;
  customerEmail: string | null;
  customerExternalId: string | null;
  subscriptionId: string | null;
  checkoutId: string | null;
  billingReason: string;
  metadata: Record<string, string | number | boolean>;
  paidAt: string | null;
  createdAt: string;
};

/** Datos normalizados de una suscripción de Polar. */
export type PolarSubscriptionSnapshot = {
  id: string;
  status: PolarSubscriptionStatus;
  amountCents: number;
  currency: string;
  recurringInterval: string;
  recurringIntervalCount: number;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  trialStart: string | null;
  trialEnd: string | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  endsAt: string | null;
  endedAt: string | null;
  customerId: string;
  customerEmail: string | null;
  customerExternalId: string | null;
  productId: string;
  checkoutId: string | null;
  metadata: Record<string, string | number | boolean>;
  createdAt: string;
};

export type PolarCheckoutSnapshot = {
  id: string;
  status: string;
  productId: string | null;
  customerEmail: string | null;
  customerExternalId: string | null;
  subscriptionId: string | null;
  metadata: Record<string, string | number | boolean>;
};

/**
 * Evento de webhook ya verificado y normalizado. El SDK de Polar se queda
 * en infraestructura; dominio y aplicación solo ven este contrato.
 */
export type PolarWebhookEvent =
  | { type: "order.paid"; order: PolarOrderSnapshot }
  | { type: "order.refunded"; order: PolarOrderSnapshot }
  | {
      type: "subscription.changed";
      eventType: string;
      subscription: PolarSubscriptionSnapshot;
    }
  | { type: "checkout.changed"; eventType: string; checkout: PolarCheckoutSnapshot }
  | { type: "ignored"; eventType: string };

export const POLAR_METADATA = {
  accountId: "gb_account_id",
  stage: "gb_stage",
  email: "gb_email",
  name: "gb_name",
  referral: "gb_referral",
  tenantId: "gb_tenant_id",
  panelSlug: "gb_panel_slug",
  waitlistOrder: "gb_waitlist_order",
} as const;

/**
 * Precio de lista del producto de activación. Solo se usa para mostrar el
 * monto en el formulario de acceso: el cobro real lo define Polar.
 */
export const INITIAL_ACTIVATION_PRICE = {
  amount: 120,
  currency: "USD",
} as const;

export const INITIAL_ACCESS_WINDOW_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SUBSCRIPTION_STATUSES = new Set<PolarSubscriptionStatus>([
  "incomplete",
  "incomplete_expired",
  "trialing",
  "active",
  "past_due",
  "canceled",
  "unpaid",
  "paused",
  "trial_ended",
]);

const ACCESS_STATUSES = new Set<BillingAccessStatus>([
  "pending",
  "active",
  "past_due",
  "canceled",
  "revoked",
]);

export function normalizeBillingEmail(value: unknown): string {
  return (typeof value === "string" ? value : "").trim().toLowerCase();
}

export function assertBillingEmail(value: unknown): string {
  const email = normalizeBillingEmail(value);
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    throw validationError("Escribí un correo válido para la facturación.");
  }
  return email;
}

export function isPolarCheckoutStage(value: unknown): value is PolarCheckoutStage {
  return value === "initial" || value === "subscription";
}

export function isPolarSubscriptionStatus(
  value: unknown,
): value is PolarSubscriptionStatus {
  return (
    typeof value === "string" &&
    SUBSCRIPTION_STATUSES.has(value as PolarSubscriptionStatus)
  );
}

export function isBillingAccessStatus(
  value: unknown,
): value is BillingAccessStatus {
  return (
    typeof value === "string" &&
    ACCESS_STATUSES.has(value as BillingAccessStatus)
  );
}

export function metadataString(
  metadata: Record<string, string | number | boolean> | null | undefined,
  key: string,
): string | null {
  const value = metadata?.[key];
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return null;
}

export function polarOrderKind(
  productId: string | null | undefined,
  products: { initialProductId?: string | null; monthlyProductId?: string | null },
): PolarOrderKind {
  if (!productId) return "other";
  if (products.initialProductId && productId === products.initialProductId) {
    return "initial";
  }
  if (products.monthlyProductId && productId === products.monthlyProductId) {
    return "monthly";
  }
  return "other";
}

/**
 * Estado de acceso derivado del estado real de la suscripción en Polar.
 * `canceled` conserva acceso hasta el final del período ya pagado.
 */
export function accessStatusForSubscription(
  status: PolarSubscriptionStatus | null | undefined,
  currentPeriodEnd: string | null | undefined,
  now: Date = new Date(),
  endedAt: string | null | undefined = null,
): BillingAccessStatus {
  if (!status) return "pending";
  // Una suscripción con `ended_at` ya no da acceso, aunque el período
  // figure con fecha futura por datos viejos.
  if (endedAt) return "revoked";

  if (status === "trialing" || status === "active") return "active";
  if (status === "past_due" || status === "trial_ended") return "past_due";

  if (status === "canceled" || status === "paused") {
    const end = currentPeriodEnd ? Date.parse(currentPeriodEnd) : Number.NaN;
    return Number.isFinite(end) && end > now.getTime() ? "active" : "canceled";
  }

  if (status === "incomplete") return "pending";

  // incomplete_expired | unpaid
  return "revoked";
}

/**
 * Acceso de la cuenta completa. Sin suscripción, el pago inicial habilita
 * una ventana de 30 días para configurar el cobro mensual.
 */
export function accessStatusForAccount(
  account: Pick<
    PolarBillingAccount,
    | "initialPaidAt"
    | "subscriptionStatus"
    | "subscriptionEndedAt"
    | "currentPeriodEnd"
  >,
  now: Date = new Date(),
): BillingAccessStatus {
  if (account.subscriptionEndedAt) return "revoked";

  if (account.subscriptionStatus) {
    return accessStatusForSubscription(
      account.subscriptionStatus,
      account.currentPeriodEnd,
      now,
    );
  }

  if (account.initialPaidAt) {
    const paidAt = Date.parse(account.initialPaidAt);
    if (Number.isFinite(paidAt) && paidAt + INITIAL_ACCESS_WINDOW_DAYS * DAY_MS > now.getTime()) {
      return "active";
    }
    return "past_due";
  }

  return "pending";
}

/**
 * `null` significa "no tocar el tenant": una cuenta sin pago no debe
 * suspender sitios previos que no forman parte de este flujo.
 */
export function tenantStatusForAccess(
  access: BillingAccessStatus,
): TenantStatus | null {
  if (access === "active" || access === "past_due") return "active";
  if (access === "canceled" || access === "revoked") return "suspended";
  return null;
}

/**
 * Días de trial para que el primer cobro mensual caiga 30 días después del
 * pago inicial, incluso si el DJ configura el cobro unos días más tarde.
 */
export function subscriptionTrialDays(
  initialPaidAt: string | null | undefined,
  now: Date = new Date(),
): number {
  const paidAt = initialPaidAt ? Date.parse(initialPaidAt) : Number.NaN;
  if (!Number.isFinite(paidAt)) return INITIAL_ACCESS_WINDOW_DAYS;

  const remainingMs = paidAt + INITIAL_ACCESS_WINDOW_DAYS * DAY_MS - now.getTime();
  const days = Math.ceil(remainingMs / DAY_MS);
  return Math.min(INITIAL_ACCESS_WINDOW_DAYS, Math.max(1, days));
}

export function hasActiveSubscription(
  account: Pick<
    PolarBillingAccount,
    "subscriptionStatus" | "subscriptionEndedAt"
  >,
): boolean {
  return (
    !account.subscriptionEndedAt &&
    (account.subscriptionStatus === "trialing" ||
      account.subscriptionStatus === "active" ||
      account.subscriptionStatus === "past_due")
  );
}

export type PolarBillingStatus = {
  email: string;
  stage: PolarCheckoutStage | null;
  checkoutStatus: string | null;
  initialPaid: boolean;
  initialPaidAt: string | null;
  subscriptionStatus: PolarSubscriptionStatus | null;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  accessStatus: BillingAccessStatus;
  nextStep: "payment" | "subscription" | "done" | "manage";
};

export function nextBillingStep(
  account: Pick<
    PolarBillingAccount,
    | "initialPaidAt"
    | "subscriptionStatus"
    | "subscriptionEndedAt"
    | "currentPeriodEnd"
  >,
  access: BillingAccessStatus,
): PolarBillingStatus["nextStep"] {
  if (!account.initialPaidAt) return "payment";
  if (hasActiveSubscription(account)) return "done";
  // Suscripción vigente pero con un problema (pago fallido, por ejemplo):
  // se resuelve desde el portal, no creando otra.
  if (
    account.subscriptionStatus &&
    (access === "active" || access === "past_due")
  ) {
    return "manage";
  }
  // Revocado: solo portal/soporte. Cancelada o incompleta: puede reintentar.
  if (access === "revoked") return "manage";
  return "subscription";
}
