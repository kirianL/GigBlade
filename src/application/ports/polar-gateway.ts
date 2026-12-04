import type {
  PolarCheckoutSession,
  PolarCheckoutStage,
  PolarWebhookEvent,
} from "@/domain/polar";

export type CreatePolarCheckoutInput = {
  stage: PolarCheckoutStage;
  productId: string;
  externalCustomerId: string;
  customerEmail: string;
  customerName?: string | null;
  successUrl: string;
  returnUrl?: string | null;
  metadata: Record<string, string | number | boolean>;
  /** Solo para la suscripción: días de prueba antes del primer cobro mensual. */
  trialDays?: number | null;
};

export type CreatePolarPortalInput = {
  externalCustomerId: string;
  returnUrl: string;
};

/**
 * Adaptador oficial de Polar. El SDK queda encapsulado en infraestructura:
 * la aplicación recibe eventos ya verificados y normalizados.
 */
export interface PolarGateway {
  createCheckout(
    input: CreatePolarCheckoutInput,
  ): Promise<PolarCheckoutSession>;

  /**
   * Verifica la firma del webhook con el secreto configurado.
   * Lanza si la firma, el timestamp o el cuerpo no son válidos.
   */
  verifyWebhook(input: {
    body: string;
    headers: Record<string, string>;
  }): Promise<PolarWebhookEvent>;

  createCustomerPortal(
    input: CreatePolarPortalInput,
  ): Promise<{ url: string }>;
}
