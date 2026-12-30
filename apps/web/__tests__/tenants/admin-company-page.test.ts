import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { mockAdminSession, mockGetSession, resetAuthMocks } from "../helpers/mock-auth";
import { prismaMock, resetPrismaMocks } from "../helpers/mock-prisma";

vi.mock("@empresa/db", () => ({ prisma: prismaMock }));
vi.mock("@empresa/auth", () => ({ getSession: () => mockGetSession() }));
vi.mock("next/navigation", () => ({
  // Como no Next: redirect interrompe a renderização lançando
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

import AdminCompanyPage from "@/app/(tenant)/[tenantSlug]/admin/page";

const tenant = (id: string, slug: string, name: string) => ({
  id,
  slug,
  name,
  subscription: "active",
  theme: { primaryColor: "#2563eb", borderRadius: 8, logoUrl: "" },
  createdAt: new Date("2026-10-01T12:00:00Z"),
});
const TENANTS = [tenant("t_01", "demo", "Demo Corp"), tenant("t_02", "acme", "Acme Inc")];

const renderPage = async (tenantSlug = "demo") =>
  renderToStaticMarkup(await AdminCompanyPage({ params: Promise.resolve({ tenantSlug }) }));

beforeEach(() => {
  resetPrismaMocks();
  resetAuthMocks();
  prismaMock.tenant.findMany.mockResolvedValue(TENANTS);
  prismaMock.tenant.findUnique.mockImplementation(
    async ({ where }) => TENANTS.find(({ id }) => id === where.id) ?? null,
  );
});

describe("página da empresa no painel admin", () => {
  it("mostra a empresa da sessão e nenhuma outra", async () => {
    const html = await renderPage();
    expect(html).toContain("Demo Corp");
    expect(html).not.toContain("Acme");
  });

  it("usa a empresa da sessão mesmo com o slug de outra na URL", async () => {
    expect(await renderPage("acme")).not.toContain("Acme Inc");
  });

  it("não busca dados sem sessão ou para cliente", async () => {
    mockGetSession.mockResolvedValue(null);
    await expect(renderPage()).rejects.toThrow("redirect:/demo/auth");

    mockGetSession.mockResolvedValue({ ...mockAdminSession, role: "client" });
    await expect(renderPage()).rejects.toThrow("redirect:/demo/dashboard");

    expect(prismaMock.tenant.findUnique).not.toHaveBeenCalled();
    expect(prismaMock.tenant.findMany).not.toHaveBeenCalled();
  });
});
