import { BrandLogo } from "@/components/shared/brand-logo";
import type { Tenant } from "@/lib/tenants/types";
import type { Ticket } from "@/lib/tickets/types";
import { TICKET_STATUS } from "@/lib/tickets/constants";

interface ThreadHeaderProps {
  tenant: Pick<Tenant, "name" | "theme">;
  ticket: Pick<Ticket, "title" | "status">;
}

/**
 * Cabeçalho da thread — exibe o logo do tenant e informações do chamado.
 */
export function ThreadHeader({ tenant, ticket }: ThreadHeaderProps) {
  return (
    <header className="border-b border-t-[3px] border-b-[var(--color-border)] border-t-[var(--color-brand)] bg-[var(--color-background)]">
      <div className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-4">
        <BrandLogo name={tenant.name} logoUrl={tenant.theme.logoUrl} />

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold text-[var(--color-foreground)]">
            {ticket.title}
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            {tenant.name} · {TICKET_STATUS[ticket.status]}
          </p>
        </div>
      </div>
    </header>
  );
}
