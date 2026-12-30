import { describe, expect, it } from "vitest";

import { themeToCssVars } from "@/lib/tenants/theme-vars";

const theme = {
  primaryColor: "#059669",
  borderRadius: 12,
  logoUrl: "https://exemplo.com/logo.png",
};

describe("themeToCssVars", () => {
  it("aplica a cor do tenant tanto no token do tenant quanto no token global", () => {
    const vars = themeToCssVars(theme);

    expect(vars["--tenant-primary"]).toBe("#059669");
    expect(vars["--color-primary"]).toBe("#059669");
  });

  it("converte a curvatura para pixels, inclusive zero", () => {
    expect(themeToCssVars(theme)["--tenant-radius"]).toBe("12px");
    expect(themeToCssVars({ ...theme, borderRadius: 0 })["--tenant-radius"]).toBe("0px");
  });

  it("expõe o logo como url() de CSS", () => {
    expect(themeToCssVars(theme)["--tenant-logo"]).toBe("url(https://exemplo.com/logo.png)");
  });
});
