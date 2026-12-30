import { readableTextOn } from "@/lib/shared/contrast";
import type { Tenant } from "@/lib/tenants/types";

const logo = (text: string, color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><rect width="120" height="40" fill="${color}"/><text x="60" y="26" text-anchor="middle" font-family="sans-serif" font-size="16" fill="${readableTextOn(color)}">${text}</text></svg>`,
  )}`;

function buildTenant(
  slug: string,
  name: string,
  primaryColor: string,
  borderRadius: number,
): Tenant {
  return {
    id: `tenant-${slug}`,
    slug,
    name,
    subscription: "active",
    theme: { primaryColor, borderRadius, logoUrl: logo(name, primaryColor) },
    createdAt: new Date("2026-10-01T12:00:00Z"),
  };
}

/** Demo e Acme repetem o seed; Solar é o caso difícil: marca de cor clara. */
export const TENANTS: Record<string, Tenant> = {
  demo: buildTenant("demo", "Demo Corp", "#2563EB", 8),
  acme: buildTenant("acme", "Acme Inc", "#059669", 12),
  solar: buildTenant("solar", "Solar Energia", "#FACC15", 20),
};

export const DEFAULT_TENANT = "demo";

export function resolveTenant(slug: unknown): Tenant {
  return TENANTS[String(slug)] ?? TENANTS[DEFAULT_TENANT]!;
}
