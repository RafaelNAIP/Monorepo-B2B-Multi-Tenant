import { accessibleFill } from "@/lib/shared/contrast";
import type { Tenant, TenantTheme } from "@/lib/tenants/types";

function logo(label: string, color: string): string {
  const { fill, text } = accessibleFill(color);
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><rect width="120" height="40" fill="${fill}"/><text x="60" y="26" text-anchor="middle" font-family="sans-serif" font-size="16" fill="${text}">${label}</text></svg>`,
  )}`;
}

function buildTenant(
  slug: string,
  name: string,
  primaryColor: string,
  borderRadius: number,
  options: Partial<TenantTheme> = {},
): Tenant {
  return {
    id: `tenant-${slug}`,
    slug,
    name,
    subscription: "active",
    theme: { primaryColor, borderRadius, logoUrl: logo(name, primaryColor), ...options },
    createdAt: new Date("2026-10-01T12:00:00Z"),
  };
}

/**
 * Demo e Acme têm as cores do seed. Demo fica sem fonte, fundo e bolha (como os
 * tenants antigos); Solar é o caso difícil: marca de cor clara.
 */
export const TENANTS: Record<string, Tenant> = {
  demo: buildTenant("demo", "Demo Corp", "#2563EB", 8),
  acme: buildTenant("acme", "Acme Inc", "#059669", 12, {
    font: "lora",
    chatBackground: "grid",
    bubbleStyle: "tail",
  }),
  solar: buildTenant("solar", "Solar Energia", "#FACC15", 20, {
    font: "nunito",
    chatBackground: "dots",
    bubbleStyle: "tail",
  }),
};

export const DEFAULT_TENANT = "demo";

export function resolveTenant(slug: unknown): Tenant {
  return TENANTS[String(slug)] ?? TENANTS[DEFAULT_TENANT]!;
}
