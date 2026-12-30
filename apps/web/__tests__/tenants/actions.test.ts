import { describe, it, expect, beforeEach, vi } from "vitest";

import { prismaMock, resetPrismaMocks } from "../helpers/mock-prisma";
import { makeFormData } from "../helpers/form-data";
import { mockRequireSession, resetAuthMocks } from "../helpers/mock-auth";

vi.mock("@empresa/db", () => ({ prisma: prismaMock }));
vi.mock("@empresa/auth", () => ({
  requireSession: (...args: unknown[]) => mockRequireSession(...args),
}));

const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath: (path: string) => revalidatePath(path) }));

import { updateThemeAction } from "../../lib/tenants/actions";
import { INITIAL_ACTION_STATE } from "../../lib/shared/action-state";

const initialState = INITIAL_ACTION_STATE;

beforeEach(() => {
  resetPrismaMocks();
  resetAuthMocks();
  revalidatePath.mockClear();
});

describe("updateThemeAction", () => {
  // tenantId NÃO vai no FormData — vem da sessão (mockAdminSession.tenantId = "t_01")
  const validData = {
    companyName: "Empresa Atualizada",
    primaryColor: "#10b981",
    borderRadius: "12",
    font: "lora",
    chatBackground: "dots",
    bubbleStyle: "tail",
  };

  beforeEach(() => {
    prismaMock.tenant.findUnique.mockResolvedValue({
      id: "t_01",
      theme: { logoUrl: "https://example.com/newlogo.png" },
    });
  });

  it("atualiza tema com dados válidos", async () => {
    prismaMock.tenant.update.mockResolvedValue({
      id: "t_01",
      name: "Empresa Atualizada",
      slug: "demo",
      subscription: "active",
      theme: {
        primaryColor: "#10b981",
        borderRadius: 12,
        logoUrl: "https://example.com/newlogo.png",
      },
      createdAt: new Date(),
    });

    const fd = makeFormData(validData);
    const result = await updateThemeAction(initialState, fd);

    expect(result.success).toBe(true);
    expect(result.error).toBeNull();
    expect(result.fieldErrors).toEqual({});
  });

  it("atualiza a tela após salvar, e não quando os dados são inválidos", async () => {
    prismaMock.tenant.update.mockResolvedValue({ id: "t_01" });

    await updateThemeAction(initialState, makeFormData({ ...validData, primaryColor: "verde" }));
    expect(revalidatePath).not.toHaveBeenCalled();

    await updateThemeAction(initialState, makeFormData(validData));
    expect(revalidatePath).toHaveBeenCalledWith("/demo/admin/tema");
  });

  it("persiste as alterações via Prisma após sucesso", async () => {
    prismaMock.tenant.update.mockResolvedValue({
      id: "t_01",
      name: "Empresa Atualizada",
      slug: "demo",
      subscription: "active",
      theme: {
        primaryColor: "#10b981",
        borderRadius: 12,
        logoUrl: "https://example.com/newlogo.png",
      },
      createdAt: new Date(),
    });

    const fd = makeFormData(validData);
    await updateThemeAction(initialState, fd);

    expect(prismaMock.tenant.update).toHaveBeenCalledWith({
      where: { id: "t_01" },
      data: {
        name: "Empresa Atualizada",
        theme: {
          primaryColor: "#10b981",
          borderRadius: 12,
          logoUrl: "https://example.com/newlogo.png",
          font: "lora",
          chatBackground: "dots",
          bubbleStyle: "tail",
        },
      },
    });
  });

  it("retorna erro para cor inválida", async () => {
    const fd = makeFormData({
      ...validData,
      primaryColor: "vermelho",
    });
    const result = await updateThemeAction(initialState, fd);

    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
    expect(result.fieldErrors.primaryColor).toBeDefined();
  });

  it("retorna erro para nome da empresa muito curto", async () => {
    const fd = makeFormData({
      ...validData,
      companyName: "A",
    });
    const result = await updateThemeAction(initialState, fd);

    expect(result.success).toBe(false);
    expect(result.fieldErrors.companyName).toBeDefined();
  });

  it("retorna erro para borderRadius fora do range", async () => {
    const fd = makeFormData({
      ...validData,
      borderRadius: "30",
    });
    const result = await updateThemeAction(initialState, fd);

    expect(result.success).toBe(false);
    expect(result.fieldErrors.borderRadius).toBeDefined();
  });

  it("aponta o campo do logo quando o arquivo enviado não é aceito", async () => {
    prismaMock.attachment.findFirst.mockResolvedValue(null);

    const fd = makeFormData({ ...validData, logoFileKey: "t_02/novo/alheio.png" });
    const result = await updateThemeAction(initialState, fd);

    expect(result.success).toBe(false);
    expect(result.fieldErrors.logoFileKey).toBeDefined();
    expect(prismaMock.tenant.update).not.toHaveBeenCalled();
  });

  it("retorna erro para tenant inexistente", async () => {
    prismaMock.tenant.findUnique.mockResolvedValue(null);

    const result = await updateThemeAction(initialState, makeFormData(validData));

    expect(result.success).toBe(false);
    expect(result.error).toContain("não encontrado");
  });

  it("retorna erro quando não há sessão autenticada", async () => {
    mockRequireSession.mockResolvedValue({
      ok: false,
      errorState: {
        success: false,
        error: "Sessão expirada ou inválida. Faça login novamente.",
        fieldErrors: {},
      },
    });

    const fd = makeFormData(validData);
    const result = await updateThemeAction(initialState, fd);

    expect(result.success).toBe(false);
    expect(result.error).toContain("Sessão expirada");
    expect(prismaMock.tenant.update).not.toHaveBeenCalled();
  });
});
