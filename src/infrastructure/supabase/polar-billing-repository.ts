import "server-only";

import type {
  ApplyInitialPaymentInput,
  ApplySubscriptionStateInput,
  EnsureBillingAccountInput,
  PolarBillingRepository,
} from "@/application/ports/polar-billing-repository";
import type {
  BillingAccessStatus,
  PolarBillingAccount,
  PolarCheckoutRecord,
  PolarOrderRecord,
  PolarSubscriptionRecord,
  PolarSubscriptionStatus,
} from "@/domain/polar";
import { createSupabaseAdminClient } from "@/infrastructure/supabase/admin";
import {
  failPostgrestQuery,
  readPostgrestResult,
} from "@/infrastructure/supabase/postgrest";

type AccountRow = {
  id: string;
  email: string;
  name: string | null;
  tenant_id: string | null;
  panel_slug: string | null;
  referral_code: string | null;
  initial_order_id: string | null;
  initial_paid_at: string | null;
  initial_amount_cents: number | string | null;
  initial_currency: string | null;
  subscription_id: string | null;
  subscription_status: string | null;
  subscription_ended_at: string | null;
  trial_ends_at: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  access_status: string;
  created_at: string;
  updated_at: string;
};

type CheckoutRow = {
  id: string;
  billing_account_id: string;
  stage: "initial" | "subscription";
  status: string;
  product_id: string;
  url: string;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

type OrderRow = {
  id: string;
  billing_account_id: string | null;
  checkout_id: string | null;
  customer_id: string | null;
  product_id: string | null;
  kind: string;
  status: string;
  paid: boolean;
  amount_cents: number | string;
  currency: string | null;
  billing_reason: string | null;
  subscription_id: string | null;
  metadata: unknown;
  referral_recorded_at: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
};

type SubscriptionRow = {
  id: string;
  billing_account_id: string | null;
  customer_id: string | null;
  product_id: string | null;
  status: string;
  amount_cents: number | string;
  currency: string | null;
  recurring_interval: string | null;
  recurring_interval_count: number | null;
  current_period_start: string | null;
  current_period_end: string | null;
  trial_start: string | null;
  trial_end: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  ends_at: string | null;
  ended_at: string | null;
  metadata: unknown;
  created_at: string;
  updated_at: string;
};

type WebhookEventRow = {
  webhook_id: string;
  event_type: string;
  status: "processing" | "processed" | "failed";
  attempts: number;
  last_error: string | null;
  received_at: string;
  updated_at: string;
  processed_at: string | null;
};

const ACCOUNT_COLUMNS =
  "id, email, name, tenant_id, panel_slug, referral_code, initial_order_id, initial_paid_at, initial_amount_cents, initial_currency, subscription_id, subscription_status, subscription_ended_at, trial_ends_at, current_period_end, cancel_at_period_end, access_status, created_at, updated_at";
const CHECKOUT_COLUMNS =
  "id, billing_account_id, stage, status, product_id, url, expires_at, created_at, updated_at";
const ORDER_COLUMNS =
  "id, billing_account_id, checkout_id, customer_id, product_id, kind, status, paid, amount_cents, currency, billing_reason, subscription_id, metadata, referral_recorded_at, paid_at, created_at, updated_at";
const SUBSCRIPTION_COLUMNS =
  "id, billing_account_id, customer_id, product_id, status, amount_cents, currency, recurring_interval, recurring_interval_count, current_period_start, current_period_end, trial_start, trial_end, cancel_at_period_end, canceled_at, ends_at, ended_at, metadata, created_at, updated_at";
const WEBHOOK_COLUMNS =
  "webhook_id, event_type, status, attempts, last_error, received_at, updated_at, processed_at";

const STALE_PROCESSING_MS = 10 * 60 * 1000;

function mapMetadata(value: unknown): Record<string, string | number | boolean> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Record<string, string | number | boolean>;
}

