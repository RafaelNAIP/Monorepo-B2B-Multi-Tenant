"use client";

import { useEffect, useRef, useState } from "react";

interface BrandLogoProps {
  name: string;
  logoUrl: string;
}

function getInitials(name: string): string {
  const words = name.match(/[\p{L}\p{N}]+/gu) ?? [];
  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/** Logo do tenant; mostra as iniciais quando não há imagem ou ela não carrega. */
export function BrandLogo({ name, logoUrl }: BrandLogoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // A imagem pode falhar antes da hidratação, quando onError ainda não existe
  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete) image.decode?.().catch(() => setFailedUrl(logoUrl));
  }, [logoUrl]);

  const label = `Logo da ${name}`;

  if (!logoUrl || failedUrl === logoUrl) {
    return (
      <span
        role="img"
        aria-label={label}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)] text-sm font-bold text-[var(--color-primary-foreground)]"
      >
        {getInitials(name)}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- domínio do logo é livre por tenant
    <img
      ref={imageRef}
      src={logoUrl}
      alt={label}
      onError={() => setFailedUrl(logoUrl)}
      className="h-10 w-auto max-w-[9rem] shrink-0 rounded object-contain"
    />
  );
}
