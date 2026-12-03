import type { PolarBillingRepository } from "@/application/ports/polar-billing-repository";
import type { PolarGateway } from "@/application/ports/polar-gateway";
import { conflict, notFound } from "@/domain/errors";
import type { PanelPublicUser } from "@/domain/panel-auth";

/**
 * Abre el portal oficial de Polar (métodos de pago, facturas, cancelación).
 * No exponemos IDs de Polar al cliente: el portal se resuelve con el
 * external_customer_id que es nuestra propia cuenta.
 */
export async function openPolarPortal(
  deps: { billing: PolarBillingRepository; gateway: PolarGateway },
  actor: PanelPublicUser,
  origin: string,
) {
  const account = await deps.billing.findAccountByEmail(actor.email);
  if (!account) throw notFound("Todavía no tenés una cuenta de facturación.");
  if (!account.initialPaidAt && !account.subscriptionId) {
    throw conflict("Primero completá un pago para usar el portal.");
  }

  const returnUrl = new URL("/settings", origin).toString();
  return deps.gateway.createCustomerPortal({
    externalCustomerId: account.id,
    returnUrl,
  });
}
