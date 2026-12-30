import { BrandLogo } from "@/components/shared/brand-logo";

import { LoginForm } from "./login-form";

interface LoginCardProps {
  tenantSlug: string;
  companyName: string;
  logoUrl: string;
}

/** Tela de login com a marca do tenant. */
export function LoginCard({ tenantSlug, companyName, logoUrl }: LoginCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-primary-muted)] p-4">
      <div className="w-full max-w-md rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-8 shadow-card">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo name={companyName} logoUrl={logoUrl} />
          <h1 className="mt-4 text-2xl font-bold text-[var(--color-foreground)]">Entrar</h1>
          <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
            Acesse o portal da <strong>{companyName}</strong>
          </p>
        </div>

        <LoginForm tenantSlug={tenantSlug} />
      </div>
    </div>
  );
}
