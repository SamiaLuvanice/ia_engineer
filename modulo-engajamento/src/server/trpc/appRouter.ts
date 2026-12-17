import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, router } from "./trpc";
import { signUp, SignUpError } from "@/server/services/auth/signUp";

export const appRouter = router({
  auth: router({
    signUp: publicProcedure
      .input(
        z.object({
          firstName: z.string(),
          lastName: z.string(),
          email: z.string(),
          password: z.string(),
          confirmPassword: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          return await signUp(input);
        } catch (err) {
          if (err instanceof SignUpError) {
            if (err.code === "BAD_REQUEST") {
              throw new TRPCError({
                code: "BAD_REQUEST",
                message: err.message,
              });
            }
            if (err.code === "CONFLICT") {
              throw new TRPCError({
                code: "CONFLICT",
                message: err.message,
              });
            }
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: err.message,
            });
          }
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro interno.",
          });
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
