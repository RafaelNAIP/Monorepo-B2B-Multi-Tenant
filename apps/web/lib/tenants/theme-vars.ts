import {
  mixColors,
  nearestAccessibleColor,
  readableTextOn,
} from "@/lib/shared/contrast";

import { DEFAULT_PRIMARY_COLOR } from "./constants";
import type { TenantTheme } from "./types";

export type TenantCssVars = Record<`--${string}`, string>;

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
/** --color-muted: a superfície clara mais escura em que a marca aparece como texto. */
const MUTED_SURFACE = "#f1f5f9";

/**
 * Converte o tema do tenant em CSS custom properties.
 * Fonte única: usada pelo layout do tenant e pelo Storybook.
 */
export function themeToCssVars(theme: TenantTheme): TenantCssVars {
  const primary = HEX_COLOR.test(theme.primaryColor) ? theme.primaryColor : DEFAULT_PRIMARY_COLOR;
  const foreground = readableTextOn(primary);

  return {
    "--color-primary": primary,
    "--color-primary-foreground": foreground,
    // O hover se afasta da cor do texto, então o contraste nunca piora
    "--color-primary-hover": mixColors(
      primary,
      foreground === "#ffffff" ? "#000000" : "#ffffff",
      0.12,
    ),
    "--color-primary-text": nearestAccessibleColor(primary, MUTED_SURFACE),
    "--color-primary-muted": mixColors(primary, "#ffffff", 0.92),
    "--tenant-radius": `${theme.borderRadius}px`,
  };
}
