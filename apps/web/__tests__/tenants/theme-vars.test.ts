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
  it("aplica a cor do tenant ao token global", () => {
    expect(themeToCssVars(theme)["--color-primary"]).toBe("#059669");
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

      expect(contrastRatio(foreground, primaryColor)).toBeGreaterThanOrEqual(AA_TEXT_CONTRAST);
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

  it("usa a cor padrão quando o banco tem uma cor inválida", () => {
    expect(themeToCssVars({ ...theme, primaryColor: "verde" })["--color-primary"]).toBe(
      DEFAULT_PRIMARY_COLOR,
    );
  });
});
