import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getSession } from "@empresa/auth";

import { getTenantById } from "@/lib/tenants/data";

import { CompanyCard } from "./company-card";

export const metadata: Metadata = {
  title: "Minha empresa",
};

interface AdminCompanyPageProps {
  params: Promise<{ tenantSlug: string }>;
}

/** Só a empresa da sessão: o admin de um tenant não vê os demais. */
export default async function AdminCompanyPage({ params }: AdminCompanyPageProps) {
  const { tenantSlug } = await params;
  const session = await getSession();

  // Repete os guards do layout: página e layout renderizam em paralelo
  if (!session) redirect(`/${tenantSlug}/auth`);
  if (session.role !== "admin") redirect(`/${session.tenantSlug}/dashboard`);

  const tenant = await getTenantById(session.tenantId);
  if (!tenant) redirect(`/${tenantSlug}/auth`);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Minha empresa</h1>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          Dados da sua empresa na plataforma.
        </p>
      </div>

      <CompanyCard tenant={tenant} />
    </div>
  );
}
