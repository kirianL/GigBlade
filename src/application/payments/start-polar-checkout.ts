import type { PolarBillingRepository } from "@/application/ports/polar-billing-repository";
import type { PolarGateway } from "@/application/ports/polar-gateway";
import type { TenantRepository } from "@/application/ports/tenant-repository";
import { conflict, serviceUnavailable, validationError } from "@/domain/errors";
import type { PanelPublicUser } from "@/domain/panel-auth";
import {
  hasActiveSubscription,
  isPolarCheckoutStage,
  POLAR_METADATA,
  subscriptionTrialDays,
} from "@/domain/polar";

const REFERRAL_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

function readReferralCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim();
  if (!code) return null;
  if (!REFERRAL_PATTERN.test(code)) {
    throw validationError("El código de referido no es válido.");
  }
  return code;
}

function successUrl(origin: string, stage: "initial" | "subscription") {
  const url = new URL("/settings", origin);
  url.searchParams.set("polar", "return");
  url.searchParams.set("stage", stage);
  return url.toString();
}

export async function startPolarCheckout(
  deps: {
    billing: PolarBillingRepository;
    gateway: PolarGateway;
    tenants: TenantRepository;
    products: {
      initialProductId?: string | null;
      monthlyProductId?: string | null;
    };
  },
  actor: PanelPublicUser,
  input: { stage: unknown; referralCode?: unknown },
  origin: string,
) {
  if (!isPolarCheckoutStage(input.stage)) {
    throw validationError("El paso de pago no es válido.");
  }
  const stage = input.stage;

  const productId =
    stage === "initial"
      ? deps.products.initialProductId
      : deps.products.monthlyProductId;
  if (!productId) {
    throw serviceUnavailable(
      stage === "initial"
        ? "Falta configurar POLAR_INITIAL_PRODUCT_ID."
        : "Falta configurar POLAR_MONTHLY_PRODUCT_ID.",
    );
  }

  const tenant =
    actor.slug && deps.tenants.findBySlug
      ? await deps.tenants.findBySlug(actor.slug)
      : null;

  const account = await deps.billing.ensureAccount({
    email: actor.email,
    name: actor.name,
    tenantId: tenant?.id ?? null,
    panelSlug: actor.slug ?? null,
    referralCode: readReferralCode(input.referralCode),
  });

  if (account.accessStatus === "revoked") {
    throw conflict(
      "El acceso está revocado. Contactá soporte para reactivar la cuenta.",
    );
  }
  if (stage === "initial" && account.initialPaidAt) {
    throw conflict("La activación inicial ya está pagada.");
  }
  if (stage === "subscription") {
    if (!account.initialPaidAt) {
      throw conflict("Primero completá la activación inicial.");
    }
    if (hasActiveSubscription(account)) {
      throw conflict("Ya tenés una suscripción mensual activa.");
    }
  }

  const metadata: Record<string, string | number | boolean> = {
    [POLAR_METADATA.accountId]: account.id,
    [POLAR_METADATA.stage]: stage,
    [POLAR_METADATA.email]: account.email,
  };
  if (account.name) metadata[POLAR_METADATA.name] = account.name;
  if (account.referralCode) {
    metadata[POLAR_METADATA.referral] = account.referralCode;
  }
  if (account.tenantId) {
    metadata[POLAR_METADATA.tenantId] = account.tenantId;
  }
  if (account.panelSlug) {
    metadata[POLAR_METADATA.panelSlug] = account.panelSlug;
  }

  const trialDays =
    stage === "subscription" ? subscriptionTrialDays(account.initialPaidAt) : null;

  const checkout = await deps.gateway.createCheckout({
    stage,
    productId,
    externalCustomerId: account.id,
    customerEmail: account.email,
    customerName: account.name,
    successUrl: successUrl(origin, stage),
    metadata,
    trialDays,
  });

  const now = new Date().toISOString();
  await deps.billing.saveCheckout({
    id: checkout.id,
    billingAccountId: account.id,
    stage,
    status: checkout.status,
    productId,
    url: checkout.url,
    expiresAt: checkout.expiresAt,
    createdAt: now,
    updatedAt: now,
  });

  return {
    checkoutId: checkout.id,
    url: checkout.url,
    stage,
    trialDays,
  };
}