function mapAccount(row: AccountRow): PolarBillingAccount {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    tenantId: row.tenant_id,
    panelSlug: row.panel_slug,
    referralCode: row.referral_code,
    initialOrderId: row.initial_order_id,
    initialPaidAt: row.initial_paid_at,
    initialAmountCents:
      row.initial_amount_cents === null ? null : Number(row.initial_amount_cents),
    initialCurrency: row.initial_currency,
    subscriptionId: row.subscription_id,
    subscriptionStatus:
      (row.subscription_status as PolarSubscriptionStatus | null) ?? null,
    subscriptionEndedAt: row.subscription_ended_at,
    trialEndsAt: row.trial_ends_at,
    currentPeriodEnd: row.current_period_end,
    cancelAtPeriodEnd: row.cancel_at_period_end,
    accessStatus: row.access_status as BillingAccessStatus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCheckout(row: CheckoutRow): PolarCheckoutRecord {
  return {
    id: row.id,
    billingAccountId: row.billing_account_id,
    stage: row.stage,
    status: row.status,
    productId: row.product_id,
    url: row.url,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapOrder(row: OrderRow): PolarOrderRecord {
  return {
    id: row.id,
    billingAccountId: row.billing_account_id,
    checkoutId: row.checkout_id,
    customerId: row.customer_id,
    productId: row.product_id,
    kind: row.kind as PolarOrderRecord["kind"],
    status: row.status,
    paid: row.paid,
    amountCents: Number(row.amount_cents),
    currency: row.currency,
    billingReason: row.billing_reason,
    subscriptionId: row.subscription_id,
    metadata: mapMetadata(row.metadata),
    referralRecordedAt: row.referral_recorded_at,
    paidAt: row.paid_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSubscription(row: SubscriptionRow): PolarSubscriptionRecord {
  return {
    id: row.id,
    billingAccountId: row.billing_account_id,
    customerId: row.customer_id,
    productId: row.product_id,
    status: row.status as PolarSubscriptionStatus,
    amountCents: Number(row.amount_cents),
    currency: row.currency,
    recurringInterval: row.recurring_interval,
    recurringIntervalCount: row.recurring_interval_count,
    currentPeriodStart: row.current_period_start,
    currentPeriodEnd: row.current_period_end,
    trialStart: row.trial_start,
    trialEnd: row.trial_end,
    cancelAtPeriodEnd: row.cancel_at_period_end,
    canceledAt: row.canceled_at,
    endsAt: row.ends_at,
    endedAt: row.ended_at,
    metadata: mapMetadata(row.metadata),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SupabasePolarBillingRepository implements PolarBillingRepository {
  async findAccountByEmail(
    email: string,
  ): Promise<PolarBillingAccount | null> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_billing_accounts")
      .select(ACCOUNT_COLUMNS)
      .eq("email", email.trim().toLowerCase())
      .maybeSingle();
    const row = readPostgrestResult(result, {
      operation: "polarBilling.findAccountByEmail",
    }) as AccountRow | null;
    return row ? mapAccount(row) : null;
  }

  async findAccountById(id: string): Promise<PolarBillingAccount | null> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_billing_accounts")
      .select(ACCOUNT_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    const row = readPostgrestResult(result, {
      operation: "polarBilling.findAccountById",
      tenantId: undefined,
    }) as AccountRow | null;
    return row ? mapAccount(row) : null;
  }

  async ensureAccount(
    input: EnsureBillingAccountInput,
  ): Promise<PolarBillingAccount> {
    const email = input.email.trim().toLowerCase();
    const existing = await this.findAccountByEmail(email);

    if (!existing) {
      const supabase = createSupabaseAdminClient();
      const result = await supabase
        .from("polar_billing_accounts")
        .insert({
          email,
          name: input.name?.trim() || null,
          tenant_id: input.tenantId ?? null,
          panel_slug: input.panelSlug ?? null,
          referral_code: input.referralCode ?? null,
        })
        .select(ACCOUNT_COLUMNS)
        .maybeSingle();

      if (result.error?.code === "23505") {
        return this.ensureAccount(input);
      }

      const row = readPostgrestResult(result, {
        operation: "polarBilling.ensureAccount.insert",
      }) as AccountRow | null;
      if (!row) {
        throw new Error("No se pudo crear la cuenta de facturación.");
      }
      return mapAccount(row);
    }

    const patch: Record<string, string> = {};
    if (!existing.name && input.name?.trim()) patch.name = input.name.trim();
    if (!existing.tenantId && input.tenantId) patch.tenant_id = input.tenantId;
    if (!existing.panelSlug && input.panelSlug) {
      patch.panel_slug = input.panelSlug;
    }
    if (!existing.referralCode && input.referralCode) {
      patch.referral_code = input.referralCode;
    }
    if (Object.keys(patch).length === 0) return existing;

    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_billing_accounts")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", existing.id)
      .select(ACCOUNT_COLUMNS)
      .maybeSingle();
    const row = readPostgrestResult(result, {
      operation: "polarBilling.ensureAccount.update",
    }) as AccountRow | null;
    return row ? mapAccount(row) : existing;
  }

  async saveAccount(account: PolarBillingAccount): Promise<void> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase.from("polar_billing_accounts").upsert({
      id: account.id,
      email: account.email,
      name: account.name,
      tenant_id: account.tenantId,
      panel_slug: account.panelSlug,
      referral_code: account.referralCode,
      initial_order_id: account.initialOrderId,
      initial_paid_at: account.initialPaidAt,
      initial_amount_cents: account.initialAmountCents,
      initial_currency: account.initialCurrency,
      subscription_id: account.subscriptionId,
      subscription_status: account.subscriptionStatus,
      subscription_ended_at: account.subscriptionEndedAt,
      trial_ends_at: account.trialEndsAt,
      current_period_end: account.currentPeriodEnd,
      cancel_at_period_end: account.cancelAtPeriodEnd,
      access_status: account.accessStatus,
      created_at: account.createdAt,
      updated_at: account.updatedAt,
    });
    if (result.error) {
      failPostgrestQuery(result.error, {
        operation: "polarBilling.saveAccount",
      });
    }
  }

  async saveCheckout(checkout: PolarCheckoutRecord): Promise<void> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase.from("polar_checkouts").upsert({
      id: checkout.id,
      billing_account_id: checkout.billingAccountId,
      stage: checkout.stage,
      status: checkout.status,
      product_id: checkout.productId,
      url: checkout.url,
      expires_at: checkout.expiresAt,
      created_at: checkout.createdAt,
      updated_at: checkout.updatedAt,
    });
    if (result.error) {
      failPostgrestQuery(result.error, {
        operation: "polarBilling.saveCheckout",
      });
    }
  }

  async findCheckoutById(id: string): Promise<PolarCheckoutRecord | null> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_checkouts")
      .select(CHECKOUT_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    const row = readPostgrestResult(result, {
      operation: "polarBilling.findCheckoutById",
    }) as CheckoutRow | null;
    return row ? mapCheckout(row) : null;
  }

  async findLatestCheckoutByAccountId(
    accountId: string,
  ): Promise<PolarCheckoutRecord | null> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_checkouts")
      .select(CHECKOUT_COLUMNS)
      .eq("billing_account_id", accountId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    const row = readPostgrestResult(result, {
      operation: "polarBilling.findLatestCheckout",
    }) as CheckoutRow | null;
    return row ? mapCheckout(row) : null;
  }

  async findOrderById(id: string): Promise<PolarOrderRecord | null> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_orders")
      .select(ORDER_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    const row = readPostgrestResult(result, {
      operation: "polarBilling.findOrderById",
    }) as OrderRow | null;
    return row ? mapOrder(row) : null;
  }

  async saveOrder(order: PolarOrderRecord): Promise<void> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase.from("polar_orders").upsert({
      id: order.id,
      billing_account_id: order.billingAccountId,
      checkout_id: order.checkoutId,
      customer_id: order.customerId,
      product_id: order.productId,
      kind: order.kind,
      status: order.status,
      paid: order.paid,
      amount_cents: order.amountCents,
      currency: order.currency,
      billing_reason: order.billingReason,
      subscription_id: order.subscriptionId,
      metadata: order.metadata,
      referral_recorded_at: order.referralRecordedAt,
      paid_at: order.paidAt,
      created_at: order.createdAt,
      updated_at: order.updatedAt,
    });
    if (result.error) {
      failPostgrestQuery(result.error, {
        operation: "polarBilling.saveOrder",
      });
    }
  }

  async markOrderReferralRecorded(
    orderId: string,
    at: string,
  ): Promise<void> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_orders")
      .update({ referral_recorded_at: at, updated_at: at })
      .eq("id", orderId);
    if (result.error) {
      failPostgrestQuery(result.error, {
        operation: "polarBilling.markOrderReferralRecorded",
      });
    }
  }

  async findSubscriptionById(
    id: string,
  ): Promise<PolarSubscriptionRecord | null> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_subscriptions")
      .select(SUBSCRIPTION_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    const row = readPostgrestResult(result, {
      operation: "polarBilling.findSubscriptionById",
    }) as SubscriptionRow | null;
    return row ? mapSubscription(row) : null;
  }

  async saveSubscription(
    subscription: PolarSubscriptionRecord,
  ): Promise<void> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase.from("polar_subscriptions").upsert({
      id: subscription.id,
      billing_account_id: subscription.billingAccountId,
      customer_id: subscription.customerId,
      product_id: subscription.productId,
      status: subscription.status,
      amount_cents: subscription.amountCents,
      currency: subscription.currency,
      recurring_interval: subscription.recurringInterval,
      recurring_interval_count: subscription.recurringIntervalCount,
      current_period_start: subscription.currentPeriodStart,
      current_period_end: subscription.currentPeriodEnd,
      trial_start: subscription.trialStart,
      trial_end: subscription.trialEnd,
      cancel_at_period_end: subscription.cancelAtPeriodEnd,
      canceled_at: subscription.canceledAt,
      ends_at: subscription.endsAt,
      ended_at: subscription.endedAt,
      metadata: subscription.metadata,
      created_at: subscription.createdAt,
      updated_at: subscription.updatedAt,
    });
    if (result.error) {
      failPostgrestQuery(result.error, {
        operation: "polarBilling.saveSubscription",
      });
    }
  }

  async applyInitialPayment(
    input: ApplyInitialPaymentInput,
  ): Promise<boolean> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_billing_accounts")
      .update({
        initial_order_id: input.orderId,
        initial_paid_at: input.paidAt,
        initial_amount_cents: input.amountCents,
        initial_currency: input.currency,
        access_status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.accountId)
      .is("initial_order_id", null)
      .select("id")
      .maybeSingle();
    const row = readPostgrestResult(result, {
      operation: "polarBilling.applyInitialPayment",
    }) as { id: string } | null;
    return Boolean(row);
  }

  async applySubscriptionState(
    input: ApplySubscriptionStateInput,
  ): Promise<boolean> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_billing_accounts")
      .update({
        subscription_id: input.subscription.id,
        subscription_status: input.subscription.status,
        subscription_ended_at: input.subscriptionEndedAt,
        trial_ends_at: input.subscription.trialEnd,
        current_period_end: input.subscription.currentPeriodEnd,
        cancel_at_period_end: input.subscription.cancelAtPeriodEnd,
        access_status: input.accessStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.accountId)
      .or(
        `subscription_id.is.null,subscription_id.eq.${input.subscription.id},subscription_status.in.(canceled,incomplete_expired,unpaid,past_due,paused)`,
      )
      .select("id")
      .maybeSingle();
    const row = readPostgrestResult(result, {
      operation: "polarBilling.applySubscriptionState",
    }) as { id: string } | null;
    return Boolean(row);
  }

  async setAccountAccess(input: {
    accountId: string;
    accessStatus: BillingAccessStatus;
    subscriptionEndedAt?: string | null;
  }): Promise<void> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_billing_accounts")
      .update({
        access_status: input.accessStatus,
        ...(input.subscriptionEndedAt !== undefined
          ? { subscription_ended_at: input.subscriptionEndedAt }
          : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.accountId);
    if (result.error) {
      failPostgrestQuery(result.error, {
        operation: "polarBilling.setAccountAccess",
      });
    }
  }

  async claimWebhookEvent(input: {
    webhookId: string;
    eventType: string;
  }): Promise<boolean> {
    const supabase = createSupabaseAdminClient();
    const now = new Date();
    const nowIso = now.toISOString();

    const readResult = await supabase
      .from("polar_webhook_events")
      .select(WEBHOOK_COLUMNS)
      .eq("webhook_id", input.webhookId)
      .maybeSingle();
    const existing = readPostgrestResult(readResult, {
      operation: "polarBilling.claimWebhookEvent.read",
    }) as WebhookEventRow | null;

    if (!existing) {
      const insertResult = await supabase
        .from("polar_webhook_events")
        .insert({
          webhook_id: input.webhookId,
          event_type: input.eventType,
          status: "processing",
          attempts: 1,
          received_at: nowIso,
          updated_at: nowIso,
        })
        .select("webhook_id")
        .maybeSingle();
      if (insertResult.error?.code === "23505") return false;
      const row = readPostgrestResult(insertResult, {
        operation: "polarBilling.claimWebhookEvent.insert",
      }) as { webhook_id: string } | null;
      return Boolean(row);
    }

    if (existing.status === "processed") return false;
    if (existing.status === "processing") {
      const age = now.getTime() - Date.parse(existing.updated_at);
      if (Number.isFinite(age) && age < STALE_PROCESSING_MS) return false;
    }

    const claimResult = await supabase
      .from("polar_webhook_events")
      .update({
        status: "processing",
        attempts: existing.attempts + 1,
        last_error: null,
        updated_at: nowIso,
      })
      .eq("webhook_id", input.webhookId)
      .eq("status", existing.status)
      .eq("updated_at", existing.updated_at)
      .select("webhook_id")
      .maybeSingle();
    const row = readPostgrestResult(claimResult, {
      operation: "polarBilling.claimWebhookEvent.update",
    }) as { webhook_id: string } | null;
    return Boolean(row);
  }

  async completeWebhookEvent(webhookId: string): Promise<void> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_webhook_events")
      .update({
        status: "processed",
        processed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("webhook_id", webhookId);
    if (result.error) {
      failPostgrestQuery(result.error, {
        operation: "polarBilling.completeWebhookEvent",
      });
    }
  }

  async failWebhookEvent(
    webhookId: string,
    reason: string,
  ): Promise<void> {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("polar_webhook_events")
      .update({
        status: "failed",
        last_error: reason,
        updated_at: new Date().toISOString(),
      })
      .eq("webhook_id", webhookId);
    if (result.error) {
      failPostgrestQuery(result.error, {
        operation: "polarBilling.failWebhookEvent",
      });
    }
  }
}
