"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { Button } from "@empresa/ui";

import { BrandLogo } from "@/components/shared/brand-logo";
import { ACCEPTED_MIME_TYPES, uploadFiles } from "@/lib/attachments/client";
import { isAllowedMimeType } from "@/lib/storage/constants";
import { MAX_LOGO_SIZE } from "@/lib/tenants/logo";

interface LogoFieldProps {
  companyName: string;
  logoUrl: string;
  /** Erro devolvido pelo servidor ao salvar */
  error?: string;
  onChange: (logo: { previewUrl: string; fileKey: string }) => void;
  onUploadingChange: (uploading: boolean) => void;
  /** Permite trocar a função de upload (testes) */
  upload?: (files: File[]) => Promise<{ fileKey: string }[]>;
}

function validate(file: File): string | null {
  if (!isAllowedMimeType(file.type)) return "Use uma imagem PNG, JPG ou WebP.";
  if (file.size > MAX_LOGO_SIZE) return "O logo deve ter no máximo 2 MB.";
  return null;
}

/** Envia o logo ao R2 na hora; ele só passa a valer quando o tema é salvo. */
export function LogoField({
  companyName,
  logoUrl,
  error: serverError,
  onChange,
  onUploadingChange,
  upload = uploadFiles,
}: LogoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  // Libera a prévia local quando ela é trocada ou o editor fecha
  useEffect(() => {
    if (objectUrl) return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  function updateUploading(value: boolean) {
    setUploading(value);
    onUploadingChange(value);
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const invalid = validate(file);
    setError(invalid);
    if (invalid) return;

    updateUploading(true);
    try {
      const [uploaded] = await upload([file]);
      if (!uploaded) throw new Error("Não foi possível enviar o logo.");
      const previewUrl = URL.createObjectURL(file);
      setObjectUrl(previewUrl);
      onChange({ previewUrl, fileKey: uploaded.fileKey });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível enviar o logo.");
    } finally {
      updateUploading(false);
    }
  }

  const message = error ?? serverError;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-[var(--color-foreground)]">Logo</p>
      <div className="flex flex-wrap items-center gap-4">
        <BrandLogo name={companyName} logoUrl={logoUrl} />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? "Enviando..." : "Trocar logo"}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_MIME_TYPES}
          aria-label="Enviar novo logo"
          tabIndex={-1}
          className="sr-only"
          // Permite escolher o mesmo arquivo de novo
          onClick={(event) => {
            event.currentTarget.value = "";
          }}
          onChange={handleFile}
        />
      </div>
      <p className="text-xs text-[var(--color-muted-foreground)]">PNG, JPG ou WebP de até 2 MB.</p>
      {message && (
        <p role="alert" className="text-xs text-[var(--color-destructive)]">
          {message}
        </p>
      )}
    </div>
  );
}
