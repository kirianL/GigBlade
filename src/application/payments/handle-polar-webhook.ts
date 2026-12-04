import type {
  PolarBillingRepository,
} from "@/application/ports/polar-billing-repository";
import type { ReferralRepository } from "@/application/ports/referral-repository";
import type { TenantRepository } from "@/application/ports/tenant-repository";
import type { WaitlistPaymentRepository } from "@/application/ports/waitlist-payment-repository";
import type { WaitlistRepository } from "@/application/ports/waitlist-repository";
import { serviceUnavailable, validationError } from "@/domain/errors";
import {
  accessStatusForAccount,
  accessStatusForSubscription,
  metadataString,
  normalizeBillingEmail,
  POLAR_METADATA,
  polarOrderKind,
  tenantStatusForAccess,
  type BillingAccessStatus,
  type PolarBillingAccount,
  type PolarOrderRecord,
  type PolarOrderSnapshot,
  type PolarSubscriptionRecord,
  type PolarSubscriptionSnapshot,
  type PolarWebhookEvent,
} from "@/domain/polar";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type PolarWebhookDeps = {
  billing: PolarBillingRepository;
  tenants?: TenantRepository;
  referrals?: ReferralRepository;
  waitlist?: WaitlistRepository;
  waitlistPayments?: WaitlistPaymentRepository;
  products: {
    initialProductId?: string | null;
    monthlyProductId?: string | null;
  };
  now?: () => Date;
};

function nowIso(deps: PolarWebhookDeps): string {
  return (deps.now?.() ?? new Date()).toISOString();
}

function eventTypeOf(event: PolarWebhookEvent): string {
  switch (event.type) {
    case "subscription.changed":
    case "checkout.changed":
      return event.eventType;
    case "ignored":
      return event.eventType;
    default:
      return event.type;
  }
}

async function resolveAccount(
  deps: PolarWebhookDeps,
  input: {
    externalCustomerId: string | null;
    metadata: Record<string, string | number | boolean>;
    email: string | null;
    name?: string | null;
  },
): Promise<PolarBillingAccount> {
  const tenantId = metadataString(input.metadata, POLAR_METADATA.tenantId);
  const panelSlug = metadataString(input.metadata, POLAR_METADATA.panelSlug);
  const referralCode = metadataString(input.metadata, POLAR_METADATA.referral);

  // Completa en la cuenta solo los vínculos que falten; nunca pisa los que ya
  // tiene (por ejemplo, un sitio ya asociado en un checkout anterior).
  const linkMetadata = async (
    account: PolarBillingAccount,
  ): Promise<PolarBillingAccount> => {
    const missingTenant = tenantId && !account.tenantId;
    const missingSlug = panelSlug && !account.panelSlug;
    const missingReferral = referralCode && !account.referralCode;
    if (!missingTenant && !missingSlug && !missingReferral) return account;
    return deps.billing.ensureAccount({
      email: account.email,
      name: account.name,
      tenantId,
      panelSlug,
      referralCode,
    });
  };

  const metadataAccountId = metadataString(
    input.metadata,
    POLAR_METADATA.accountId,
  );
  if (metadataAccountId && UUID_PATTERN.test(metadataAccountId)) {
    const byMetadata = await deps.billing.findAccountById(metadataAccountId);
    if (byMetadata) return linkMetadata(byMetadata);
  }

  if (input.externalCustomerId && UUID_PATTERN.test(input.externalCustomerId)) {
    const byExternalId = await deps.billing.findAccountById(
      input.externalCustomerId,
    );
    if (byExternalId) return linkMetadata(byExternalId);
  }

  const email = normalizeBillingEmail(input.email);
  if (!email) {
    throw serviceUnavailable(
      "El webhook de Polar no trae correo ni cuenta asociada.",
    );
  }

  return deps.billing.ensureAccount({
    email,
    name: input.name ?? null,
    tenantId,
    panelSlug,
    referralCode,
  });
}

