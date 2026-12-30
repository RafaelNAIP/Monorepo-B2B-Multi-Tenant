import type { ActionState } from "@/lib/shared/action-state";

export async function updateThemeAction(
  _prev: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return { success: true, error: null, fieldErrors: {} };
}
