import { isR2Configured } from "@/lib/storage/client";
import { getTenantIdFromKey } from "@/lib/storage/keys";
import { getPresignedImageUrl } from "@/lib/storage/presign";
import { getTenantById } from "@/lib/tenants/data";
import { getLogoKey } from "@/lib/tenants/logo";

const OBJECT_ID = /^[0-9a-f]{24}$/i;

function errorJson(error: string, status: number) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Logo do tenant. Pública, porque aparece no login e no chat por link; por isso
 * só entrega o arquivo que é o logo em uso, nunca outro anexo do tenant.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ fileKey: string[] }> },
) {
  if (!isR2Configured()) return errorJson("Armazenamento não configurado", 503);

  const fileKey = (await params).fileKey.join("/");
  const tenantId = getTenantIdFromKey(fileKey);
  if (!tenantId || !OBJECT_ID.test(tenantId)) return errorJson("Logo não encontrado", 404);

  const tenant = await getTenantById(tenantId);
  if (!tenant || getLogoKey(tenant.theme.logoUrl) !== fileKey) {
    return errorJson("Logo não encontrado", 404);
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: await getPresignedImageUrl(fileKey),
      // Bem menor que a validade da URL assinada (1 h)
      "Cache-Control": "public, max-age=300",
    },
  });
}
