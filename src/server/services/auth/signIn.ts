import bcrypt from "bcrypt";
import {
  createSessionCookie,
  type SessionAccount,
} from "@/server/services/auth/session";
import { getSupabaseServerClient } from "@/server/db/supabase";
import { signInSchema, type SignInInput } from "@/lib/validation/signIn";

export class SignInError extends Error {
  code: "BAD_REQUEST" | "UNAUTHORIZED" | "INTERNAL";

  constructor(
    code: "BAD_REQUEST" | "UNAUTHORIZED" | "INTERNAL",
    message: string
  ) {
    super(message);
    this.code = code;
  }
}

export async function signIn(
  input: SignInInput
): Promise<{ ok: true; account: SessionAccount }> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    const msg =
      parsed.error.issues[0]?.message ?? "Dados inválidos.";
    throw new SignInError("BAD_REQUEST", msg);
  }

  const email = parsed.data.email.toLowerCase();
  const { password } = parsed.data;
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("accounts")
    .select("id, first_name, last_name, email, password_hash, active")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    throw new SignInError("INTERNAL", "Erro ao autenticar.");
  }

  if (!data || data.active !== true) {
    throw new SignInError("UNAUTHORIZED", "Email ou senha inválidos.");
  }

  const match = await bcrypt.compare(
    password,
    data.password_hash as string
  );

  if (!match) {
    throw new SignInError("UNAUTHORIZED", "Email ou senha inválidos.");
  }

  const account: SessionAccount = {
    id: data.id as string,
    firstName: data.first_name as string,
    lastName: data.last_name as string,
    email: data.email as string,
  };

  await createSessionCookie(account.id);

  return { ok: true, account };
}
