import Link from "next/link";

import { logoutAction } from "@empresa/auth/actions";
import { Button } from "@empresa/ui";

import { BrandLogo } from "@/components/shared/brand-logo";

import { AdminNav } from "./admin-nav";

interface AdminHeaderProps {
  tenantSlug: string;
  companyName: string;
  logoUrl: string;
  userName: string;
  userRole: string;
}

/** Barra do painel admin: logo do tenant, navegação e usuário. */
export function AdminHeader({
  tenantSlug,
  companyName,
  logoUrl,
  userName,
  userRole,
}: AdminHeaderProps) {
  return (
    <header className="border-b border-[var(--color-border)] bg-[var(--color-background)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-8 py-4">
        <div className="flex flex-wrap items-center gap-6">
          <Link
            href={`/${tenantSlug}/admin`}
            className="flex items-center gap-3 text-lg font-bold text-[var(--color-foreground)]"
          >
            <BrandLogo name={companyName} logoUrl={logoUrl} />
            Painel Admin
          </Link>
          <AdminNav tenantSlug={tenantSlug} />
        </div>

        <div className="flex items-center gap-3">
          <p className="text-sm text-[var(--color-muted-foreground)]">
            {userName} &middot; <span className="capitalize">{userRole}</span>
          </p>
          <form action={logoutAction}>
            <Button variant="secondary" size="sm" type="submit">
              Sair
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
