import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getSupabaseServerClient } from "@/server/db/supabase";

export const SESSION_COOKIE_NAME = "ia_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days

export type SessionAccount = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
};

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "dev-only-session-secret"
  );
}

function signPayload(payload: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
}

function encodeSession(accountId: string, exp: number): string {
  const payload = `${accountId}.${exp}`;
  return `${payload}.${signPayload(payload)}`;
}

function decodeSession(
  value: string
): { accountId: string; exp: number } | null {
  const parts = value.split(".");
  if (parts.length !== 3) return null;

  const [accountId, expRaw, signature] = parts;
  if (!accountId || !expRaw || !signature) return null;

  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp <= Date.now() / 1000) return null;

  const payload = `${accountId}.${expRaw}`;
  const expected = signPayload(payload);

  try {
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }

  return { accountId, exp };
}

export async function createSessionCookie(accountId: string): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, encodeSession(accountId, exp), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionAccountId(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  const decoded = decodeSession(raw);
  return decoded?.accountId ?? null;
}

export async function getCurrentAccount(): Promise<SessionAccount | null> {
  const accountId = await getSessionAccountId();
  if (!accountId) return null;

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("accounts")
    .select("id, first_name, last_name, email, active")
    .eq("id", accountId)
    .maybeSingle();

  if (error || !data || data.active !== true) {
    return null;
  }

  return {
    id: data.id as string,
    firstName: data.first_name as string,
    lastName: data.last_name as string,
    email: data.email as string,
  };
}

export class AuthRequiredError extends Error {
  constructor(message = "Autenticação necessária.") {
    super(message);
    this.name = "AuthRequiredError";
  }
}

export async function requireAccount(): Promise<SessionAccount> {
  const account = await getCurrentAccount();
  if (!account) {
    throw new AuthRequiredError();
  }
  return account;
}
