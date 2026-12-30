export interface AuthActionState {
  success: boolean;
  error?: string;
  fieldErrors?: Partial<Record<"email" | "password", string[]>>;
  redirectTo?: string;
}

export async function logoutAction(): Promise<void> {}

export async function loginAction(
  _prev: AuthActionState,
  _formData: FormData,
): Promise<AuthActionState> {
  return { success: false, error: "Credenciais inválidas" };
}
