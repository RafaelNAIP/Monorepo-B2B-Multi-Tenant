import { describe, expect, it } from "vitest";

import { AA_TEXT_CONTRAST, contrastRatio } from "@/lib/shared/contrast";
import { getContrastNotice } from "@/lib/tenants/contrast-notice";

describe("getContrastNotice", () => {
  it("aprova cor que já passa com texto branco, sem sugerir outra", () => {
    const notice = getContrastNotice("#2563eb");
    expect(notice).toMatchObject({ level: "ok", ratio: "5,16:1", suggestion: null });
  });

  it("avisa do ajuste automático em tons médios", () => {
    const notice = getContrastNotice("#059669");
    expect(notice.level).toBe("adjusted");
    expect(notice.ratio).toBe("3,76:1");
  });

  it("alerta sobre cores claras", () => {
    const notice = getContrastNotice("#facc15");
    expect(notice.level).toBe("low");
    expect(notice.ratio).toBe("1,53:1");
  });

  it.each(["#059669", "#facc15", "#ffffff", "#f97316"])(
    "sugere para %s um tom que resolve o aviso",
    (color) => {
      const { suggestion } = getContrastNotice(color);
      expect(contrastRatio(suggestion!, "#ffffff")).toBeGreaterThanOrEqual(AA_TEXT_CONTRAST);
      expect(getContrastNotice(suggestion!).level).toBe("ok");
    },
  );

  it("arredonda para baixo, para não anunciar 4,5 em cor que reprova", () => {
    // #767777 dá 4,49...:1
    const notice = getContrastNotice("#777777");
    expect(notice.level).toBe("adjusted");
    expect(notice.ratio).toBe("4,47:1");
  });
});
