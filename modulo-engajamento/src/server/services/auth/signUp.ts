import bcrypt from "bcrypt";
import { nanoid } from "nanoid";
import { getSupabaseServerClient } from "@/server/db/supabase";
import {
  signUpSchema,
  type SignUpInput,
} from "@/lib/validation/signUp";

function getSaltRounds(): number {
  const raw = process.env.BCRYPT_SALT_ROUNDS;
  if (!raw) return 12;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 10 || n > 14) return 12;
  return n;
}

export class SignUpError extends Error {
  code: "BAD_REQUEST" | "CONFLICT" | "INTERNAL";

  constructor(
    code: "BAD_REQUEST" | "CONFLICT" | "INTERNAL",
    message: string
  ) {
    super(message);
    this.code = code;
  }
}

export async function signUp(input: SignUpInput): Promise<{ ok: true }> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    const msg =
      parsed.error.issues[0]?.message ?? "Dados inválidos.";
    throw new SignUpError("BAD_REQUEST", msg);
  }

  const { firstName, lastName, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const supabase = getSupabaseServerClient();

  const { data: existing, error: selectError } = await supabase
    .from("accounts")
    .select("id")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (selectError) {
    throw new SignUpError("INTERNAL", "Erro ao verificar email.");
  }

  if (existing) {
    throw new SignUpError("CONFLICT", "Este email já está cadastrado.");
  }

  const saltRounds = getSaltRounds();
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const { error: insertError } = await supabase.from("accounts").insert({
    id: nanoid(),
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    email: normalizedEmail,
    password_hash: passwordHash,
    active: true,
  });

  if (insertError) {
    if (insertError.code === "23505") {
      throw new SignUpError("CONFLICT", "Este email já está cadastrado.");
    }
    throw new SignUpError("INTERNAL", "Erro ao criar conta.");
  }

  return { ok: true };
}
