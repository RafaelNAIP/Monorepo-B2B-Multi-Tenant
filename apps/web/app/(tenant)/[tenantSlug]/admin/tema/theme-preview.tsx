"use client";

import { useState, type CSSProperties } from "react";

import { Badge, Button } from "@empresa/ui";

import { BrandLogo } from "@/components/shared/brand-logo";
import { Bubble } from "@/components/thread/chat-bubble";
import { ThreadHeader } from "@/components/thread/thread-header";
import { themeToCssVars } from "@/lib/tenants/theme-vars";
import type { TenantTheme } from "@/lib/tenants/types";

const VIEWS = { client: "Cliente", admin: "Admin" } as const;
type View = keyof typeof VIEWS;

interface ThemePreviewProps {
  companyName: string;
  theme: TenantTheme;
}

/** Pré-visualização com os componentes reais, sob as variáveis do rascunho. */
export function ThemePreview({ companyName, theme }: ThemePreviewProps) {
  const [view, setView] = useState<View>("client");

  return (
    <section
      aria-labelledby="theme-preview-title"
      className="tenant-theme space-y-4 self-start lg:sticky lg:top-8"
      style={themeToCssVars(theme) as CSSProperties}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="theme-preview-title" className="text-lg font-semibold">
          Pré-visualização
        </h2>
        <div role="group" aria-label="Ver como" className="flex gap-2">
          {(Object.entries(VIEWS) as [View, string][]).map(([option, label]) => (
            <Button
              key={option}
              type="button"
              size="sm"
              variant={option === view ? "default" : "secondary"}
              aria-pressed={option === view}
              onClick={() => setView(option)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* inert: é só ilustração, os botões de dentro não funcionam */}
      <div
        inert
        className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] shadow-card"
      >
        {view === "client" ? (
          <ClientPreview companyName={companyName} theme={theme} />
        ) : (
          <AdminPreview companyName={companyName} theme={theme} />
        )}
      </div>
    </section>
  );
}

function ClientPreview({ companyName, theme }: ThemePreviewProps) {
  return (
    <>
      <ThreadHeader
        tenant={{ name: companyName, theme }}
        ticket={{ title: "Não consigo emitir a nota", status: "in_progress" }}
      />
      <div className="chat-canvas space-y-3 p-4 text-sm">
        <Bubble isOwnMessage>Oi! Não consigo emitir a nota fiscal.</Bubble>
        <Bubble isOwnMessage={false}>Já estou verificando, um instante.</Bubble>
        <Bubble isOwnMessage>Obrigada!</Bubble>
      </div>
      <MessageBar />
    </>
  );
}

function AdminPreview({ companyName, theme }: ThemePreviewProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--color-border)] p-4">
        <BrandLogo name={companyName} logoUrl={theme.logoUrl} />
        <span className="font-bold">Painel Admin</span>
        <span className="rounded-md bg-[var(--color-primary)] px-3 py-1.5 text-sm font-medium text-[var(--color-primary-foreground)]">
          Chamados
        </span>
      </div>
      <div className="bg-[var(--color-canvas)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-4 shadow-card">
          <div className="space-y-1 text-sm">
            <p className="font-medium">Não consigo emitir a nota</p>
            <Badge variant="info">Aberto</Badge>
          </div>
          <div className="flex gap-2">
            <Button size="sm">Assumir</Button>
            <Button size="sm" variant="secondary">
              Ver
            </Button>
          </div>
        </div>
      </div>
      <div className="space-y-3 border-t border-[var(--color-border)] p-4 text-sm">
        <Bubble isOwnMessage={false}>Oi! Não consigo emitir a nota fiscal.</Bubble>
        <Bubble isOwnMessage>Já estou verificando, um instante.</Bubble>
      </div>
      <MessageBar />
    </>
  );
}

function MessageBar() {
  return (
    <div className="flex gap-2 border-t border-[var(--color-border)] p-4">
      <div className="flex h-10 flex-1 items-center rounded-lg border border-[var(--color-border)] px-3 text-sm text-[var(--color-muted-foreground)]">
        Digite sua mensagem...
      </div>
      <Button>Enviar</Button>
    </div>
  );
}
