/** Logo é exibido pequeno em toda página: limite menor que o dos anexos. */
export const MAX_LOGO_SIZE = 2 * 1024 * 1024; // 2 MB

const LOGO_PATH = "/api/logo/";

/** Endereço público do logo enviado pelo editor (gravado em theme.logoUrl). */
export function buildLogoUrl(fileKey: string): string {
  return `${LOGO_PATH}${fileKey}`;
}

/** Chave do arquivo no R2; null quando o logo é uma URL externa. */
export function getLogoKey(logoUrl: string): string | null {
  return logoUrl.startsWith(LOGO_PATH) ? logoUrl.slice(LOGO_PATH.length) : null;
}
