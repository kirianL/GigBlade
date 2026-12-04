import { createPolar, webhooks } from "@polar-sh/sdk/2026-10";

import type {
  CreatePolarCheckoutInput,
  CreatePolarPortalInput,
  PolarGateway,
} from "@/application/ports/polar-gateway";
import { serviceUnavailable, validationError } from "@/domain/errors";
import type {
  PolarCheckoutSnapshot,
  PolarOrderSnapshot,
  PolarSubscriptionSnapshot,
  PolarSubscriptionStatus,
  PolarWebhookEvent,
} from "@/domain/polar";

type PolarEnvironment = "sandbox" | "production";
type PolarClient = ReturnType<typeof createPolar>;
type CheckoutCreateBody = Parameters<PolarClient["checkouts"]["create"]>[0];
type WebhookPayload = Awaited<ReturnType<typeof webhooks.validateEvent>>;
type Order = Extract<WebhookPayload, { type: "order.paid" }>["data"];
type Subscription = Extract<
  WebhookPayload,
  { type: "subscription.updated" }
>["data"];
type CheckoutEvent = Extract<
  WebhookPayload,
  { type: "checkout.updated" }
>["data"];

type Metadata = Record<string, string | number | boolean>;

function metadata(value: Metadata | null | undefined): Metadata {
  return value ?? {};
}

function orderSnapshot(order: Order): PolarOrderSnapshot {
  return {
    id: order.id,
    status: order.status,
    paid: order.paid,
    totalAmountCents: order.total_amount,
    currency: order.currency,
    productId: order.product_id,
    customerId: order.customer_id,
    customerEmail: order.customer?.email ?? null,
    customerExternalId: order.customer?.external_id ?? null,
    subscriptionId: order.subscription_id,
    checkoutId: order.checkout_id,
    billingReason: order.billing_reason,
    metadata: metadata(order.metadata),
    paidAt: order.modified_at ?? order.created_at,
    createdAt: order.created_at,
  };
}

function subscriptionSnapshot(
  subscription: Subscription,
): PolarSubscriptionSnapshot {
  return {
    id: subscription.id,
    status: subscription.status as PolarSubscriptionStatus,
    amountCents: subscription.amount,
    currency: subscription.currency,
    recurringInterval: subscription.recurring_interval,
    recurringIntervalCount: subscription.recurring_interval_count,
    currentPeriodStart: subscription.current_period_start,
    currentPeriodEnd: subscription.current_period_end,
    trialStart: subscription.trial_start,
    trialEnd: subscription.trial_end,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    canceledAt: subscription.canceled_at,
    endsAt: subscription.ends_at,
    endedAt: subscription.ended_at,
    customerId: subscription.customer_id,
    customerEmail: subscription.customer?.email ?? null,
    customerExternalId: subscription.customer?.external_id ?? null,
    productId: subscription.product_id,
    checkoutId: subscription.checkout_id,
    metadata: metadata(subscription.metadata),
    createdAt: subscription.created_at,
  };
}

function checkoutSnapshot(
  checkout: CheckoutEvent,
): PolarCheckoutSnapshot {
  return {
    id: checkout.id,
    status: checkout.status,
    productId: checkout.product_id,
    customerEmail: checkout.customer_email,
    customerExternalId: checkout.external_customer_id,
    subscriptionId: checkout.subscription_id,
    metadata: metadata(checkout.metadata),
  };
}

function normalizeEvent(payload: WebhookPayload): PolarWebhookEvent {
  switch (payload.type) {
    case "order.paid":
      return { type: "order.paid", order: orderSnapshot(payload.data) };
    case "order.refunded":
      return { type: "order.refunded", order: orderSnapshot(payload.data) };
    case "subscription.created":
    case "subscription.active":
    case "subscription.updated":
    case "subscription.cycled":
    case "subscription.canceled":
    case "subscription.uncanceled":
    case "subscription.past_due":
    case "subscription.paused":
    case "subscription.resumed":
    case "subscription.revoked":
    case "subscription.migrated":
      return {
        type: "subscription.changed",
        eventType: payload.type,
        subscription: subscriptionSnapshot(payload.data),
      };
    case "checkout.created":
    case "checkout.updated":
    case "checkout.expired":
      return {
        type: "checkout.changed",
        eventType: payload.type,
        checkout: checkoutSnapshot(payload.data),
      };
    default:
      return { type: "ignored", eventType: payload.type };
  }
}

export class PolarSdkGateway implements PolarGateway {
  private client: ReturnType<typeof createPolar> | null = null;

  constructor(
    private readonly options: {
      accessToken?: string | null;
      webhookSecret?: string | null;
      environment?: PolarEnvironment;
    } = {},
  ) {}

  private polar() {
    if (this.client) return this.client;
    const accessToken = this.options.accessToken?.trim();
    if (!accessToken) {
      throw serviceUnavailable("Falta configurar POLAR_ACCESS_TOKEN.");
    }
    this.client = createPolar({
      accessToken,
      environment: this.options.environment ?? "sandbox",
    });
    return this.client;
  }

  async createCheckout(input: CreatePolarCheckoutInput) {
    const body: CheckoutCreateBody = {
      products: [input.productId],
      external_customer_id: input.externalCustomerId,
      customer_email: input.customerEmail,
      ...(input.customerName ? { customer_name: input.customerName } : {}),
      success_url: input.successUrl,
      ...(input.returnUrl ? { return_url: input.returnUrl } : {}),
      metadata: input.metadata,
    };

    if (input.trialDays && input.trialDays > 0) {
      body.trial_interval = "day";
      body.trial_interval_count = Math.min(365, Math.round(input.trialDays));
      body.allow_trial = true;
    }

    const checkout = await this.polar().checkouts.create(body);
    return {
      id: checkout.id,
      url: checkout.url,
      status: checkout.status,
      expiresAt: checkout.expires_at ?? null,
    };
  }

  async verifyWebhook(input: {
    body: string;
    headers: Record<string, string>;
  }): Promise<PolarWebhookEvent> {
    const secret = this.options.webhookSecret?.trim();
    if (!secret) {
      throw serviceUnavailable("Falta configurar POLAR_WEBHOOK_SECRET.");
    }

    let payload: WebhookPayload;
    try {
      payload = await webhooks.validateEvent(input.body, input.headers, secret);
    } catch (error) {
      // Un tipo de evento nuevo de Polar no debe romper el endpoint:
      // la firma ya se verificó y el evento simplemente no nos interesa.
      if (error instanceof webhooks.PolarWebhookUnknownTypeError) {
        let eventType = "unknown";
        try {
          const parsed = JSON.parse(input.body) as { type?: unknown };
          if (typeof parsed.type === "string") eventType = parsed.type;
        } catch {
          // El cuerpo ya se validó como JSON dentro del SDK.
        }
        return { type: "ignored", eventType };
      }
      throw validationError("Firma de webhook inválida.");
    }

    return normalizeEvent(payload);
  }

  async createCustomerPortal(input: CreatePolarPortalInput) {
    const session = await this.polar().customerSessions.create({
      external_customer_id: input.externalCustomerId,
      return_url: input.returnUrl,
    });
    return { url: session.customer_portal_url };
  }
}
