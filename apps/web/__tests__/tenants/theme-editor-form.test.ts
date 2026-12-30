// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { updateThemeAction } = vi.hoisted(() => ({ updateThemeAction: vi.fn() }));
vi.mock("@/lib/tenants/actions", () => ({ updateThemeAction }));

import { ThemeEditorForm } from "@/app/(tenant)/[tenantSlug]/admin/tema/theme-editor-form";

beforeEach(() => {
  updateThemeAction.mockReset();
  updateThemeAction.mockResolvedValue({ success: true, error: null, fieldErrors: {} });
  render(
    createElement(ThemeEditorForm, {
      currentName: "Acme Inc",
      currentTheme: { primaryColor: "#059669", borderRadius: 12, logoUrl: "https://a.com/l.png" },
    }),
  );
});
afterEach(cleanup);

const preview = () => screen.getByRole("region", { name: "Pré-visualização" });
const cssVar = (name: string) => preview().style.getPropertyValue(name);

describe("ThemeEditorForm", () => {
  it("começa nos padrões quando o tenant ainda não escolheu fonte, fundo e bolha", () => {
    expect(screen.getByLabelText<HTMLSelectElement>("Fonte").value).toBe("system");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Liso" }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Redonda" }).checked).toBe(true);
  });

  it("reflete as escolhas na pré-visualização antes de salvar", () => {
    fireEvent.change(screen.getByLabelText("Fonte"), { target: { value: "lora" } });
    fireEvent.click(screen.getByRole("radio", { name: "Pontos" }));
    fireEvent.click(screen.getByRole("radio", { name: "Com cauda" }));

    expect(cssVar("--tenant-font")).toContain("Lora");
    expect(cssVar("--chat-pattern")).toContain("radial-gradient");
    expect(cssVar("--chat-bubble-radius-own")).toBe("16px 16px 4px 16px");
    expect(updateThemeAction).not.toHaveBeenCalled();
  });

  it("aceita o código da cor digitado e ignora código incompleto", () => {
    const hex = screen.getByLabelText<HTMLInputElement>("Código da cor primária");

    fireEvent.change(hex, { target: { value: "#2563e" } });
    expect(cssVar("--color-brand")).toBe("#059669");

    fireEvent.change(hex, { target: { value: "#2563eb" } });
    expect(cssVar("--color-brand")).toBe("#2563eb");
    expect(screen.getByLabelText<HTMLInputElement>("Cor Primária").value).toBe("#2563eb");
  });

  it("avisa do contraste, aplica a sugestão e não impede salvar", async () => {
    const hex = screen.getByLabelText<HTMLInputElement>("Código da cor primária");
    fireEvent.change(hex, { target: { value: "#facc15" } });
    expect(screen.getByTestId("contrast-notice").textContent).toContain("1,53:1");

    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Salvar Configurações" });
    expect(save.disabled).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: /^Usar #/ }));
    expect(hex.value).not.toBe("#facc15");
    expect(screen.getByTestId("contrast-notice").textContent).toContain("Passa");
    expect(screen.queryByRole("button", { name: /^Usar #/ })).toBeNull();
  });

  it("alterna a prévia entre cliente e admin", () => {
    expect(preview().querySelector(".chat-canvas")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Admin" }));
    expect(preview().querySelector(".chat-canvas")).toBeNull();
    expect(preview().textContent).toContain("Painel Admin");
  });

  it("envia as escolhas e as mantém na tela depois de salvar", async () => {
    fireEvent.change(screen.getByLabelText("Nome da Empresa"), { target: { value: "Acme Nova" } });
    fireEvent.change(screen.getByLabelText("Fonte"), { target: { value: "nunito" } });
    fireEvent.click(screen.getByRole("radio", { name: "Grade" }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar Configurações" }));

    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("salvo"));

    const formData = updateThemeAction.mock.calls[0]![1] as FormData;
    expect(Object.fromEntries(formData)).toEqual({
      companyName: "Acme Nova",
      primaryColor: "#059669",
      borderRadius: "12",
      logoFileKey: "",
      font: "nunito",
      chatBackground: "grid",
      bubbleStyle: "rounded",
    });
    expect(screen.getByLabelText<HTMLInputElement>("Nome da Empresa").value).toBe("Acme Nova");
    expect(screen.getByLabelText<HTMLSelectElement>("Fonte").value).toBe("nunito");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Grade" }).checked).toBe(true);
  });
});
