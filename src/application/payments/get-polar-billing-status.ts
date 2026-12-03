import type { PolarBillingRepository } from "@/application/ports/polar-billing-repository";
import type { PanelPublicUser } from "@/domain/panel-auth";
import {
  accessStatusForAccount,
  nextBillingStep,
  type PolarBillingStatus,
} from "@/domain/polar";

/**
 * Estado de facturación de la cuenta autenticada.
 *
 * Se lee de nuestro registro, que solo escriben webhooks verificados.
 * La URL de éxito del checkout no participa: si el webhook todavía no llegó,
 * esto sigue mostrando el estado anterior.
 */
export async function getPolarBillingStatus(
  deps: { billing: PolarBillingRepository },
  actor: PanelPublicUser,
): Promise<PolarBillingStatus> {
  const account = await deps.billing.findAccountByEmail(actor.email);
  if (!account) {
    return {
      email: actor.email,
      stage: null,
      checkoutStatus: null,
      initialPaid: false,
      initialPaidAt: null,
      subscriptionStatus: null,
      trialEndsAt: null,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      accessStatus: "pending",
      nextStep: "payment",
    };
  }

  const latestCheckout = await deps.billing.findLatestCheckoutByAccountId(
    account.id,
  );
  const access = accessStatusForAccount(account);

  return {
    email: account.email,
    stage: latestCheckout?.stage ?? null,
    checkoutStatus: latestCheckout?.status ?? null,
    initialPaid: Boolean(account.initialPaidAt),
    initialPaidAt: account.initialPaidAt,
    subscriptionStatus: account.subscriptionStatus,
    trialEndsAt: account.trialEndsAt,
    currentPeriodEnd: account.currentPeriodEnd,
    cancelAtPeriodEnd: account.cancelAtPeriodEnd,
    accessStatus: access,
    nextStep: nextBillingStep(account, access),
  };
}
