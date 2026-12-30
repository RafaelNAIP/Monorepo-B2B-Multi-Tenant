// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LogoField } from "@/app/(tenant)/[tenantSlug]/admin/tema/logo-field";
import { MAX_LOGO_SIZE } from "@/lib/tenants/logo";

const upload = vi.fn();
const onChange = vi.fn();
const onUploadingChange = vi.fn();

function png(size = 10): File {
  const file = new File(["x"], "logo.png", { type: "image/png" });
  Object.defineProperty(file, "size", { value: size });
  return file;
}
const choose = (file: File) =>
  fireEvent.change(screen.getByLabelText("Enviar novo logo"), { target: { files: [file] } });

beforeEach(() => {
  vi.stubGlobal(
    "URL",
    Object.assign(URL, { createObjectURL: () => "blob:novo", revokeObjectURL: vi.fn() }),
  );
  upload.mockReset().mockResolvedValue([{ fileKey: "t/novo/a.png" }]);
  onChange.mockReset();
  onUploadingChange.mockReset();
  render(
    createElement(LogoField, {
      companyName: "Acme",
      logoUrl: "https://a.com/l.png",
      onChange,
      onUploadingChange,
      upload,
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("LogoField", () => {
  it("envia o arquivo e devolve a prévia local e a chave", async () => {
    choose(png());
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith({ previewUrl: "blob:novo", fileKey: "t/novo/a.png" }),
    );
    expect(onUploadingChange.mock.calls).toEqual([[true], [false]]);
  });

  it("recusa arquivo grande ou de outro tipo sem enviar", async () => {
    choose(png(MAX_LOGO_SIZE + 1));
    expect(screen.getByRole("alert").textContent).toContain("2 MB");

    choose(new File(["x"], "logo.svg", { type: "image/svg+xml" }));
    expect(screen.getByRole("alert").textContent).toContain("PNG, JPG ou WebP");
    expect(upload).not.toHaveBeenCalled();
  });

  it("mostra o erro do envio e mantém o logo atual", async () => {
    upload.mockRejectedValue(new Error("Upload indisponível"));
    await act(async () => void choose(png()));
    expect(screen.getByRole("alert").textContent).toContain("Upload indisponível");
    expect(onChange).not.toHaveBeenCalled();
    expect(onUploadingChange).toHaveBeenLastCalledWith(false);
  });
});
