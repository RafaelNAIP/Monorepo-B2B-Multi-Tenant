import { describe, it, expect, beforeEach, vi } from "vitest";

import { prismaMock, resetPrismaMocks } from "../helpers/mock-prisma";

vi.mock("@empresa/db", () => ({ prisma: prismaMock }));

import {
  getAllTenants,
  getTenantBySlug,
  getTenantById,
  updateTenantTheme,
} from "../../lib/tenants/data";

// ─── Fixtures ────────────────────────────────────────────────────────

const MOCK_TENANTS = [
  {
    id: "t_01",
    name: "Demo Corp",
    slug: "demo",
    subscription: "active",
    theme: {
      primaryColor: "#2563eb",
      borderRadius: 8,
      logoUrl: "https://via.placeholder.com/150",
    },
    createdAt: new Date("2024-09-01T10:00:00Z"),
  },
  {
    id: "t_02",
    name: "Acme Inc",
    slug: "acme",
    subscription: "trial",
    theme: {
      primaryColor: "#dc2626",
      borderRadius: 12,
      logoUrl: "https://via.placeholder.com/150/dc2626",
    },
    createdAt: new Date("2024-09-15T14:00:00Z"),
  },
  {
    id: "t_03",
    name: "Empresa Teste",
    slug: "teste",
    subscription: "inactive",
    theme: {
      primaryColor: "#2563eb",
      borderRadius: 8,
      logoUrl: "https://via.placeholder.com/150",
    },
    createdAt: new Date("2024-10-01T08:00:00Z"),
  },
];

beforeEach(() => {
  resetPrismaMocks();
});

// ─── getAllTenants ───────────────────────────────────────────────────

describe("getAllTenants", () => {
  it("retorna todos os tenants cadastrados", async () => {
    prismaMock.tenant.findMany.mockResolvedValue(MOCK_TENANTS);

    const tenants = await getAllTenants();
    expect(tenants.length).toBe(3);
    expect(prismaMock.tenant.findMany).toHaveBeenCalledOnce();
  });

});

// ─── getTenantBySlug ────────────────────────────────────────────────

describe("getTenantBySlug", () => {
  it("encontra tenant pelo slug", async () => {
    prismaMock.tenant.findUnique.mockResolvedValue(MOCK_TENANTS[0]);

    const tenant = await getTenantBySlug("demo");
    expect(tenant).toBeDefined();
    expect(tenant!.slug).toBe("demo");
    expect(tenant!.name).toBe("Demo Corp");
    expect(prismaMock.tenant.findUnique).toHaveBeenCalledWith({
      where: { slug: "demo" },
    });
  });

  it("retorna null para slug inexistente", async () => {
    prismaMock.tenant.findUnique.mockResolvedValue(null);

    const tenant = await getTenantBySlug("naoexiste");
    expect(tenant).toBeNull();
  });
});

// ─── getTenantById ──────────────────────────────────────────────────

describe("getTenantById", () => {
  it("encontra tenant pelo ID", async () => {
    prismaMock.tenant.findUnique.mockResolvedValue(MOCK_TENANTS[0]);

    const tenant = await getTenantById("t_01");
    expect(tenant).toBeDefined();
    expect(tenant!.id).toBe("t_01");
    expect(prismaMock.tenant.findUnique).toHaveBeenCalledWith({
      where: { id: "t_01" },
    });
  });

  it("retorna null para ID inexistente", async () => {
    prismaMock.tenant.findUnique.mockResolvedValue(null);

    const tenant = await getTenantById("t_99");
    expect(tenant).toBeNull();
  });
});

// ─── updateTenantTheme ──────────────────────────────────────────────

