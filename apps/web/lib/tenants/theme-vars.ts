import { accessibleFill, mixColors, nearestAccessibleColor } from "@/lib/shared/contrast";

import { DEFAULT_PRIMARY_COLOR } from "./constants";
import {
  TENANT_FONTS,
  THEME_DEFAULTS,
  type BubbleStyle,
  type ChatBackground,
} from "./theme-options";
import type { TenantTheme } from "./types";

export type TenantCssVars = Record<`--${string}`, string>;

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
/** --color-muted: a superfície clara mais escura em que a marca aparece como texto. */
const MUTED_SURFACE = "#f1f5f9";

const BUBBLE_RADIUS: Record<BubbleStyle, { own: string; other: string }> = {
  rounded: { own: "16px", other: "16px" },
  tail: { own: "16px 16px 4px 16px", other: "16px 16px 16px 4px" },
  square: { own: "4px", other: "4px" },
};

function chatPattern(background: ChatBackground, color: string): string {
  switch (background) {
    case "dots":
      return `radial-gradient(${color} 1.5px, transparent 1.5px)`;
    case "grid":
      return `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;
    default:
      return "none";
  }
}

/**
 * Converte o tema do tenant em CSS custom properties.
 * Fonte única: usada pelo layout do tenant, pela prévia do editor e pelo Storybook.
 */
export function themeToCssVars(theme: TenantTheme): TenantCssVars {
  const brand = HEX_COLOR.test(theme.primaryColor) ? theme.primaryColor : DEFAULT_PRIMARY_COLOR;
  const { fill, text } = accessibleFill(brand);
  const brandMuted = mixColors(brand, "#ffffff", 0.92);

  const font = theme.font ?? THEME_DEFAULTS.font;
  const chatBackground = theme.chatBackground ?? THEME_DEFAULTS.chatBackground;
  const bubble = BUBBLE_RADIUS[theme.bubbleStyle ?? THEME_DEFAULTS.bubbleStyle];
  const isPlain = chatBackground === "plain";

  return {
    // Cor exata da marca, para detalhes sem texto por cima
    "--color-brand": brand,
    "--color-primary": fill,
    "--color-primary-foreground": text,
    // O hover se afasta da cor do texto, então o contraste nunca piora
    "--color-primary-hover": mixColors(fill, text === "#ffffff" ? "#000000" : "#ffffff", 0.12),
    "--color-primary-text": nearestAccessibleColor(brand, MUTED_SURFACE),
    "--color-primary-muted": brandMuted,
    "--tenant-radius": `${theme.borderRadius}px`,
    "--tenant-font": TENANT_FONTS[font].stack,
    "--chat-background": isPlain ? "#ffffff" : brandMuted,
    "--chat-pattern": chatPattern(chatBackground, mixColors(brand, "#ffffff", 0.8)),
    "--chat-bubble-on-canvas": isPlain ? MUTED_SURFACE : "#ffffff",
    "--chat-bubble-radius-own": bubble.own,
    "--chat-bubble-radius-other": bubble.other,
  };
}
