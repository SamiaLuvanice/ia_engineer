import { clearSessionCookie } from "@/server/services/auth/session";

export async function signOut(): Promise<{ ok: true }> {
  await clearSessionCookie();
  return { ok: true };
}
