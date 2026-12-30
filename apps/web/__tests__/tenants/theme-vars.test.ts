import { describe, expect, it } from "vitest";

import { AA_TEXT_CONTRAST, contrastRatio } from "@/lib/shared/contrast";
import { DEFAULT_PRIMARY_COLOR } from "@/lib/tenants/constants";
import { themeToCssVars } from "@/lib/tenants/theme-vars";

const theme = {
  primaryColor: "#059669",
  borderRadius: 12,
  logoUrl: "https://exemplo.com/logo.png",
};
const MUTED_SURFACE = "#f1f5f9";

describe("themeToCssVars", () => {
  it("mantém a cor exata da marca em --color-brand", () => {
    expect(themeToCssVars(theme)["--color-brand"]).toBe("#059669");
  });

  it("escurece de leve o fundo para manter texto branco em tons médios", () => {
    const vars = themeToCssVars(theme);
    expect(vars["--color-primary-foreground"]).toBe("#ffffff");
    expect(contrastRatio("#ffffff", vars["--color-primary"]!)).toBeLessThan(4.8);
  });

  it("não altera cores escuras o bastante nem cores claras", () => {
    expect(themeToCssVars({ ...theme, primaryColor: "#2563eb" })).toMatchObject({
      "--color-primary": "#2563eb",
      "--color-primary-foreground": "#ffffff",
    });
    expect(themeToCssVars({ ...theme, primaryColor: "#facc15" })).toMatchObject({
      "--color-primary": "#facc15",
      "--color-primary-foreground": "#0f172a",
    });
  });

  it("converte a curvatura para pixels, inclusive zero", () => {
    expect(themeToCssVars(theme)["--tenant-radius"]).toBe("12px");
    expect(themeToCssVars({ ...theme, borderRadius: 0 })["--tenant-radius"]).toBe("0px");
  });

  it.each(["#2563EB", "#059669", "#FACC15", "#7a7a7a", "#ffffff", "#000000"])(
    "mantém texto legível em toda combinação derivada de %s",
    (primaryColor) => {
      const vars = themeToCssVars({ ...theme, primaryColor });
      const foreground = vars["--color-primary-foreground"]!;

      expect(contrastRatio(foreground, vars["--color-primary"]!)).toBeGreaterThanOrEqual(AA_TEXT_CONTRAST);
      expect(contrastRatio(foreground, vars["--color-primary-hover"]!)).toBeGreaterThanOrEqual(
        AA_TEXT_CONTRAST,
      );
      expect(contrastRatio(vars["--color-primary-text"]!, "#ffffff")).toBeGreaterThanOrEqual(
        AA_TEXT_CONTRAST,
      );
      expect(contrastRatio(vars["--color-primary-text"]!, MUTED_SURFACE)).toBeGreaterThanOrEqual(
        AA_TEXT_CONTRAST,
      );
      expect(contrastRatio("#0f172a", vars["--color-primary-muted"]!)).toBeGreaterThanOrEqual(
        AA_TEXT_CONTRAST,
      );
    },
  );

  it("usa os padrões quando o tenant ainda não tem fonte, fundo e bolha", () => {
    const explicit = { font: "system", chatBackground: "plain", bubbleStyle: "rounded" } as const;
    const defaults = themeToCssVars({ ...theme, ...explicit });

    expect(themeToCssVars(theme)).toEqual(defaults);
    expect(themeToCssVars({ ...theme, font: null, chatBackground: null, bubbleStyle: null })).toEqual(
      defaults,
    );
  });

  it("aplica a fonte escolhida com fallback do sistema", () => {
    const font = themeToCssVars({ ...theme, font: "lora" })["--tenant-font"];
    expect(font).toMatch(/^"Lora Variable", .*serif$/);
  });

  it("só desenha padrão nos fundos com padrão", () => {
    const pattern = (chatBackground: "plain" | "tint" | "dots" | "grid") =>
      themeToCssVars({ ...theme, chatBackground })["--chat-pattern"];

    expect(pattern("plain")).toBe("none");
    expect(pattern("tint")).toBe("none");
    expect(pattern("dots")).toContain("radial-gradient");
    expect(pattern("grid")).toContain("linear-gradient");
  });

  it("destaca a bolha recebida quando o fundo do chat tem cor", () => {
    const bubble = (chatBackground: "plain" | "tint") =>
      themeToCssVars({ ...theme, chatBackground })["--chat-bubble-on-canvas"];

    expect(bubble("plain")).toBe(MUTED_SURFACE);
    expect(bubble("tint")).toBe("#ffffff");
  });

  it("espelha a cauda da bolha entre mensagem própria e recebida", () => {
    const vars = themeToCssVars({ ...theme, bubbleStyle: "tail" });
    expect(vars["--chat-bubble-radius-own"]).toBe("16px 16px 4px 16px");
    expect(vars["--chat-bubble-radius-other"]).toBe("16px 16px 16px 4px");
  });

  it("usa a cor padrão quando o banco tem uma cor inválida", () => {
    expect(themeToCssVars({ ...theme, primaryColor: "verde" })["--color-primary"]).toBe(
      DEFAULT_PRIMARY_COLOR,
    );
  });
});
