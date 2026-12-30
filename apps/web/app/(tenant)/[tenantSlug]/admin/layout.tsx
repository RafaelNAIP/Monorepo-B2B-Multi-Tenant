import { redirect } from "next/navigation";

import { getSession } from "@empresa/auth";

import { getTenantById } from "@/lib/tenants/data";

import { AdminHeader } from "./admin-header";

interface AdminLayoutProps {
  children: React.ReactNode;
  params: Promise<{ tenantSlug: string }>;
}

/**
 * Layout do painel admin — protege todas as rotas /admin.
 * Verifica sessão e role admin.
 */
export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  const { tenantSlug } = await params;
  const session = await getSession();

  // Guard: redireciona se não autenticado
  if (!session) {
    redirect(`/${tenantSlug}/auth`);
  }

  // Guard: verifica se o tenant da sessão bate com a URL
  if (session.tenantSlug !== tenantSlug) {
    redirect(`/${session.tenantSlug}/admin`);
  }

  // Guard: verifica se é admin
  if (session.role !== "admin") {
    redirect(`/${tenantSlug}/dashboard`);
  }

  const tenant = await getTenantById(session.tenantId);

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <AdminHeader
        tenantSlug={tenantSlug}
        companyName={tenant?.name ?? tenantSlug}
        logoUrl={tenant?.theme.logoUrl ?? ""}
        userName={session.name}
        userRole={session.role}
      />

      {/* ── Conteúdo ── */}
      <main className="mx-auto max-w-6xl p-8">{children}</main>
    </div>
  );
}
