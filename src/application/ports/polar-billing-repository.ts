import type {
  BillingAccessStatus,
  PolarBillingAccount,
  PolarCheckoutRecord,
  PolarOrderRecord,
  PolarSubscriptionRecord,
} from "@/domain/polar";

export type EnsureBillingAccountInput = {
  email: string;
  name?: string | null;
  tenantId?: string | null;
  panelSlug?: string | null;
  referralCode?: string | null;
};

export type ApplyInitialPaymentInput = {
  accountId: string;
  orderId: string;
  paidAt: string;
  amountCents: number;
  currency: string;
};

export type ApplySubscriptionStateInput = {
  accountId: string;
  subscription: PolarSubscriptionRecord;
  accessStatus: BillingAccessStatus;
  /** Solo se escribe cuando el período ya terminó o la suscripción fue revocada. */
  subscriptionEndedAt: string | null;
};

/**
 * Persistencia de facturación Polar.
 *
 * Las escrituras que nacen de webhooks son condicionales e idempotentes:
 * un evento repetido no puede activar dos veces la misma orden ni pisar una
 * suscripción más nueva con un evento viejo.
 */
export interface PolarBillingRepository {
  findAccountByEmail(email: string): Promise<PolarBillingAccount | null>;
  findAccountById(id: string): Promise<PolarBillingAccount | null>;
  /** Crea la cuenta si no existe y completa solo los campos aún vacíos. */
  ensureAccount(input: EnsureBillingAccountInput): Promise<PolarBillingAccount>;
  saveAccount(account: PolarBillingAccount): Promise<void>;

  saveCheckout(checkout: PolarCheckoutRecord): Promise<void>;
  findCheckoutById(id: string): Promise<PolarCheckoutRecord | null>;
  findLatestCheckoutByAccountId(
    accountId: string,
  ): Promise<PolarCheckoutRecord | null>;

  findOrderById(id: string): Promise<PolarOrderRecord | null>;
  saveOrder(order: PolarOrderRecord): Promise<void>;
  markOrderReferralRecorded(orderId: string, at: string): Promise<void>;

  findSubscriptionById(id: string): Promise<PolarSubscriptionRecord | null>;
  saveSubscription(subscription: PolarSubscriptionRecord): Promise<void>;

  /**
   * Registra la orden inicial solo si la cuenta todavía no tiene una.
   * Devuelve `true` únicamente cuando esta llamada la registró.
   */
  applyInitialPayment(input: ApplyInitialPaymentInput): Promise<boolean>;

  /**
   * Aplica el estado de una suscripción si es la actual (o la primera).
   * Devuelve `true` cuando la cuenta quedó actualizada.
   */
  applySubscriptionState(input: ApplySubscriptionStateInput): Promise<boolean>;

  setAccountAccess(input: {
    accountId: string;
    accessStatus: BillingAccessStatus;
    subscriptionEndedAt?: string | null;
  }): Promise<void>;

  /**
   * Deduplica entregas del webhook por `webhook-id`.
   * Reclama eventos nuevos, fallidos o trabados; ignora procesados y en curso.
   */
  claimWebhookEvent(input: {
    webhookId: string;
    eventType: string;
  }): Promise<boolean>;
  completeWebhookEvent(webhookId: string): Promise<void>;
  failWebhookEvent(webhookId: string, reason: string): Promise<void>;
}
