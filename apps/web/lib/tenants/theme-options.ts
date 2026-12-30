/**
 * Opções fechadas de personalização. As chaves são gravadas no banco e precisam
 * bater com os enums do schema.prisma (há teste para isso).
 */

const SANS_FALLBACK =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/** Fonte nova: incluir também o import em app/fonts.ts. */
export const TENANT_FONTS = {
  system: { label: "Padrão do sistema", stack: SANS_FALLBACK },
  inter: { label: "Inter", stack: `"Inter Variable", ${SANS_FALLBACK}` },
  nunito: { label: "Nunito", stack: `"Nunito Variable", ${SANS_FALLBACK}` },
  source_sans: { label: "Source Sans", stack: `"Source Sans 3 Variable", ${SANS_FALLBACK}` },
  space_grotesk: { label: "Space Grotesk", stack: `"Space Grotesk Variable", ${SANS_FALLBACK}` },
  atkinson: {
    label: "Atkinson (alta legibilidade)",
    stack: `"Atkinson Hyperlegible Next Variable", ${SANS_FALLBACK}`,
  },
  lora: { label: "Lora (com serifa)", stack: '"Lora Variable", Georgia, serif' },
} as const;
export type TenantFont = keyof typeof TENANT_FONTS;

export const CHAT_BACKGROUNDS = {
  plain: "Liso",
  tint: "Tom da marca",
  dots: "Pontos",
  grid: "Grade",
} as const;
export type ChatBackground = keyof typeof CHAT_BACKGROUNDS;

export const BUBBLE_STYLES = {
  rounded: "Redonda",
  tail: "Com cauda",
  square: "Reta",
} as const;
export type BubbleStyle = keyof typeof BUBBLE_STYLES;

/** Tenants criados antes destas opções não têm os campos no banco. */
export const THEME_DEFAULTS = {
  font: "system",
  chatBackground: "plain",
  bubbleStyle: "rounded",
} as const satisfies {
  font: TenantFont;
  chatBackground: ChatBackground;
  bubbleStyle: BubbleStyle;
};
