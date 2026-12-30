"use client";

import { useState } from "react";

import { Button, Input, Label } from "@empresa/ui";

import { getContrastNotice, type ContrastNotice } from "@/lib/tenants/contrast-notice";

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const NOTICE_STYLE: Record<ContrastNotice["level"], string> = {
  ok: "border-emerald-200 bg-emerald-50 text-emerald-800",
  adjusted: "border-amber-300 bg-amber-50 text-amber-900",
  low: "border-amber-300 bg-amber-50 text-amber-900",
};

interface ColorFieldProps {
  value: string;
  error?: string;
  onChange: (color: string) => void;
}

/** Cor da marca com aviso de contraste. O aviso orienta, mas não bloqueia. */
export function ColorField({ value, error, onChange }: ColorFieldProps) {
  // Texto em edição; null = mostrar a cor aplicada
  const [typed, setTyped] = useState<string | null>(null);
  const isIncomplete = typed !== null && !HEX_COLOR.test(typed);
  const notice = getContrastNotice(value);

  function handleTyping(text: string) {
    setTyped(text);
    if (HEX_COLOR.test(text)) onChange(text.toLowerCase());
  }

  function apply(color: string) {
    setTyped(null);
    onChange(color);
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="primaryColor">Cor Primária</Label>
      <div className="flex items-center gap-3">
        <input
          id="primaryColor"
          name="primaryColor"
          type="color"
          value={value.toLowerCase()}
          onChange={(event) => apply(event.target.value)}
          className="h-10 w-14 cursor-pointer rounded border border-[var(--color-border)] bg-transparent p-1"
        />
        <Input
          type="text"
          value={typed ?? value}
          onChange={(event) => handleTyping(event.target.value)}
          onBlur={() => setTyped(null)}
          maxLength={7}
          spellCheck={false}
          error={isIncomplete}
          className="w-32 font-mono text-sm"
          aria-label="Código da cor primária"
        />
      </div>
      {error && (
        <p role="alert" className="text-xs text-[var(--color-destructive)]">
          {error}
        </p>
      )}

      <div
        data-testid="contrast-notice"
        className={`rounded-md border p-3 text-sm ${NOTICE_STYLE[notice.level]}`}
      >
        <p aria-live="polite">
          <strong className="font-semibold">Contraste com branco: {notice.ratio}.</strong>{" "}
          {notice.message}
        </p>
        {notice.suggestion && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-2 gap-2"
            onClick={() => apply(notice.suggestion!)}
          >
            <span
              aria-hidden="true"
              className="h-4 w-4 rounded-full"
              style={{ backgroundColor: notice.suggestion }}
            />
            Usar {notice.suggestion}
          </Button>
        )}
      </div>
    </div>
  );
}
