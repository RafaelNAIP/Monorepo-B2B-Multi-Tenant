import { getTenantBySlug } from "@/lib/tenants/data";

import { LoginCard } from "./login-card";

interface AuthPageProps {
  params: Promise<{ tenantSlug: string }>;
}

/**
 * Página de login do tenant.
 * Rota pública: /[tenantSlug]/auth
 */
export default async function AuthPage({ params }: AuthPageProps) {
  const { tenantSlug } = await params;
  const tenant = await getTenantBySlug(tenantSlug);

  return (
    <LoginCard
      tenantSlug={tenantSlug}
      companyName={tenant?.name ?? tenantSlug}
      logoUrl={tenant?.theme.logoUrl ?? ""}
    />
  );
}
