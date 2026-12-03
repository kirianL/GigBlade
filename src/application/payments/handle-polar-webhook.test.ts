import { describe, expect, it } from "vitest";

import { handlePolarWebhook } from "@/application/payments/handle-polar-webhook";
import type {
  PolarOrderSnapshot,
  PolarSubscriptionSnapshot,
  PolarWebhookEvent,
} from "@/domain/polar";
import type { Tenant } from "@/domain/tenant";
import { InMemoryPolarBillingRepository } from "@/infrastructure/memory/in-memory-polar-billing-repository";
import { InMemoryReferralRepository } from "@/infrastructure/memory/in-memory-referral-repository";
import { InMemoryTenantRepository } from "@/infrastructure/memory/in-memory-tenant-repository";

const tenant: Tenant = {
  id: "11111111-1111-4111-8111-111111111111",
  slug: "nox",
  plan: "all_inclusive",
  templateId: "after",
  themeConfig: {},
  status: "active",
};

const PRODUCTS = {
  initialProductId: "prod_initial",
  monthlyProductId: "prod_monthly",
};

function order(
  overrides: Partial<PolarOrderSnapshot> = {},
): PolarOrderSnapshot {
  return {
    id: "order_initial_1",
    status: "paid",
    paid: true,
    totalAmountCents: 12000,
    currency: "usd",
    productId: PRODUCTS.initialProductId,
    customerId: "cus_1",
    customerEmail: "dj@example.com",
    customerExternalId: null,
    subscriptionId: null,
    checkoutId: "checkout_1",
    billingReason: "purchase",
    metadata: {},
    paidAt: "2026-12-01T10:00:00.000Z",
    createdAt: "2026-12-01T09:59:00.000Z",
    ...overrides,
  };
}

function subscription(
  overrides: Partial<PolarSubscriptionSnapshot> = {},
): PolarSubscriptionSnapshot {
  return {
    id: "sub_1",
    status: "trialing",
    amountCents: 3000,
    currency: "usd",
    recurringInterval: "month",
    recurringIntervalCount: 1,
    currentPeriodStart: "2026-12-01T10:00:00.000Z",
    currentPeriodEnd: "2026-12-31T10:00:00.000Z",
    trialStart: "2026-12-01T10:00:00.000Z",
    trialEnd: "2026-12-31T10:00:00.000Z",
    cancelAtPeriodEnd: false,
    canceledAt: null,
    endsAt: null,
    endedAt: null,
    customerId: "cus_1",
    customerEmail: "dj@example.com",
    customerExternalId: null,
    productId: PRODUCTS.monthlyProductId,
    checkoutId: "checkout_2",
    metadata: {},
    createdAt: "2026-12-01T10:00:00.000Z",
    ...overrides,
  };
}

async function setup(options: { now?: Date; withReferrals?: boolean } = {}) {
  const billing = new InMemoryPolarBillingRepository();
  const tenants = new InMemoryTenantRepository([tenant]);
  const referrals = options.withReferrals
    ? new InMemoryReferralRepository({ seed: true })
    : undefined;
  const now = options.now ?? new Date("2026-12-02T10:00:00.000Z");
  const deps = {
    billing,
    tenants,
    ...(referrals ? { referrals } : {}),
    products: PRODUCTS,
    now: () => now,
  };
  const account = await billing.ensureAccount({
    email: "dj@example.com",
    tenantId: tenant.id,
    panelSlug: tenant.slug,
  });
  return { billing, tenants, referrals, deps, account };
}

function event(input: PolarWebhookEvent): PolarWebhookEvent {
  return input;
}

