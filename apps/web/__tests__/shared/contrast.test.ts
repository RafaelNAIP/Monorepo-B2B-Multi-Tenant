import { describe, expect, it } from "vitest";

import {
  AA_TEXT_CONTRAST,
  contrastRatio,
  mixColors,
  nearestAccessibleColor,
  readableTextOn,
} from "@/lib/shared/contrast";

describe("contrastRatio", () => {
  it("segue a fórmula da WCAG nos extremos e em valor conhecido", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#2563eb", "#2563eb")).toBe(1);
    expect(contrastRatio("#ffffff", "#059669")).toBeCloseTo(3.77, 2);
  });

  it("não depende da ordem nem de maiúsculas", () => {
    expect(contrastRatio("#FACC15", "#0F172A")).toBe(contrastRatio("#0f172a", "#facc15"));
  });
});

describe("readableTextOn", () => {
  it("mantém branco quando ele já passa e usa tinta escura quando não passa", () => {
    expect(readableTextOn("#2563eb")).toBe("#ffffff");
    expect(readableTextOn("#059669")).toBe("#0f172a");
    expect(readableTextOn("#facc15")).toBe("#0f172a");
  });

  it("atinge AA para qualquer cor de marca", () => {
    const steps = ["00", "22", "44", "66", "77", "88", "aa", "cc", "ff"];
    for (const r of steps) {
      for (const g of steps) {
        for (const b of steps) {
          const color = `#${r}${g}${b}`;
          expect(contrastRatio(readableTextOn(color), color)).toBeGreaterThanOrEqual(
            AA_TEXT_CONTRAST,
          );
        }
      }
    }
    // Cinza médio: nem branco nem a tinta padrão passam; só o preto
    expect(readableTextOn("#767676")).not.toBe(readableTextOn("#7a7a7a"));
    expect(readableTextOn("#7a7a7a")).toBe("#000000");
  });
});

describe("mixColors", () => {
  it("interpola entre as duas cores", () => {
    expect(mixColors("#000000", "#ffffff", 0)).toBe("#000000");
    expect(mixColors("#000000", "#ffffff", 1)).toBe("#ffffff");
    expect(mixColors("#000000", "#ffffff", 0.5)).toBe("#808080");
  });
});

describe("nearestAccessibleColor", () => {
  it("não altera uma cor que já passa", () => {
    expect(nearestAccessibleColor("#2563eb", "#ffffff")).toBe("#2563eb");
  });

  it("escurece só o necessário sobre fundo claro", () => {
    const result = nearestAccessibleColor("#facc15", "#ffffff");
    expect(contrastRatio(result, "#ffffff")).toBeGreaterThanOrEqual(AA_TEXT_CONTRAST);
    expect(contrastRatio(result, "#ffffff")).toBeLessThan(5);
  });

  it("clareia sobre fundo escuro", () => {
    const result = nearestAccessibleColor("#1e3a8a", "#0f172a");
    expect(contrastRatio(result, "#0f172a")).toBeGreaterThanOrEqual(AA_TEXT_CONTRAST);
  });
});
