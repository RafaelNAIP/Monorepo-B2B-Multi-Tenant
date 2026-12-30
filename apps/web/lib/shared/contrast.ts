/** Contraste mínimo de texto normal na WCAG 2.1 AA (critério 1.4.3). */
export const AA_TEXT_CONTRAST = 4.5;

const WHITE = "#ffffff";
const INK = "#0f172a";
const BLACK = "#000000";

type Rgb = [number, number, number];

function toRgb(hex: string): Rgb {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as Rgb;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razão de contraste da WCAG entre duas cores #RRGGBB (de 1 a 21). */
export function contrastRatio(a: string, b: string): number {
  const [first, second] = [relativeLuminance(a), relativeLuminance(b)];
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** Mistura `target` em `color`; amount vai de 0 (só color) a 1 (só target). */
export function mixColors(color: string, target: string, amount: number): string {
  const to = toRgb(target);
  const channels = toRgb(color).map((from, index) =>
    Math.round(from + (to[index]! - from) * amount)
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${channels.join("")}`;
}

/**
 * Cor de texto para usar sobre `background`. Sempre atinge AA: quando branco e a
 * tinta padrão falham (tons médios), o preto passa.
 */
export function readableTextOn(background: string): string {
  return (
    [WHITE, INK].find((text) => contrastRatio(text, background) >= AA_TEXT_CONTRAST) ?? BLACK
  );
}

/** Tom mais próximo de `color` que atinge AA como texto sobre `background`. */
export function nearestAccessibleColor(color: string, background: string): string {
  const target = readableTextOn(background);
  for (let step = 0; step < 100; step += 1) {
    const candidate = mixColors(color, target, step / 100);
    if (contrastRatio(candidate, background) >= AA_TEXT_CONTRAST) return candidate;
  }
  return target;
}

/** Abaixo disso, manter texto branco exigiria descaracterizar a cor. */
const MIN_CONTRAST_TO_KEEP_WHITE = 3;

/**
 * Fundo e texto para usar a cor da marca como preenchimento. Em tons médios,
 * escurece a cor só o necessário para o branco passar; cores claras ficam
 * intactas e recebem texto escuro.
 */
export function accessibleFill(color: string): { fill: string; text: string } {
  if (contrastRatio(WHITE, color) >= MIN_CONTRAST_TO_KEEP_WHITE) {
    return { fill: nearestAccessibleColor(color, WHITE), text: WHITE };
  }
  return { fill: color, text: readableTextOn(color) };
}
