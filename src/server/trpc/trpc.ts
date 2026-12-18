import { initTRPC } from "@trpc/server";
import type { SessionAccount } from "@/server/services/auth/session";

export type TrpcContext = {
  account: SessionAccount | null;
};

export const t = initTRPC.context<TrpcContext>().create();
export const router = t.router;
export const publicProcedure = t.procedure;
