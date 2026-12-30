import Link from "next/link";
import type { ReactNode } from "react";

import { Badge, buttonVariants } from "@empresa/ui";

import { BrandLogo } from "@/components/shared/brand-logo";
import { subscriptionVariant } from "@/lib/shared/badge-variants";
import { SUBSCRIPTION_STATUS } from "@/lib/tenants/constants";
import type { Tenant } from "@/lib/tenants/types";

/** Dados da empresa do admin logado. */
export function CompanyCard({ tenant }: { tenant: Tenant }) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <BrandLogo name={tenant.name} logoUrl={tenant.theme.logoUrl} />
          <h2 className="text-lg font-semibold text-[var(--color-foreground)]">{tenant.name}</h2>
        </div>
        <Link
          href={`/${tenant.slug}/admin/tema`}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Editar marca
        </Link>
      </div>

      <dl className="mt-6 grid gap-4 border-t border-[var(--color-border)] pt-6 sm:grid-cols-3">
        <Detail label="Endereço do portal">
          <span className="font-mono">/{tenant.slug}</span>
        </Detail>
        <Detail label="Assinatura">
          <Badge variant={subscriptionVariant(tenant.subscription)}>
            {SUBSCRIPTION_STATUS[tenant.subscription]}
          </Badge>
        </Detail>
        <Detail label="Data de criação">
          {new Date(tenant.createdAt).toLocaleDateString("pt-BR")}
        </Detail>
      </dl>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-[var(--color-muted-foreground)]">{label}</dt>
      <dd className="mt-1 text-sm text-[var(--color-foreground)]">{children}</dd>
    </div>
  );
}
