import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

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
} from "@/domain/polar";

type WebhookEventRecord = {
  webhookId: string;
  eventType: string;
  status: "processing" | "processed" | "failed";
  attempts: number;
  lastError: string | null;
  receivedAt: string;
  updatedAt: string;
  processedAt: string | null;
};

type Snapshot = {
  accounts: PolarBillingAccount[];
  checkouts: PolarCheckoutRecord[];
  orders: PolarOrderRecord[];
  subscriptions: PolarSubscriptionRecord[];
  webhookEvents: WebhookEventRecord[];
};

const TERMINAL_SUBSCRIPTION_STATUSES = new Set([
  "canceled",
  "incomplete_expired",
  "unpaid",
]);

const STALE_PROCESSING_MS = 10 * 60 * 1000;

export class InMemoryPolarBillingRepository implements PolarBillingRepository {
  private readonly accounts = new Map<string, PolarBillingAccount>();
  private readonly checkouts = new Map<string, PolarCheckoutRecord>();
  private readonly orders = new Map<string, PolarOrderRecord>();
  private readonly subscriptions = new Map<string, PolarSubscriptionRecord>();
  private readonly webhookEvents = new Map<string, WebhookEventRecord>();
  private readonly filePath?: string;

  constructor(filePath?: string) {
    this.filePath = filePath;
    this.hydrate();
  }

  private hydrate() {
    if (!this.filePath || !existsSync(this.filePath)) return;
    try {
      const parsed = JSON.parse(readFileSync(this.filePath, "utf8")) as Snapshot;
      for (const account of parsed.accounts ?? []) {
        this.accounts.set(account.id, account);
      }
      for (const checkout of parsed.checkouts ?? []) {
        this.checkouts.set(checkout.id, checkout);
      }
      for (const order of parsed.orders ?? []) {
        this.orders.set(order.id, order);
      }
      for (const subscription of parsed.subscriptions ?? []) {
        this.subscriptions.set(subscription.id, subscription);
      }
      for (const event of parsed.webhookEvents ?? []) {
        this.webhookEvents.set(event.webhookId, event);
      }
    } catch {
      // Archivo corrupto: se ignora y se arranca limpio.
    }
  }

  private persist() {
    if (!this.filePath) return;
    try {
      mkdirSync(dirname(this.filePath), { recursive: true });
      const snapshot: Snapshot = {
        accounts: [...this.accounts.values()],
        checkouts: [...this.checkouts.values()],
        orders: [...this.orders.values()],
        subscriptions: [...this.subscriptions.values()],
        webhookEvents: [...this.webhookEvents.values()],
      };
      writeFileSync(this.filePath, JSON.stringify(snapshot), "utf8");
    } catch {
      // Entornos de solo lectura: la app sigue con estado en memoria.
    }
  }

  async findAccountByEmail(email: string): Promise<PolarBillingAccount | null> {
    const normalized = email.trim().toLowerCase();
    for (const account of this.accounts.values()) {
      if (account.email === normalized) return account;
    }
    return null;
  }

  async findAccountById(id: string): Promise<PolarBillingAccount | null> {
    return this.accounts.get(id) ?? null;
  }

  async ensureAccount(
    input: EnsureBillingAccountInput,
  ): Promise<PolarBillingAccount> {
    const email = input.email.trim().toLowerCase();
    const existing = await this.findAccountByEmail(email);
    const now = new Date().toISOString();

    if (!existing) {
      const account: PolarBillingAccount = {
        id: crypto.randomUUID(),
        email,
        name: input.name?.trim() || null,
        tenantId: input.tenantId ?? null,
        panelSlug: input.panelSlug ?? null,
        referralCode: input.referralCode ?? null,
        initialOrderId: null,
        initialPaidAt: null,
        initialAmountCents: null,
        initialCurrency: null,
        subscriptionId: null,
        subscriptionStatus: null,
        subscriptionEndedAt: null,
        trialEndsAt: null,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        accessStatus: "pending",
        createdAt: now,
        updatedAt: now,
      };
      this.accounts.set(account.id, account);
      this.persist();
      return account;
    }

    const merged: PolarBillingAccount = {
      ...existing,
      name: existing.name ?? (input.name?.trim() || null),
      tenantId: existing.tenantId ?? input.tenantId ?? null,
      panelSlug: existing.panelSlug ?? input.panelSlug ?? null,
      referralCode: existing.referralCode ?? input.referralCode ?? null,
    };
    if (JSON.stringify(merged) !== JSON.stringify(existing)) {
      merged.updatedAt = now;
      this.accounts.set(merged.id, merged);
      this.persist();
    }
    return merged;
  }

  async saveAccount(account: PolarBillingAccount): Promise<void> {
    this.accounts.set(account.id, account);
    this.persist();
  }

  async saveCheckout(checkout: PolarCheckoutRecord): Promise<void> {
    this.checkouts.set(checkout.id, checkout);
    this.persist();
  }

  async findCheckoutById(id: string): Promise<PolarCheckoutRecord | null> {
    return this.checkouts.get(id) ?? null;
  }

