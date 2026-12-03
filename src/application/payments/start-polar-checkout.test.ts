import { describe, expect, it } from "vitest";

import { startPolarCheckout } from "@/application/payments/start-polar-checkout";
import type {
  CreatePolarCheckoutInput,
  CreatePolarPortalInput,
  PolarGateway,
} from "@/application/ports/polar-gateway";
import type { PanelPublicUser } from "@/domain/panel-auth";
import type { PolarWebhookEvent } from "@/domain/polar";
import type { Tenant } from "@/domain/tenant";
import { InMemoryPolarBillingRepository } from "@/infrastructure/memory/in-memory-polar-billing-repository";
import { InMemoryTenantRepository } from "@/infrastructure/memory/in-memory-tenant-repository";

class FakePolarGateway implements PolarGateway {
  checkouts: CreatePolarCheckoutInput[] = [];
  portals: CreatePolarPortalInput[] = [];

  async createCheckout(input: CreatePolarCheckoutInput) {
    this.checkouts.push(input);
    const index = this.checkouts.length;
    return {
      id: `checkout_${index}`,
      url: `https://checkout.polar.sh/${index}`,
      status: "open",
      expiresAt: null,
    };
  }

  async verifyWebhook(): Promise<PolarWebhookEvent> {
    throw new Error("No usado en este test");
  }

  async createCustomerPortal(input: CreatePolarPortalInput) {
    this.portals.push(input);
    return { url: `https://polar.sh/portal/${input.externalCustomerId}` };
  }
}

const tenant: Tenant = {
  id: "11111111-1111-4111-8111-111111111111",
  slug: "nox",
  plan: "all_inclusive",
  templateId: "after",
  themeConfig: {},
  status: "active",
};

const actor: PanelPublicUser = {
  email: "DJ@Example.com",
  name: "DJ Uno",
  role: "dj",
  slug: "nox",
};

function setup(
  products: {
    initialProductId: string | null;
    monthlyProductId: string | null;
  } = {
    initialProductId: "prod_initial",
    monthlyProductId: "prod_monthly",
  },
) {
  const billing = new InMemoryPolarBillingRepository();
  const gateway = new FakePolarGateway();
  const tenants = new InMemoryTenantRepository([tenant]);
  return {
    billing,
    gateway,
    tenants,
    deps: { billing, gateway, tenants, products },
  };
}

describe("startPolarCheckout", () => {
  it("crea el checkout inicial en el servidor y asocia cuenta, sitio y referido", async () => {
    const { billing, gateway, deps } = setup();

    const result = await startPolarCheckout(
      deps,
      actor,
      { stage: "initial", referralCode: "MAXX" },
      "https://app.gigblades.com",
    );

    expect(result.url).toBe("https://checkout.polar.sh/1");
    expect(result.stage).toBe("initial");
    expect(result.trialDays).toBeNull();

    const call = gateway.checkouts[0];
    expect(call.productId).toBe("prod_initial");
    expect(call.customerEmail).toBe("dj@example.com");
    expect(call.externalCustomerId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(call.metadata.gb_tenant_id).toBe(tenant.id);
    expect(call.metadata.gb_panel_slug).toBe("nox");
    expect(call.metadata.gb_referral).toBe("MAXX");
    expect(call.successUrl).toBe(
      "https://app.gigblades.com/settings?polar=return&stage=initial",
    );

    const account = await billing.findAccountByEmail("dj@example.com");
    expect(account?.tenantId).toBe(tenant.id);
    expect(account?.panelSlug).toBe("nox");
    expect(account?.referralCode).toBe("MAXX");

    const checkout = await billing.findCheckoutById("checkout_1");
    expect(checkout?.billingAccountId).toBe(account?.id);
    expect(checkout?.stage).toBe("initial");
  });

  it("no permite configurar la mensualidad antes de pagar la activación", async () => {
    const { deps } = setup();

    await expect(
      startPolarCheckout(
        deps,
        actor,
        { stage: "subscription" },
        "https://app.gigblades.com",
      ),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("da 30 días de prueba desde el pago inicial, aunque el DJ configure el cobro después", async () => {
    const { billing, gateway, deps } = setup();
    const account = await billing.ensureAccount({ email: actor.email });
    await billing.applyInitialPayment({
      accountId: account.id,
      orderId: "order_initial",
      paidAt: new Date().toISOString(),
      amountCents: 12000,
      currency: "usd",
    });

    const result = await startPolarCheckout(
      deps,
      actor,
      { stage: "subscription" },
      "https://app.gigblades.com",
    );

    expect(result.stage).toBe("subscription");
    expect(result.trialDays).toBe(30);
    expect(gateway.checkouts[0].productId).toBe("prod_monthly");
    expect(gateway.checkouts[0].trialDays).toBe(30);
  });

  it("rechaza pagar dos veces la activación", async () => {
    const { billing, deps } = setup();
    const account = await billing.ensureAccount({ email: actor.email });
    await billing.applyInitialPayment({
      accountId: account.id,
      orderId: "order_initial",
      paidAt: new Date().toISOString(),
      amountCents: 12000,
      currency: "usd",
    });

    await expect(
      startPolarCheckout(
        deps,
        actor,
        { stage: "initial" },
        "https://app.gigblades.com",
      ),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("no permite iniciar otro pago si el acceso fue revocado", async () => {
    const { billing, deps } = setup();
    const account = await billing.ensureAccount({ email: actor.email });
    await billing.applyInitialPayment({
      accountId: account.id,
      orderId: "order_initial",
      paidAt: new Date().toISOString(),
      amountCents: 12000,
      currency: "usd",
    });
    await billing.setAccountAccess({
      accountId: account.id,
      accessStatus: "revoked",
    });

    await expect(
      startPolarCheckout(
        deps,
        actor,
        { stage: "subscription" },
        "https://app.gigblades.com",
      ),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("falla con un mensaje accionable si falta el ID del producto", async () => {
    const { deps } = setup({ initialProductId: null, monthlyProductId: null });

    await expect(
      startPolarCheckout(
        deps,
        actor,
        { stage: "initial" },
        "https://app.gigblades.com",
      ),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
  });
});
