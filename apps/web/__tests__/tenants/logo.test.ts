import { describe, expect, it } from "vitest";

import { buildLogoUrl, getLogoKey } from "@/lib/tenants/logo";

const KEY = "507f1f77bcf86cd799439011/novo/a1b2.png";

describe("URL do logo enviado", () => {
  it("converte a chave em caminho público e volta", () => {
    expect(buildLogoUrl(KEY)).toBe(`/api/logo/${KEY}`);
    expect(getLogoKey(buildLogoUrl(KEY))).toBe(KEY);
  });

  it("não trata URL externa como arquivo nosso", () => {
    expect(getLogoKey("https://cdn.com/api/logo/x/novo/a.png")).toBeNull();
    expect(getLogoKey("")).toBeNull();
  });
});
