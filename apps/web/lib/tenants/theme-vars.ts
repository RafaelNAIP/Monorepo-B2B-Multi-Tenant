import type { TenantTheme } from "./types";

export type TenantCssVars = Record<`--${string}`, string>;

/**
 * Converte o tema do tenant em CSS custom properties.
 * Fonte única: usada pelo layout do tenant e pelo Storybook.
 */
export function themeToCssVars(theme: TenantTheme): TenantCssVars {
  return {
    "--tenant-primary": theme.primaryColor,
    "--tenant-radius": `${theme.borderRadius}px`,
    "--tenant-logo": `url(${theme.logoUrl})`,
    "--color-primary": theme.primaryColor,
  };
}
