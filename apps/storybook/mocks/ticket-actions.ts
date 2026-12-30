export interface AssignTicketActionState {
  success: boolean;
  error: string | null;
}

export async function assignTicketAction(
  _prev: AssignTicketActionState,
  _formData: FormData,
): Promise<AssignTicketActionState> {
  return { success: true, error: null };
}
