"use client";

import {
  startTransition,
  useActionState,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { Button, Input, Label } from "@empresa/ui";

import { INITIAL_ACTION_STATE } from "@/lib/shared/action-state";
import { updateThemeAction } from "@/lib/tenants/actions";
import {
  BUBBLE_STYLES,
  CHAT_BACKGROUNDS,
  TENANT_FONTS,
  THEME_DEFAULTS,
  type TenantFont,
} from "@/lib/tenants/theme-options";
import type { TenantTheme } from "@/lib/tenants/types";

import { ColorField } from "./color-field";
import { LogoField } from "./logo-field";
import { OptionGroup } from "./option-group";
import { ThemePreview } from "./theme-preview";

interface ThemeEditorFormProps {
  currentName: string;
  currentTheme: TenantTheme;
}

export function ThemeEditorForm({ currentName, currentTheme }: ThemeEditorFormProps) {
  const [state, formAction, isPending] = useActionState(updateThemeAction, INITIAL_ACTION_STATE);

  // Rascunho: alimenta a pré-visualização em tempo real
  const [companyName, setCompanyName] = useState(currentName);
  const [draft, setDraft] = useState({
    ...currentTheme,
    font: currentTheme.font ?? THEME_DEFAULTS.font,
    chatBackground: currentTheme.chatBackground ?? THEME_DEFAULTS.chatBackground,
    bubbleStyle: currentTheme.bubbleStyle ?? THEME_DEFAULTS.bubbleStyle,
  });
  const [logoFileKey, setLogoFileKey] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const updateDraft = (change: Partial<typeof draft>) =>
    setDraft((current) => ({ ...current, ...change }));

  // onSubmit em vez de `action`: o React limparia os campos após salvar
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <form onSubmit={handleSubmit} className="space-y-6">
        <EditorSection title="Identidade">
          <div className="space-y-2">
            <Label htmlFor="companyName">Nome da Empresa</Label>
            <Input
              id="companyName"
              name="companyName"
              type="text"
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              placeholder="Nome da empresa"
              required
              error={!!state.fieldErrors.companyName}
              aria-describedby={state.fieldErrors.companyName ? "companyName-error" : undefined}
            />
            {state.fieldErrors.companyName && (
              <p id="companyName-error" className="text-xs text-[var(--color-destructive)]">
                {state.fieldErrors.companyName[0]}
              </p>
            )}
          </div>

          <LogoField
            companyName={companyName}
            logoUrl={draft.logoUrl}
            error={state.fieldErrors.logoFileKey?.[0]}
            onChange={({ previewUrl, fileKey }) => {
              updateDraft({ logoUrl: previewUrl });
              setLogoFileKey(fileKey);
            }}
            onUploadingChange={setUploadingLogo}
          />
        </EditorSection>

        <EditorSection title="Aparência">
          <ColorField
            value={draft.primaryColor}
            error={state.fieldErrors.primaryColor?.[0]}
            onChange={(primaryColor) => updateDraft({ primaryColor })}
          />

          <div className="space-y-2">
            <Label htmlFor="borderRadius">
              Curvatura das Bordas:{" "}
              <span className="font-mono text-[var(--color-muted-foreground)]">
                {draft.borderRadius}px
              </span>
            </Label>
            <input
              id="borderRadius"
              name="borderRadius"
              type="range"
              min="0"
              max="24"
              step="1"
              value={draft.borderRadius}
              onChange={(event) => updateDraft({ borderRadius: Number(event.target.value) })}
              className="w-full accent-[var(--color-primary-text)]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="font">Fonte</Label>
            <select
              id="font"
              name="font"
              value={draft.font}
              onChange={(event) => updateDraft({ font: event.target.value as TenantFont })}
              className="flex h-10 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:ring-offset-2"
            >
              {Object.entries(TENANT_FONTS).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </EditorSection>

        <EditorSection title="Chat">
          <OptionGroup
            legend="Fundo do chat"
            hint="Só o cliente vê"
            name="chatBackground"
            options={CHAT_BACKGROUNDS}
            value={draft.chatBackground}
            onChange={(chatBackground) => updateDraft({ chatBackground })}
          />
          <OptionGroup
            legend="Estilo da bolha"
            name="bubbleStyle"
            options={BUBBLE_STYLES}
            value={draft.bubbleStyle}
            onChange={(bubbleStyle) => updateDraft({ bubbleStyle })}
          />
        </EditorSection>

        {state.error && (
          <div
            role="alert"
            className="rounded border border-[var(--color-destructive)] bg-[var(--color-destructive-muted)] p-3 text-sm text-[var(--color-destructive)]"
          >
            {state.error}
          </div>
        )}
        {state.success && !isPending && (
          <div
            role="status"
            className="rounded border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            Tema salvo com sucesso!
          </div>
        )}

        <input type="hidden" name="logoFileKey" value={logoFileKey} />
        <Button type="submit" className="w-full" disabled={isPending || uploadingLogo}>
          {isPending ? "Salvando..." : "Salvar Configurações"}
        </Button>
      </form>

      <ThemePreview companyName={companyName} theme={draft} />
    </div>
  );
}

function EditorSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-6 shadow-card">
      <h2 className="text-base font-semibold text-[var(--color-foreground)]">{title}</h2>
      {children}
    </section>
  );
}