describe("handlePolarWebhook", () => {
  it("activa la cuenta y el sitio solo con una orden inicial pagada", async () => {
    const { billing, tenants, deps, account } = await setup();

    const result = await handlePolarWebhook(deps, {
      webhookId: "wh_1",
      event: event({
        type: "order.paid",
        order: order({ customerExternalId: account.id }),
      }),
    });

    expect(result).toEqual({ processed: true, duplicate: false });
    const updated = await billing.findAccountById(account.id);
    expect(updated?.initialOrderId).toBe("order_initial_1");
    expect(updated?.accessStatus).toBe("active");
    expect((await tenants.findById(tenant.id))?.status).toBe("active");
  });

  it("no vuelve a procesar el mismo webhook-id", async () => {
    const { billing, deps, account } = await setup();
    const payload = {
      webhookId: "wh_dup",
      event: event({
        type: "order.paid" as const,
        order: order({ customerExternalId: account.id }),
      }),
    };

    expect((await handlePolarWebhook(deps, payload)).processed).toBe(true);
    expect(await handlePolarWebhook(deps, payload)).toEqual({
      processed: false,
      duplicate: true,
    });

    const updated = await billing.findAccountById(account.id);
    expect(updated?.initialOrderId).toBe("order_initial_1");
  });

  it("una segunda orden inicial distinta no reactiva ni pisa la primera", async () => {
    const { billing, deps, account } = await setup();

    await handlePolarWebhook(deps, {
      webhookId: "wh_a",
      event: event({
        type: "order.paid",
        order: order({ customerExternalId: account.id }),
      }),
    });
    await handlePolarWebhook(deps, {
      webhookId: "wh_b",
      event: event({
        type: "order.paid",
        order: order({
          id: "order_initial_2",
          customerExternalId: account.id,
          paidAt: "2026-12-02T10:00:00.000Z",
        }),
      }),
    });

    const updated = await billing.findAccountById(account.id);
    expect(updated?.initialOrderId).toBe("order_initial_1");
    expect((await billing.findOrderById("order_initial_2"))?.paid).toBe(true);
  });

  it("registra la comisión de referido una sola vez por orden", async () => {
    const { referrals, deps, account } = await setup({ withReferrals: true });
    await handlePolarWebhook(deps, {
      webhookId: "wh_ref_1",
      event: event({
        type: "order.paid",
        order: order({
          customerExternalId: account.id,
          metadata: { gb_referral: "MAXX" },
        }),
      }),
    });
    const afterFirst = await referrals!.listConversions("aff_maxx_01");
    expect(afterFirst).toHaveLength(3);

    // Un evento distinto de la misma orden reintenta pero no duplica.
    await handlePolarWebhook(deps, {
      webhookId: "wh_ref_2",
      event: event({
        type: "order.paid",
        order: order({
          customerExternalId: account.id,
          metadata: { gb_referral: "MAXX" },
        }),
      }),
    });
    expect(await referrals!.listConversions("aff_maxx_01")).toHaveLength(3);
  });

  it("un pago mensual fallido deja el sitio activo pero la cuenta en past_due", async () => {
    const { billing, tenants, deps, account } = await setup();
    await handlePolarWebhook(deps, {
      webhookId: "wh_init",
      event: event({
        type: "order.paid",
        order: order({ customerExternalId: account.id }),
      }),
    });

    await handlePolarWebhook(deps, {
      webhookId: "wh_past_due",
      event: event({
        type: "subscription.changed",
        eventType: "subscription.past_due",
        subscription: subscription({
          status: "past_due",
          customerExternalId: account.id,
        }),
      }),
    });

    const updated = await billing.findAccountById(account.id);
    expect(updated?.subscriptionStatus).toBe("past_due");
    expect(updated?.accessStatus).toBe("past_due");
    expect((await tenants.findById(tenant.id))?.status).toBe("active");
  });

  it("una cancelación conserva acceso hasta el fin del período y luego suspende", async () => {
    const { billing, tenants, deps, account } = await setup({
      now: new Date("2026-12-15T10:00:00.000Z"),
    });
    await handlePolarWebhook(deps, {
      webhookId: "wh_init",
      event: event({
        type: "order.paid",
        order: order({ customerExternalId: account.id }),
      }),
    });
    await handlePolarWebhook(deps, {
      webhookId: "wh_cancel",
      event: event({
        type: "subscription.changed",
        eventType: "subscription.canceled",
        subscription: subscription({
          status: "canceled",
          cancelAtPeriodEnd: true,
          customerExternalId: account.id,
        }),
      }),
    });

    expect((await billing.findAccountById(account.id))?.accessStatus).toBe(
      "active",
    );
    expect((await tenants.findById(tenant.id))?.status).toBe("active");

    deps.now = () => new Date("2027-01-05T10:00:00.000Z");
    await handlePolarWebhook(deps, {
      webhookId: "wh_cancel_2",
      event: event({
        type: "subscription.changed",
        eventType: "subscription.canceled",
        subscription: subscription({
          status: "canceled",
          cancelAtPeriodEnd: true,
          customerExternalId: account.id,
        }),
      }),
    });

    expect((await billing.findAccountById(account.id))?.accessStatus).toBe(
      "canceled",
    );
    expect((await tenants.findById(tenant.id))?.status).toBe("suspended");
  });

  it("un evento viejo no pisa la suscripción nueva", async () => {
    const { billing, deps, account } = await setup();
    await handlePolarWebhook(deps, {
      webhookId: "wh_new",
      event: event({
        type: "subscription.changed",
        eventType: "subscription.active",
        subscription: subscription({
          id: "sub_new",
          status: "active",
          customerExternalId: account.id,
        }),
      }),
    });
    await handlePolarWebhook(deps, {
      webhookId: "wh_old",
      event: event({
        type: "subscription.changed",
        eventType: "subscription.canceled",
        subscription: subscription({
          id: "sub_old",
          status: "canceled",
          customerExternalId: account.id,
        }),
      }),
    });

    const updated = await billing.findAccountById(account.id);
    expect(updated?.subscriptionId).toBe("sub_new");
    expect(updated?.subscriptionStatus).toBe("active");
    expect(updated?.accessStatus).toBe("active");
  });

  it("un reembolso de la activación revoca el acceso si no hay suscripción", async () => {
    const { tenants, deps, account } = await setup();
    await handlePolarWebhook(deps, {
      webhookId: "wh_init",
      event: event({
        type: "order.paid",
        order: order({ customerExternalId: account.id }),
      }),
    });
    await handlePolarWebhook(deps, {
      webhookId: "wh_refund",
      event: event({
        type: "order.refunded",
        order: order({
          status: "refunded",
          paid: false,
          customerExternalId: account.id,
        }),
      }),
    });

    expect((await tenants.findById(tenant.id))?.status).toBe("suspended");
  });

  it("un reembolso de la activación no corta una suscripción vigente", async () => {
    const { billing, deps, account } = await setup();
    await handlePolarWebhook(deps, {
      webhookId: "wh_init",
      event: event({
        type: "order.paid",
        order: order({ customerExternalId: account.id }),
      }),
    });
    await handlePolarWebhook(deps, {
      webhookId: "wh_sub",
      event: event({
        type: "subscription.changed",
        eventType: "subscription.active",
        subscription: subscription({
          status: "active",
          customerExternalId: account.id,
        }),
      }),
    });
    await handlePolarWebhook(deps, {
      webhookId: "wh_refund_active_sub",
      event: event({
        type: "order.refunded",
        order: order({
          status: "refunded",
          paid: false,
          customerExternalId: account.id,
        }),
      }),
    });

    const updated = await billing.findAccountById(account.id);
    expect(updated?.accessStatus).toBe("active");
  });

  it("un evento desconocido se marca procesado sin tocar nada", async () => {
    const { deps } = await setup();
    const result = await handlePolarWebhook(deps, {
      webhookId: "wh_unknown",
      event: event({ type: "ignored", eventType: "customer.created" }),
    });
    expect(result).toEqual({ processed: true, duplicate: false });
  });

  it("si el procesamiento falla, el reintento de Polar puede volver a tomarlo", async () => {
    const { billing, deps, account } = await setup();
    const brokenBilling = Object.create(
      billing,
    ) as InMemoryPolarBillingRepository;
    brokenBilling.applyInitialPayment = async () => {
      throw new Error("base de datos caída");
    };
    const brokenDeps = { ...deps, billing: brokenBilling };

    await expect(
      handlePolarWebhook(brokenDeps as typeof deps, {
        webhookId: "wh_retry",
        event: event({
          type: "order.paid",
          order: order({ customerExternalId: account.id }),
        }),
      }),
    ).rejects.toThrow("base de datos caída");

    const retried = await handlePolarWebhook(deps, {
      webhookId: "wh_retry",
      event: event({
        type: "order.paid",
        order: order({ customerExternalId: account.id }),
      }),
    });
    expect(retried.processed).toBe(true);
  });

  it("actualiza el checkout guardado cuando Polar notifica su estado", async () => {
    const { billing, deps, account } = await setup();
    await billing.saveCheckout({
      id: "checkout_1",
      billingAccountId: account.id,
      stage: "initial",
      status: "open",
      productId: PRODUCTS.initialProductId,
      url: "https://checkout.polar.sh/1",
      expiresAt: null,
      createdAt: "2026-12-01T09:00:00.000Z",
      updatedAt: "2026-12-01T09:00:00.000Z",
    });

    await handlePolarWebhook(deps, {
      webhookId: "wh_checkout",
      event: event({
        type: "checkout.changed",
        eventType: "checkout.updated",
        checkout: {
          id: "checkout_1",
          status: "succeeded",
          productId: PRODUCTS.initialProductId,
          customerEmail: "dj@example.com",
          customerExternalId: account.id,
          subscriptionId: null,
          metadata: {},
        },
      }),
    });

    expect((await billing.findCheckoutById("checkout_1"))?.status).toBe(
      "succeeded",
    );
  });
});
