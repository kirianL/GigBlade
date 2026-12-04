import { describe, expect, it } from "vitest";

import { handlePolarWebhook } from "@/application/payments/handle-polar-webhook";
import type {
  CreatePolarCheckoutInput,
  PolarGateway,
} from "@/application/ports/polar-gateway";
import { collectBookedMeetingSlots } from "@/application/waitlist/collect-booked-meeting-slots";
import { getPolarWaitlistStatus } from "@/application/waitlist/get-polar-waitlist-status";
import { startPolarWaitlistCheckout } from "@/application/waitlist/start-polar-waitlist-checkout";
import type {
  PolarCheckoutSession,
  PolarOrderSnapshot,
  PolarWebhookEvent,
} from "@/domain/polar";
import { InMemoryPolarBillingRepository } from "@/infrastructure/memory/in-memory-polar-billing-repository";
import { InMemoryWaitlistPaymentRepository } from "@/infrastructure/memory/in-memory-waitlist-payment-repository";
import { InMemoryWaitlistRepository } from "@/infrastructure/memory/in-memory-waitlist-repository";

const PRODUCTS = {
  initialProductId: "prod_initial",
  monthlyProductId: "prod_monthly",
};

class FakePolarGateway implements PolarGateway {
  checkouts: CreatePolarCheckoutInput[] = [];

  async createCheckout(
    input: CreatePolarCheckoutInput,
  ): Promise<PolarCheckoutSession> {
    this.checkouts.push(input);
    const n = this.checkouts.length;
    return {
      id: `checkout_${n}`,
      url: `https://polar.test/checkout/${n}`,
      status: "open",
      expiresAt: null,
    };
  }

  async verifyWebhook(): Promise<PolarWebhookEvent> {
    throw new Error("No usado en este test");
  }

  async createCustomerPortal() {
    return { url: "https://polar.test/portal" };
  }
}

function futureSlot(hoursAhead = 48): string {
  return new Date(Date.now() + hoursAhead * 60 * 60 * 1000).toISOString();
}

function paidOrder(
  metadata: Record<string, string | number | boolean>,
  overrides: Partial<PolarOrderSnapshot> = {},
): PolarOrderSnapshot {
  return {
    id: "order_polar_1",
    status: "paid",
    paid: true,
    totalAmountCents: 12000,
    currency: "usd",
    productId: PRODUCTS.initialProductId,
    customerId: "cus_1",
    customerEmail: "nox@example.com",
    customerExternalId: null,
    subscriptionId: null,
    checkoutId: "checkout_1",
    billingReason: "purchase",
    metadata,
    paidAt: "2026-12-03T10:00:00.000Z",
    createdAt: "2026-12-03T09:59:00.000Z",
    ...overrides,
  };
}

function setup() {
  const waitlist = new InMemoryWaitlistRepository();
  const waitlistPayments = new InMemoryWaitlistPaymentRepository();
  const billing = new InMemoryPolarBillingRepository();
  const gateway = new FakePolarGateway();
  const deps = {
    waitlist,
    waitlistPayments,
    billing,
    gateway,
    products: PRODUCTS,
  };
  return { waitlist, waitlistPayments, billing, gateway, deps };
}