async function syncTenantAccess(
  deps: PolarWebhookDeps,
  tenantId: string | null,
  access: BillingAccessStatus,
): Promise<void> {
  if (!tenantId || !deps.tenants?.updateStatus) return;
  const status = tenantStatusForAccess(access);
  if (!status) return;
  await deps.tenants.updateStatus(tenantId, status);
}

async function syncAccountAccess(
  deps: PolarWebhookDeps,
  accountId: string,
): Promise<void> {
  const account = await deps.billing.findAccountById(accountId);
  if (!account) return;
  const access = accessStatusForAccount(account, deps.now?.() ?? new Date());
  if (access !== account.accessStatus) {
    await deps.billing.setAccountAccess({
      accountId,
      accessStatus: access,
    });
  }
  // Siempre se re-aplica al tenant: si un intento anterior falló acá,
  // el reintento del webhook tiene que poder corregirlo.
  await syncTenantAccess(deps, account.tenantId, access);
}

async function recordReferral(
  deps: PolarWebhookDeps,
  account: PolarBillingAccount,
  order: PolarOrderRecord,
): Promise<void> {
  if (!account.referralCode || !deps.referrals) return;

  const affiliate = await deps.referrals.findAffiliateByCode(
    account.referralCode,
  );
  if (!affiliate || affiliate.status !== "active") return;

  const isInitial = order.kind === "initial";
  await deps.referrals.recordConversion({
    affiliateId: affiliate.id,
    djName: account.name ?? account.email,
    djEmail: account.email,
    tenantId: account.tenantId,
    chargeType: isInitial ? "initial_setup" : "monthly",
    amountUsd: order.amountCents / 100,
    packageId: isInitial ? "initial_setup" : "monthly",
  });
  await deps.billing.markOrderReferralRecorded(order.id, nowIso(deps));
}

async function orderRecord(
  deps: PolarWebhookDeps,
  account: PolarBillingAccount,
  order: PolarOrderSnapshot,
): Promise<PolarOrderRecord> {
  const existing = await deps.billing.findOrderById(order.id);
  return {
    id: order.id,
    billingAccountId: account.id,
    checkoutId: order.checkoutId,
    customerId: order.customerId,
    productId: order.productId,
    kind: polarOrderKind(order.productId, deps.products),
    status: order.status,
    paid: order.paid,
    amountCents: order.totalAmountCents,
    currency: order.currency,
    billingReason: order.billingReason,
    subscriptionId: order.subscriptionId,
    metadata: order.metadata,
    referralRecordedAt: existing?.referralRecordedAt ?? null,
    paidAt: order.paid ? order.paidAt : null,
    createdAt: existing?.createdAt ?? order.createdAt,
    updatedAt: nowIso(deps),
  };
}

/**
 * Si la orden de Polar nació del formulario de acceso, confirma la cita y
 * registra el DJ en la lista de espera. Es idempotente: un reintento del
 * webhook no duplica la inscripción ni vuelve a marcar la orden.
 */
async function completeWaitlistOrder(
  deps: PolarWebhookDeps,
  order: PolarOrderSnapshot,
): Promise<void> {
  const orderNumber = metadataString(
    order.metadata,
    POLAR_METADATA.waitlistOrder,
  );
  if (!orderNumber || !deps.waitlist || !deps.waitlistPayments) return;

  const pending = await deps.waitlistPayments.findByOrderNumber(orderNumber);
  if (!pending || pending.status === "paid") return;

  const paidAt = order.paidAt ?? nowIso(deps);
  let waitlistId = pending.waitlistId;
  if (!waitlistId) {
    let record = await deps.waitlist.findByEmail(pending.email);
    if (!record) {
      try {
        record = await deps.waitlist.insert({
          artistName: pending.artistName,
          email: pending.email,
          country: pending.country,
          city: pending.city,
          instagram: pending.instagram,
          phone: pending.phone,
          note: pending.note,
          meetingAt: pending.meetingAt,
          referralCode: pending.referralCode,
          packageId: pending.packageId,
          paymentStatus: "paid",
          paymentAmount: pending.amount,
          paymentCurrency: pending.currency,
          paymentOrderNumber: pending.orderNumber,
          paymentTransactionId: order.id,
          paymentAuthCode: null,
          paidAt,
        });
      } catch {
        record = await deps.waitlist.findByEmail(pending.email);
        if (!record) {
          throw serviceUnavailable(
            "No se pudo registrar la cita después del pago.",
          );
        }
      }
    }
    waitlistId = record.id;
  }

  await deps.waitlistPayments.markPaid({
    orderNumber,
    transactionId: order.id,
    authCode: null,
    responseCode: "polar",
    description: `Polar ${order.id}`,
    waitlistId,
    paidAt,
  });
}

