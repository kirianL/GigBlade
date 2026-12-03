import type { TenantContext, Tenant, TenantStatus } from "@/domain/tenant";

export interface TenantRepository {
  /** `null` si no existe. Lanza 503 si el almacenamiento no puede leer el esquema. */
  findById(id: string): Promise<Tenant | null>;
  findBySlug?(slug: string): Promise<Tenant | null>;
  list(): Promise<Tenant[]>;
  create(input: Omit<Tenant, "id">): Promise<Tenant>;
  updateSiteContent(
    context: TenantContext,
    next: Pick<Tenant, "templateId" | "themeConfig">,
  ): Promise<Tenant>;
  /** Cambia el estado de acceso del sitio sin borrar contenido. */
  updateStatus?(id: string, status: TenantStatus): Promise<void>;
  deleteById(id: string): Promise<void>;
}