describe("cita cobrada con Polar", () => {
  it("reserva el horario y crea el checkout del producto de activación", async () => {
    const { waitlist, waitlistPayments, billing, gateway, deps } = setup();
    const slot = futureSlot(48);

    const started = await startPolarWaitlistCheckout(deps, {
      rawInput: {
        artistName: "DJ Nox",
        email: "nox@example.com",
        country: "CR",
        city: "San José",
        phone: "8888 0000",
        meetingAt: slot,
      },
      origin: "https://gigblades.com",
    });

    if (started.discarded || started.alreadyJoined) {
      throw new Error("Expected checkout session");
    }

    expect(started.orderNumber).toMatch(/^GB-/);
    expect(started.amount).toBe(120);
    expect(started.currency).toBe("USD");
    expect(started.checkoutUrl).toBe("https://polar.test/checkout/1");

    const checkout = gateway.checkouts[0];
    expect(checkout.productId).toBe(PRODUCTS.initialProductId);
    expect(checkout.stage).toBe("initial");
    expect(checkout.successUrl).toBe("https://gigblades.com/acceso?polar=return");
    expect(checkout.returnUrl).toBe("https://gigblades.com/acceso?polar=cancelled");
    expect(checkout.metadata.gb_waitlist_order).toBe(started.orderNumber);
    expect(checkout.metadata.gb_stage).toBe("initial");

    const account = await billing.findAccountByEmail("nox@example.com");
    expect(account).not.toBeNull();
    expect(checkout.externalCustomerId).toBe(account?.id);
    expect(checkout.metadata.gb_account_id).toBe(account?.id);

    // El horario queda bloqueado mientras la orden está pendiente.
    await expect(
      collectBookedMeetingSlots(waitlist, waitlistPayments),
    ).resolves.toContain(slot);

    // Otro DJ no puede tomar el mismo horario.
    await expect(
      startPolarWaitlistCheckout(deps, {
        rawInput: {
          artistName: "Luna",
          email: "luna@example.com",
          country: "CR",
          city: "Heredia",
          meetingAt: slot,
        },
        origin: "https://gigblades.com",
      }),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });

    // El mismo usuario puede reemplazar su sesión anterior.
    const retried = await startPolarWaitlistCheckout(deps, {
      rawInput: {
        artistName: "DJ Nox",
        email: "nox@example.com",
        country: "CR",
        city: "San José",
        meetingAt: slot,
      },
      origin: "https://gigblades.com",
      supersedeOrderNumber: started.orderNumber,
    });
    if (retried.discarded || retried.alreadyJoined) {
      throw new Error("Expected replacement checkout session");
    }
    expect(retried.orderNumber).not.toBe(started.orderNumber);
    await expect(
      waitlistPayments.findByOrderNumber(started.orderNumber),
    ).resolves.toMatchObject({ status: "failed" });
  });

  it("el webhook pagado acredita la activación y confirma la cita una sola vez", async () => {
    const { waitlist, waitlistPayments, billing, gateway, deps } = setup();
    const slot = futureSlot(48);

    const started = await startPolarWaitlistCheckout(deps, {
      rawInput: {
        artistName: "Hndrxx",
        email: "hndrxx@example.com",
        country: "CR",
        city: "Cartago",
        instagram: "@itshndrxx",
        meetingAt: slot,
      },
      origin: "https://gigblades.com",
    });
    if (started.discarded || started.alreadyJoined) {
      throw new Error("Expected checkout session");
    }

    const metadata = gateway.checkouts[0].metadata;
    const webhookDeps = {
      billing,
      waitlist,
      waitlistPayments,
      products: PRODUCTS,
      now: () => new Date("2026-12-03T10:05:00.000Z"),
    };

    await handlePolarWebhook(webhookDeps, {
      webhookId: "wh_polar_waitlist_1",
      event: { type: "order.paid", order: paidOrder(metadata) },
    });

    const account = await billing.findAccountByEmail("hndrxx@example.com");
    expect(account?.initialOrderId).toBe("order_polar_1");
    expect(account?.initialPaidAt).toBe("2026-12-03T10:00:00.000Z");
    expect(account?.accessStatus).toBe("active");

    const signup = await waitlist.findByEmail("hndrxx@example.com");
    expect(signup).toMatchObject({
      artistName: "Hndrxx",
      meetingAt: slot,
      paymentStatus: "paid",
      paymentAmount: 120,
      paymentCurrency: "USD",
      paymentOrderNumber: started.orderNumber,
      paymentTransactionId: "order_polar_1",
    });

    await expect(
      waitlistPayments.findByOrderNumber(started.orderNumber),
    ).resolves.toMatchObject({ status: "paid", waitlistId: signup?.id });

    // Un segundo evento de la misma orden reintenta sin duplicar la cita
    // ni pisar la activación ya registrada.
    await handlePolarWebhook(webhookDeps, {
      webhookId: "wh_polar_waitlist_2",
      event: {
        type: "order.paid",
        order: paidOrder(metadata, { id: "order_polar_2" }),
      },
    });

    expect(await waitlist.list()).toHaveLength(1);
    const afterRetry = await billing.findAccountByEmail("hndrxx@example.com");
    expect(afterRetry?.initialOrderId).toBe("order_polar_1");

    const status = await getPolarWaitlistStatus(
      { waitlist, waitlistPayments },
      started.orderNumber,
      new Date("2026-12-03T10:10:00.000Z"),
    );
    expect(status).toMatchObject({
      confirmed: true,
      artistName: "Hndrxx",
      meetingAt: slot,
      payment: {
        orderNumber: started.orderNumber,
        amount: 120,
        currency: "USD",
        amountFormatted: "US$ 120",
      },
    });
  });

  it("mantiene pendiente mientras espera el webhook y restaura el borrador si falla", async () => {
    const { waitlist, waitlistPayments, deps } = setup();
    const slot = futureSlot(72);

    const started = await startPolarWaitlistCheckout(deps, {
      rawInput: {
        artistName: "Vera",
        email: "vera@example.com",
        country: "CR",
        city: "Alajuela",
        meetingAt: slot,
      },
      origin: "https://gigblades.com",
    });
    if (started.discarded || started.alreadyJoined) {
      throw new Error("Expected checkout session");
    }

    await expect(
      getPolarWaitlistStatus(
        { waitlist, waitlistPayments },
        started.orderNumber,
      ),
    ).resolves.toEqual({ confirmed: false, pending: true });

    await waitlistPayments.markFailed({
      orderNumber: started.orderNumber,
      responseCode: "POLAR_ERROR",
      description: "No se pudo crear el checkout",
    });

    const failed = await getPolarWaitlistStatus(
      { waitlist, waitlistPayments },
      started.orderNumber,
    );
    expect(failed).toMatchObject({
      confirmed: false,
      pending: false,
      draft: {
        artistName: "Vera",
        email: "vera@example.com",
        meetingAt: slot,
      },
    });
    await expect(waitlist.findByEmail("vera@example.com")).resolves.toBeNull();
  });
});
