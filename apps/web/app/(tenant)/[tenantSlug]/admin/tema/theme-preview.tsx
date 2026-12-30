import type { CSSProperties } from "react";

import { Button } from "@empresa/ui";

import { Bubble } from "@/components/thread/chat-bubble";
import { themeToCssVars } from "@/lib/tenants/theme-vars";
import type { TenantTheme } from "@/lib/tenants/types";

/** Pré-visualização com os componentes reais, sob as variáveis do rascunho. */
export function ThemePreview({ theme }: { theme: TenantTheme }) {
  return (
    <section
      aria-labelledby="theme-preview-title"
      className="tenant-theme space-y-4"
      style={themeToCssVars(theme) as CSSProperties}
    >
      <h2 id="theme-preview-title" className="text-lg font-semibold">
        Pré-visualização
      </h2>

      <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] shadow-card">
        <div className="border-b border-t-[3px] border-b-[var(--color-border)] border-t-[var(--color-brand)] px-4 py-3">
          <p className="font-semibold">Chat do cliente</p>
          <p className="text-sm text-[var(--color-muted-foreground)]">Em andamento</p>
        </div>

        <div className="chat-canvas space-y-3 p-4 text-sm">
          <Bubble isOwnMessage>Oi! Não consigo emitir a nota fiscal.</Bubble>
          <Bubble isOwnMessage={false}>Já estou verificando, um instante.</Bubble>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-[var(--color-border)] p-4">
          <Button type="button">Botão principal</Button>
          <Button type="button" variant="secondary">
            Botão secundário
          </Button>
        </div>
      </div>
    </section>
  );
}
