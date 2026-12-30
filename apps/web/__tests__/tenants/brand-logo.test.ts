// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { BrandLogo } from "@/components/shared/brand-logo";

afterEach(cleanup);

const renderLogo = (props: Partial<{ name: string; logoUrl: string }> = {}) =>
  render(createElement(BrandLogo, { name: "Acme Inc", logoUrl: "https://a.com/l.png", ...props }));

describe("BrandLogo", () => {
  it("mostra a imagem configurada pelo tenant", () => {
    renderLogo();
    const logo = screen.getByRole("img", { name: "Logo da Acme Inc" });
    expect(logo.getAttribute("src")).toBe("https://a.com/l.png");
  });

  it("cai para as iniciais quando a imagem não carrega", () => {
    renderLogo();
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("img", { name: "Logo da Acme Inc" }).textContent).toBe("AI");
  });

  it("usa as iniciais quando não há URL e ignora pontuação no nome", () => {
    renderLogo({ logoUrl: "", name: "  Solar (Energia) Norte " });
    expect(screen.getByRole("img").textContent).toBe("SE");
  });

  it("tenta de novo quando a URL muda", () => {
    const { rerender } = renderLogo();
    fireEvent.error(screen.getByRole("img"));
    rerender(createElement(BrandLogo, { name: "Acme Inc", logoUrl: "https://a.com/novo.png" }));
    expect(screen.getByRole("img").getAttribute("src")).toBe("https://a.com/novo.png");
  });
});