async function handleOrderPaid(
  deps: PolarWebhookDeps,
  order: PolarOrderSnapshot,
): Promise<void> {
  const account = await resolveAccount(deps, {
    externalCustomerId: order.customerExternalId,
    metadata: order.metadata,
    email: order.customerEmail,
  });
  const record = await orderRecord(deps, account, order);
  await deps.billing.saveOrder(record);
  if (!order.paid) return;

  let shouldRecordReferral = false;

  if (record.kind === "initial") {
    const alreadyThisOrder = account.initialOrderId === order.id;
    const applied = alreadyThisOrder
      ? false
      : await deps.billing.applyInitialPayment({
          accountId: account.id,
          orderId: order.id,
          paidAt: order.paidAt ?? nowIso(deps),
          amountCents: order.totalAmountCents,
          currency: order.currency,
        });
    // Si ya era esta orden, un reintento puede completar la comisión que
    // quedó pendiente; si es otra orden, no se toca nada.
    shouldRecordReferral = applied || alreadyThisOrder;
  } else if (record.kind === "monthly") {
    shouldRecordReferral = true;
  }

  if (shouldRecordReferral && !record.referralRecordedAt) {
    await recordReferral(deps, account, record);
  }

  if (record.kind === "initial") {
    await syncAccountAccess(deps, account.id);
  }

  await completeWaitlistOrder(deps, order);
}

async function handleOrderRefunded(
  deps: PolarWebhookDeps,
  order: PolarOrderSnapshot,
): Promise<void> {
  const account = await resolveAccount(deps, {
    externalCustomerId: order.customerExternalId,
    metadata: order.metadata,
    email: order.customerEmail,
  });
  const record = await orderRecord(deps, account, order);
  await deps.billing.saveOrder(record);

  const now = deps.now?.() ?? new Date();
  // Si la suscripción mensual todavía da acceso (activa, en prueba o dentro
  // del período ya pagado), reembolsar la activación no debe quitarlo.
  const subscriptionAccess = account.subscriptionStatus
    ? accessStatusForSubscription(
        account.subscriptionStatus,
        account.currentPeriodEnd,
        now,
        account.subscriptionEndedAt,
      )
    : null;
  const subscriptionKeepsAccess =
    subscriptionAccess === "active" || subscriptionAccess === "past_due";

  if (
    record.kind === "initial" &&
    account.initialOrderId === order.id &&
    !subscriptionKeepsAccess
  ) {
    await deps.billing.setAccountAccess({
      accountId: account.id,
      accessStatus: "revoked",
      subscriptionEndedAt: nowIso(deps),
    });
    await syncTenantAccess(deps, account.tenantId, "revoked");
  }
}

