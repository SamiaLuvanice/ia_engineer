import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, router } from "./trpc";
import { signUp, SignUpError } from "@/server/services/auth/signUp";
import { signIn, SignInError } from "@/server/services/auth/signIn";
import { signOut } from "@/server/services/auth/signOut";
import { getCurrentAccount } from "@/server/services/auth/session";
import { createProduct } from "@/server/services/products/createProduct";
import {
  listProducts,
  ProductsError,
} from "@/server/services/products/listProducts";
import { getProductById } from "@/server/services/products/getProductById";
import { createFeedback } from "@/server/services/feedback/createFeedback";
import {
  FeedbackError,
  listFeedbacksByProduct,
} from "@/server/services/feedback/listFeedbacksByProduct";
import { summarizeProductFeedbacks } from "@/server/services/products/summarizeProductFeedbacks";
import {
  createProductSchema,
  listProductsSchema,
} from "@/lib/validation/product";
import {
  createFeedbackSchema,
  listFeedbacksSchema,
} from "@/lib/validation/feedback";
import { signInSchema } from "@/lib/validation/signIn";

function mapProductsError(err: unknown): never {
  if (err instanceof ProductsError) {
    if (err.code === "BAD_REQUEST") {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: err.message,
      });
    }
    if (err.code === "NOT_FOUND") {
      throw new TRPCError({
        code: "NOT_FOUND",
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

function mapFeedbackError(err: unknown): never {
  if (err instanceof FeedbackError) {
    if (err.code === "BAD_REQUEST") {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: err.message,
      });
    }
    if (err.code === "UNAUTHORIZED") {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: err.message,
      });
    }
    if (err.code === "NOT_FOUND") {
      throw new TRPCError({
        code: "NOT_FOUND",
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
    signIn: publicProcedure.input(signInSchema).mutation(async ({ input }) => {
      try {
        return await signIn(input);
      } catch (err) {
        if (err instanceof SignInError) {
          if (err.code === "BAD_REQUEST") {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: err.message,
            });
          }
          if (err.code === "UNAUTHORIZED") {
            throw new TRPCError({
              code: "UNAUTHORIZED",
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
    signOut: publicProcedure.mutation(async () => {
      return signOut();
    }),
    me: publicProcedure.query(async () => {
      return getCurrentAccount();
    }),
  }),
  products: router({
    list: publicProcedure
      .input(listProductsSchema)
      .query(async ({ input }) => {
        try {
          return await listProducts(input);
        } catch (err) {
          mapProductsError(err);
        }
      }),
    create: publicProcedure
      .input(createProductSchema)
      .mutation(async ({ input }) => {
        try {
          return await createProduct(input);
        } catch (err) {
          mapProductsError(err);
        }
      }),
  }),
  feedback: router({
    getProduct: publicProcedure
      .input(z.object({ id: z.string().min(1) }))
      .query(async ({ input }) => {
        try {
          return await getProductById(input.id);
        } catch (err) {
          mapProductsError(err);
        }
      }),
    list: publicProcedure
      .input(listFeedbacksSchema)
      .query(async ({ input }) => {
        try {
          return await listFeedbacksByProduct(input);
        } catch (err) {
          mapFeedbackError(err);
        }
      }),
    create: publicProcedure
      .input(createFeedbackSchema)
      .mutation(async ({ input }) => {
        try {
          return await createFeedback(input);
        } catch (err) {
          mapFeedbackError(err);
        }
      }),
    aiSummary: publicProcedure
      .input(
        z.object({
          productId: z.string().min(1),
          force: z.boolean().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          return await summarizeProductFeedbacks(input.productId, {
            force: input.force,
          });
        } catch (err) {
          mapProductsError(err);
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