describe("updateTenantTheme", () => {
  const TENANT = "507f1f77bcf86cd799439011";
  const NEW_KEY = `${TENANT}/novo/novo.png`;
  const OLD_KEY = `${TENANT}/novo/antigo.png`;
  const update = {
    companyName: "Nova Empresa",
    theme: {
      primaryColor: "#10b981",
      borderRadius: 16,
      font: "lora",
      chatBackground: "dots",
      bubbleStyle: "tail",
    },
  } as const;

  /** Banco mínimo com estado, para verificar o resultado e não as chamadas. */
  function setup(logoUrl: string, attachment: Record<string, unknown> = {}) {
    const tenant = { id: TENANT, name: "Antiga", theme: { logoUrl } };
    const attachments = [
      { fileKey: OLD_KEY, tenantId: TENANT, status: "completed", fileSize: 100 },
      { fileKey: NEW_KEY, tenantId: TENANT, status: "pending", fileSize: 100, ...attachment },
    ];
    const matches = (row: Record<string, unknown>, where: Record<string, unknown>) =>
      Object.entries(where).every(([key, value]) => row[key] === value);

    prismaMock.tenant.findUnique.mockImplementation(async ({ where }) =>
      where.id === TENANT ? tenant : null,
    );
    prismaMock.tenant.update.mockImplementation(async ({ data }) => Object.assign(tenant, data));
    prismaMock.attachment.findFirst.mockImplementation(
      async ({ where }) => attachments.find((row) => matches(row, where)) ?? null,
    );
    prismaMock.attachment.updateMany.mockImplementation(async ({ where, data }) => {
      const rows = attachments.filter((row) => matches(row, where));
      rows.forEach((row) => Object.assign(row, data));
      return { count: rows.length };
    });
    return { tenant, attachments };
  }

  it("grava o tema e mantém o logo quando não há arquivo novo", async () => {
    const { tenant } = setup("https://cdn.com/logo.png");

    expect(await updateTenantTheme(TENANT, update)).toBe("saved");
    expect(tenant).toMatchObject({
      name: "Nova Empresa",
      theme: { ...update.theme, logoUrl: "https://cdn.com/logo.png" },
    });
  });

  it("troca o logo, confirma o arquivo novo e libera o antigo para limpeza", async () => {
    const { tenant, attachments } = setup(`/api/logo/${OLD_KEY}`);

    expect(await updateTenantTheme(TENANT, { ...update, logoFileKey: NEW_KEY })).toBe("saved");
    expect(tenant.theme.logoUrl).toBe(`/api/logo/${NEW_KEY}`);
    expect(attachments.map((row) => row.status)).toEqual(["pending", "completed"]);
  });

  it("aceita salvar de novo com o mesmo arquivo já em uso", async () => {
    const { tenant, attachments } = setup(`/api/logo/${NEW_KEY}`, { status: "completed" });

    expect(await updateTenantTheme(TENANT, { ...update, logoFileKey: NEW_KEY })).toBe("saved");
    expect(tenant.theme.logoUrl).toBe(`/api/logo/${NEW_KEY}`);
    expect(attachments[1]!.status).toBe("completed");
  });

  it.each([
    ["de outro tenant", { tenantId: "507f1f77bcf86cd799439022" }],
    ["já usado em um chamado", { status: "completed" }],
    ["ligado a um chamado", { ticketId: "507f191e810c19729de860ea" }],
    ["maior que o limite", { fileSize: 2 * 1024 * 1024 + 1 }],
  ])("recusa arquivo %s e não altera nada", async (_caso, attachment) => {
    const { tenant } = setup("https://cdn.com/logo.png", attachment);

    expect(await updateTenantTheme(TENANT, { ...update, logoFileKey: NEW_KEY })).toBe(
      "invalid_logo",
    );
    expect(tenant).toMatchObject({ name: "Antiga", theme: { logoUrl: "https://cdn.com/logo.png" } });
  });

  it("avisa quando o tenant não existe e propaga falha do banco", async () => {
    setup("");
    expect(await updateTenantTheme("507f1f77bcf86cd799439099", update)).toBe("not_found");

    prismaMock.tenant.update.mockRejectedValue(new Error("conexão perdida"));
    await expect(updateTenantTheme(TENANT, update)).rejects.toThrow("conexão perdida");
  });
});