async function subscriptionRecord(
  deps: PolarWebhookDeps,
  account: PolarBillingAccount,
  subscription: PolarSubscriptionSnapshot,
): Promise<PolarSubscriptionRecord> {
  const existing = await deps.billing.findSubscriptionById(subscription.id);
  return {
    id: subscription.id,
    billingAccountId: account.id,
    customerId: subscription.customerId,
    productId: subscription.productId,
    status: subscription.status,
    amountCents: subscription.amountCents,
    currency: subscription.currency,
    recurringInterval: subscription.recurringInterval,
    recurringIntervalCount: subscription.recurringIntervalCount,
    currentPeriodStart: subscription.currentPeriodStart,
    currentPeriodEnd: subscription.currentPeriodEnd,
    trialStart: subscription.trialStart,
    trialEnd: subscription.trialEnd,
    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    canceledAt: subscription.canceledAt,
    endsAt: subscription.endsAt,
    endedAt: subscription.endedAt,
    metadata: subscription.metadata,
    createdAt: existing?.createdAt ?? subscription.createdAt,
    updatedAt: nowIso(deps),
  };
}

async function handleSubscriptionChanged(
  deps: PolarWebhookDeps,
  subscription: PolarSubscriptionSnapshot,
): Promise<void> {
  const account = await resolveAccount(deps, {
    externalCustomerId: subscription.customerExternalId,
    metadata: subscription.metadata,
    email: subscription.customerEmail,
  });
  const record = await subscriptionRecord(deps, account, subscription);
  await deps.billing.saveSubscription(record);

  const now = deps.now?.() ?? new Date();
  const access = accessStatusForSubscription(
    subscription.status,
    subscription.currentPeriodEnd,
    now,
    subscription.endedAt,
  );
  const subscriptionEndedAt =
    access === "canceled" || access === "revoked"
      ? (subscription.endedAt ??
        subscription.endsAt ??
        subscription.currentPeriodEnd ??
        now.toISOString())
      : null;

  const applied = await deps.billing.applySubscriptionState({
    accountId: account.id,
    subscription: record,
    accessStatus: access,
    subscriptionEndedAt,
  });

  // Un evento viejo de una suscripción reemplazada no puede tocar el sitio.
  if (!applied) return;
  await syncTenantAccess(deps, account.tenantId, access);
}

async function handleCheckoutChanged(
  deps: PolarWebhookDeps,
  checkout: { id: string; status: string },
): Promise<void> {
  const existing = await deps.billing.findCheckoutById(checkout.id);
  if (!existing) return;
  await deps.billing.saveCheckout({
    ...existing,
    status: checkout.status,
    updatedAt: nowIso(deps),
  });
}

async function processEvent(
  deps: PolarWebhookDeps,
  event: PolarWebhookEvent,
): Promise<void> {
  switch (event.type) {
    case "order.paid":
      return handleOrderPaid(deps, event.order);
    case "order.refunded":
      return handleOrderRefunded(deps, event.order);
    case "subscription.changed":
      return handleSubscriptionChanged(deps, event.subscription);
    case "checkout.changed":
      return handleCheckoutChanged(deps, event.checkout);
    case "ignored":
      return;
  }
}

/**
 * Procesa un webhook ya verificado.
 *
 * `webhook-id` es la clave de idempotencia. Si el procesamiento falla, el
 * evento queda marcado como fallido y un reintento de Polar lo vuelve a tomar.
 */
export async function handlePolarWebhook(
  deps: PolarWebhookDeps,
  input: { webhookId: string; event: PolarWebhookEvent },
): Promise<{ processed: boolean; duplicate: boolean }> {
  const webhookId = input.webhookId.trim();
  if (!webhookId) throw validationError("Falta webhook-id.");
  const eventType = eventTypeOf(input.event);

  const claimed = await deps.billing.claimWebhookEvent({
    webhookId,
    eventType,
  });
  if (!claimed) return { processed: false, duplicate: true };

  try {
    await processEvent(deps, input.event);
    await deps.billing.completeWebhookEvent(webhookId);
    return { processed: true, duplicate: false };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "unknown";
    await deps.billing
      .failWebhookEvent(webhookId, reason.slice(0, 300))
      .catch(() => undefined);
    throw error;
  }
}
