"use client";

import {
  startTransition,
  useActionState,
  useState,
  type FormEvent,
} from "react";

import { Button, Input, Label } from "@empresa/ui";

import type { TenantTheme } from "@/lib/tenants/types";
import { updateThemeAction } from "@/lib/tenants/actions";
import { INITIAL_ACTION_STATE } from "@/lib/shared/action-state";
import {
  BUBBLE_STYLES,
  CHAT_BACKGROUNDS,
  TENANT_FONTS,
  THEME_DEFAULTS,
  type TenantFont,
} from "@/lib/tenants/theme-options";

import { OptionGroup } from "./option-group";
import { ThemePreview } from "./theme-preview";

interface ThemeEditorFormProps {
  currentName: string;
  currentTheme: TenantTheme;
}

export function ThemeEditorForm({
  currentName,
  currentTheme,
}: ThemeEditorFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateThemeAction,
    INITIAL_ACTION_STATE
  );

  // Rascunho dos campos visuais: alimenta a pré-visualização em tempo real
  const [draft, setDraft] = useState({
    ...currentTheme,
    font: currentTheme.font ?? THEME_DEFAULTS.font,
    chatBackground: currentTheme.chatBackground ?? THEME_DEFAULTS.chatBackground,
    bubbleStyle: currentTheme.bubbleStyle ?? THEME_DEFAULTS.bubbleStyle,
  });

  // onSubmit em vez de `action`: o React limparia os campos após salvar
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* ── Formulário ── */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Mensagem de sucesso */}
        {state.success && (
          <div
            role="status"
            className="rounded border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300"
          >
            Tema salvo com sucesso!
          </div>
        )}

        {/* Erro global */}
        {state.error && (
          <div
            role="alert"
            className="rounded border border-[var(--color-destructive)] bg-[var(--color-destructive-muted)] p-3 text-sm text-[var(--color-destructive)]"
          >
            {state.error}
          </div>
        )}

        {/* Nome da empresa */}
        <div className="space-y-2">
          <Label htmlFor="companyName">Nome da Empresa</Label>
          <Input
            id="companyName"
            name="companyName"
            type="text"
            defaultValue={currentName}
            placeholder="Nome da empresa"
            required
            error={!!state.fieldErrors?.companyName}
            aria-describedby={
              state.fieldErrors?.companyName ? "companyName-error" : undefined
            }
          />
          {state.fieldErrors?.companyName && (
            <p
              id="companyName-error"
              className="text-xs text-[var(--color-destructive)]"
            >
              {state.fieldErrors.companyName[0]}
            </p>
          )}
        </div>

        {/* Cor primária */}
        <div className="space-y-2">
          <Label htmlFor="primaryColor">Cor Primária</Label>
          <div className="flex items-center gap-3">
            <input
              id="primaryColor"
              name="primaryColor"
              type="color"
              value={draft.primaryColor}
              onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
              className="h-10 w-14 cursor-pointer rounded border border-[var(--color-border)] bg-transparent p-1"
              aria-describedby={
                state.fieldErrors?.primaryColor
                  ? "primaryColor-error"
                  : undefined
              }
            />
            <Input
              type="text"
              value={draft.primaryColor}
              className="w-32 font-mono text-sm"
              aria-label="Código da cor primária"
              readOnly
              tabIndex={-1}
            />
          </div>
          {state.fieldErrors?.primaryColor && (
            <p
              id="primaryColor-error"
              className="text-xs text-[var(--color-destructive)]"
            >
              {state.fieldErrors.primaryColor[0]}
            </p>
          )}
        </div>

        {/* Curvatura das bordas */}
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
            onChange={(e) => setDraft({ ...draft, borderRadius: Number(e.target.value) })}
            className="w-full accent-[var(--color-primary-text)]"
            aria-describedby={
              state.fieldErrors?.borderRadius
                ? "borderRadius-error"
                : undefined
            }
          />
          <div className="flex justify-between text-xs text-[var(--color-muted-foreground)]">
            <span>0px</span>
            <span>24px</span>
          </div>
          {state.fieldErrors?.borderRadius && (
            <p
              id="borderRadius-error"
              className="text-xs text-[var(--color-destructive)]"
            >
              {state.fieldErrors.borderRadius[0]}
            </p>
          )}
        </div>

        {/* Fonte */}
        <div className="space-y-2">
          <Label htmlFor="font">Fonte</Label>
          <select
            id="font"
            name="font"
            value={draft.font}
            onChange={(e) => setDraft({ ...draft, font: e.target.value as TenantFont })}
            className="flex h-10 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:ring-offset-2"
          >
            {Object.entries(TENANT_FONTS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <OptionGroup
          legend="Fundo do chat"
          hint="Só o cliente vê"
          name="chatBackground"
          options={CHAT_BACKGROUNDS}
          value={draft.chatBackground}
          onChange={(chatBackground) => setDraft({ ...draft, chatBackground })}
        />

        <OptionGroup
          legend="Estilo da bolha"
          name="bubbleStyle"
          options={BUBBLE_STYLES}
          value={draft.bubbleStyle}
          onChange={(bubbleStyle) => setDraft({ ...draft, bubbleStyle })}
        />

        {/* URL do logo */}
        <div className="space-y-2">
          <Label htmlFor="logoUrl">URL do Logo</Label>
          <Input
            id="logoUrl"
            name="logoUrl"
            type="url"
            defaultValue={currentTheme.logoUrl}
            placeholder="https://exemplo.com/logo.png"
            required
            error={!!state.fieldErrors?.logoUrl}
            aria-describedby={
              state.fieldErrors?.logoUrl ? "logoUrl-error" : undefined
            }
          />
          {state.fieldErrors?.logoUrl && (
            <p
              id="logoUrl-error"
              className="text-xs text-[var(--color-destructive)]"
            >
              {state.fieldErrors.logoUrl[0]}
            </p>
          )}
        </div>

        {/* Submit */}
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Salvando..." : "Salvar Configurações"}
        </Button>
      </form>

      <ThemePreview theme={draft} />
    </div>
  );
}