  async findLatestCheckoutByAccountId(
    accountId: string,
  ): Promise<PolarCheckoutRecord | null> {
    let latest: PolarCheckoutRecord | null = null;
    for (const checkout of this.checkouts.values()) {
      if (checkout.billingAccountId !== accountId) continue;
      if (!latest || checkout.createdAt > latest.createdAt) latest = checkout;
    }
    return latest;
  }

  async findOrderById(id: string): Promise<PolarOrderRecord | null> {
    return this.orders.get(id) ?? null;
  }

  async saveOrder(order: PolarOrderRecord): Promise<void> {
    this.orders.set(order.id, order);
    this.persist();
  }

  async markOrderReferralRecorded(orderId: string, at: string): Promise<void> {
    const order = this.orders.get(orderId);
    if (!order) return;
    this.orders.set(orderId, {
      ...order,
      referralRecordedAt: at,
      updatedAt: at,
    });
    this.persist();
  }

  async findSubscriptionById(
    id: string,
  ): Promise<PolarSubscriptionRecord | null> {
    return this.subscriptions.get(id) ?? null;
  }

  async saveSubscription(
    subscription: PolarSubscriptionRecord,
  ): Promise<void> {
    this.subscriptions.set(subscription.id, subscription);
    this.persist();
  }

  async applyInitialPayment(
    input: ApplyInitialPaymentInput,
  ): Promise<boolean> {
    const account = this.accounts.get(input.accountId);
    if (!account || account.initialOrderId) return false;

    this.accounts.set(account.id, {
      ...account,
      initialOrderId: input.orderId,
      initialPaidAt: input.paidAt,
      initialAmountCents: input.amountCents,
      initialCurrency: input.currency,
      accessStatus: "active",
      updatedAt: new Date().toISOString(),
    });
    this.persist();
    return true;
  }

  async applySubscriptionState(
    input: ApplySubscriptionStateInput,
  ): Promise<boolean> {
    const account = this.accounts.get(input.accountId);
    if (!account) return false;

    const current = account.subscriptionId;
    const replaces =
      !current ||
      current === input.subscription.id ||
      (account.subscriptionStatus
        ? TERMINAL_SUBSCRIPTION_STATUSES.has(account.subscriptionStatus)
        : true);
    if (!replaces) return false;

    this.accounts.set(account.id, {
      ...account,
      subscriptionId: input.subscription.id,
      subscriptionStatus: input.subscription.status,
      subscriptionEndedAt: input.subscriptionEndedAt,
      trialEndsAt: input.subscription.trialEnd,
      currentPeriodEnd: input.subscription.currentPeriodEnd,
      cancelAtPeriodEnd: input.subscription.cancelAtPeriodEnd,
      accessStatus: input.accessStatus,
      updatedAt: new Date().toISOString(),
    });
    this.persist();
    return true;
  }

  async setAccountAccess(input: {
    accountId: string;
    accessStatus: BillingAccessStatus;
    subscriptionEndedAt?: string | null;
  }): Promise<void> {
    const account = this.accounts.get(input.accountId);
    if (!account) return;
    this.accounts.set(account.id, {
      ...account,
      accessStatus: input.accessStatus,
      ...(input.subscriptionEndedAt !== undefined
        ? { subscriptionEndedAt: input.subscriptionEndedAt }
        : {}),
      updatedAt: new Date().toISOString(),
    });
    this.persist();
  }

  async claimWebhookEvent(input: {
    webhookId: string;
    eventType: string;
  }): Promise<boolean> {
    const now = new Date();
    const nowIso = now.toISOString();
    const existing = this.webhookEvents.get(input.webhookId);

    if (!existing) {
      this.webhookEvents.set(input.webhookId, {
        webhookId: input.webhookId,
        eventType: input.eventType,
        status: "processing",
        attempts: 1,
        lastError: null,
        receivedAt: nowIso,
        updatedAt: nowIso,
        processedAt: null,
      });
      this.persist();
      return true;
    }

    if (existing.status === "processed") return false;
    if (existing.status === "processing") {
      const age = now.getTime() - Date.parse(existing.updatedAt);
      if (Number.isFinite(age) && age < STALE_PROCESSING_MS) return false;
    }

    this.webhookEvents.set(input.webhookId, {
      ...existing,
      status: "processing",
      attempts: existing.attempts + 1,
      lastError: null,
      updatedAt: nowIso,
    });
    this.persist();
    return true;
  }

  async completeWebhookEvent(webhookId: string): Promise<void> {
    const existing = this.webhookEvents.get(webhookId);
    if (!existing) return;
    const now = new Date().toISOString();
    this.webhookEvents.set(webhookId, {
      ...existing,
      status: "processed",
      processedAt: now,
      updatedAt: now,
    });
    this.persist();
  }

  async failWebhookEvent(webhookId: string, reason: string): Promise<void> {
    const existing = this.webhookEvents.get(webhookId);
    if (!existing) return;
    this.webhookEvents.set(webhookId, {
      ...existing,
      status: "failed",
      lastError: reason,
      updatedAt: new Date().toISOString(),
    });
    this.persist();
  }
}
