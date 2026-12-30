import {
  AA_TEXT_CONTRAST,
  accessibleFill,
  contrastRatio,
  nearestAccessibleColor,
} from "@/lib/shared/contrast";

export interface ContrastNotice {
  level: "ok" | "adjusted" | "low";
  /** Contraste entre a cor e o branco, ex.: "3,76:1" */
  ratio: string;
  message: string;
  /** Tom mais próximo sem nenhum aviso; null quando a cor já passa */
  suggestion: string | null;
}

/** Trunca em vez de arredondar: 4,496 não pode aparecer como 4,50. */
function formatRatio(ratio: number): string {
  return `${(Math.floor(ratio * 100) / 100).toFixed(2).replace(".", ",")}:1`;
}

/** Avalia a cor da marca. É só informativo: o tenant pode salvar qualquer cor. */
export function getContrastNotice(color: string): ContrastNotice {
  const value = contrastRatio(color, "#ffffff");
  const ratio = formatRatio(value);

  if (value >= AA_TEXT_CONTRAST) {
    return {
      level: "ok",
      ratio,
      message: "Passa no mínimo de acessibilidade (4,5:1).",
      suggestion: null,
    };
  }

  const suggestion = nearestAccessibleColor(color, "#ffffff");
  if (accessibleFill(color).text === "#ffffff") {
    return {
      level: "adjusted",
      ratio,
      message:
        "Abaixo do mínimo de 4,5:1. Botões e bolhas usam um tom um pouco mais escuro para o texto branco ficar legível.",
      suggestion,
    };
  }
  return {
    level: "low",
    ratio,
    message:
      "Cor clara: o texto sobre ela fica escuro, e botões e detalhes se destacam pouco do fundo branco.",
    suggestion,
  };
}
