"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@empresa/auth";
import {
  validationErrorState,
  type ActionState,
} from "@/lib/shared/action-state";

import { tenantThemeSchema } from "./schemas";
import { updateTenantTheme } from "./data";

export async function updateThemeAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const result = await requireSession({ role: "admin" });
  if (!result.ok) return result.errorState;
  const { session } = result;

  const raw = {
    companyName: formData.get("companyName") as string,
    primaryColor: formData.get("primaryColor") as string,
    borderRadius: Number(formData.get("borderRadius")),
    logoFileKey: formData.get("logoFileKey") ?? undefined,
    font: formData.get("font"),
    chatBackground: formData.get("chatBackground"),
    bubbleStyle: formData.get("bubbleStyle"),
  };

  const parsed = tenantThemeSchema.safeParse(raw);

  if (!parsed.success) {
    return validationErrorState(parsed.error);
  }

  // tenantId vem da sessão, nunca do FormData
  const { companyName, logoFileKey, ...theme } = parsed.data;
  const status = await updateTenantTheme(session.tenantId, { companyName, theme, logoFileKey });

  if (status === "invalid_logo") {
    return {
      success: false,
      error: null,
      fieldErrors: { logoFileKey: ["Não foi possível usar este arquivo. Envie o logo de novo."] },
    };
  }

  if (status === "not_found") {
    return {
      success: false,
      error: "Tenant não encontrado.",
      fieldErrors: {},
    };
  }

  // Reenvia a tela atual já com o layout no tema novo
  revalidatePath(`/${session.tenantSlug}/admin/tema`);

  return {
    success: true,
    error: null,
    fieldErrors: {},
  };
}
