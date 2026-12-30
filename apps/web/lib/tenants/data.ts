import { prisma } from "@empresa/db";

import { buildLogoUrl, getLogoKey, MAX_LOGO_SIZE } from "./logo";
import type { TenantTheme } from "./types";

// ─── Public API ───────────────────────────────────────────────────

/** Returns all tenants */
export async function getAllTenants() {
  return prisma.tenant.findMany();
}

/** Finds a tenant by slug */
export async function getTenantBySlug(slug: string) {
  return prisma.tenant.findUnique({ where: { slug } });
}

/** Finds a tenant by ID */
export async function getTenantById(id: string) {
  return prisma.tenant.findUnique({ where: { id } });
}

interface TenantThemeUpdate {
  companyName: string;
  theme: Omit<TenantTheme, "logoUrl">;
  /** Arquivo recém-enviado; ausente mantém o logo atual */
  logoFileKey?: string;
}

export type UpdateThemeStatus = "saved" | "not_found" | "invalid_logo";

/**
 * Grava nome e tema. Com logo novo, confirma o anexo e devolve o antigo para
 * `pending`, de onde a limpeza de órfãos o remove do R2.
 */
export async function updateTenantTheme(
  tenantId: string,
  { companyName, theme, logoFileKey }: TenantThemeUpdate,
): Promise<UpdateThemeStatus> {
  return prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) return "not_found";

    let { logoUrl } = tenant.theme;
    const currentKey = getLogoKey(logoUrl);

    if (logoFileKey && logoFileKey !== currentKey) {
      const file = await tx.attachment.findFirst({
        where: { fileKey: logoFileKey, tenantId, status: "pending" },
      });
      // ticketId é checado em código: no MongoDB, null e ausente não são iguais no filtro
      if (!file || file.ticketId || file.fileSize > MAX_LOGO_SIZE) return "invalid_logo";

      await tx.attachment.updateMany({
        where: { fileKey: logoFileKey, tenantId },
        data: { status: "completed" },
      });
      if (currentKey) {
        await tx.attachment.updateMany({
          where: { fileKey: currentKey, tenantId },
          data: { status: "pending" },
        });
      }
      logoUrl = buildLogoUrl(logoFileKey);
    }

    await tx.tenant.update({
      where: { id: tenantId },
      data: { name: companyName, theme: { ...theme, logoUrl } },
    });
    return "saved";
  });
}
