import { z } from "zod";

import {
  BUBBLE_STYLES,
  CHAT_BACKGROUNDS,
  TENANT_FONTS,
  type BubbleStyle,
  type ChatBackground,
  type TenantFont,
} from "./theme-options";

function optionOf<T extends string>(options: Record<T, unknown>, message: string) {
  return z.enum(Object.keys(options) as [T, ...T[]], { errorMap: () => ({ message }) });
}

export const tenantThemeSchema = z.object({
  companyName: z
    .string()
    .min(2, "Nome da empresa deve ter ao menos 2 caracteres")
    .max(100, "Nome da empresa deve ter no máximo 100 caracteres")
    .trim(),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Cor deve estar no formato hexadecimal (#RRGGBB)"),
  borderRadius: z
    .number()
    .min(0, "Curvatura mínima é 0px")
    .max(24, "Curvatura máxima é 24px"),
  // Vazio ou ausente = manter o logo atual
  logoFileKey: z
    .string()
    .max(200, "Arquivo de logo inválido")
    .optional()
    .transform((key) => key || undefined),
  font: optionOf<TenantFont>(TENANT_FONTS, "Selecione uma fonte"),
  chatBackground: optionOf<ChatBackground>(CHAT_BACKGROUNDS, "Selecione um fundo para o chat"),
  bubbleStyle: optionOf<BubbleStyle>(BUBBLE_STYLES, "Selecione um estilo de bolha"),
});
