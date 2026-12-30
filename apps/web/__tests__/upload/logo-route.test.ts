import { beforeEach, describe, expect, it, vi } from "vitest";

import { prismaMock, resetPrismaMocks } from "../helpers/mock-prisma";

vi.mock("@empresa/db", () => ({ prisma: prismaMock }));

const presignMock = vi.fn();
vi.mock("@/lib/storage/presign", () => ({
  getPresignedImageUrl: (fileKey: string) => presignMock(fileKey),
}));
const isR2ConfiguredMock = vi.fn(() => true);
vi.mock("@/lib/storage/client", () => ({ isR2Configured: () => isR2ConfiguredMock() }));

import { GET } from "@/app/api/logo/[...fileKey]/route";

const TENANT = "507f1f77bcf86cd799439011";
const LOGO = `${TENANT}/novo/logo.png`;
const OTHER_FILE = `${TENANT}/novo/print-confidencial.png`;

const get = (fileKey: string) =>
  GET(new Request(`http://localhost/api/logo/${fileKey}`), {
    params: Promise.resolve({ fileKey: fileKey.split("/") }),
  });

beforeEach(() => {
  resetPrismaMocks();
  presignMock.mockReset().mockResolvedValue("https://r2.test/signed");
  isR2ConfiguredMock.mockReturnValue(true);
  prismaMock.tenant.findUnique.mockImplementation(async ({ where }) =>
    where.id === TENANT ? { id: TENANT, theme: { logoUrl: `/api/logo/${LOGO}` } } : null,
  );
});

describe("GET /api/logo/[...fileKey]", () => {
  it("entrega o logo em uso sem exigir sessão (tela de login)", async () => {
    const response = await get(LOGO);
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe("https://r2.test/signed");
    expect(presignMock).toHaveBeenCalledWith(LOGO);
  });

  it("não expõe outros arquivos do tenant", async () => {
    const response = await get(OTHER_FILE);
    expect(response.status).toBe(404);
    expect(presignMock).not.toHaveBeenCalled();
  });

  it.each([
    ["tenant inexistente", "507f1f77bcf86cd799439099/novo/logo.png"],
    ["chave com id malformado", "abc/novo/logo.png"],
    ["chave incompleta", TENANT],
  ])("responde 404 para %s", async (_caso, key) => {
    expect((await get(key)).status).toBe(404);
    expect(presignMock).not.toHaveBeenCalled();
  });

  it("não consulta o banco com id malformado (o Prisma lançaria erro)", async () => {
    await get("abc/novo/logo.png");
    expect(prismaMock.tenant.findUnique).not.toHaveBeenCalled();
  });

  it("responde 503 quando o R2 não está configurado", async () => {
    isR2ConfiguredMock.mockReturnValue(false);
    expect((await get(LOGO)).status).toBe(503);
  });
});
