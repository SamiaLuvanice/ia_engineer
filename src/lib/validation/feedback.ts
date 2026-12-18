import { z } from "zod";

export const createFeedbackSchema = z.object({
  productId: z.string().trim().min(1, "Produto inválido."),
  score: z.coerce
    .number()
    .int("A nota deve ser um número inteiro.")
    .min(1, "A nota mínima é 1.")
    .max(5, "A nota máxima é 5."),
  comment: z
    .string()
    .trim()
    .min(1, "Escreva um comentário.")
    .max(2000, "O comentário deve ter no máximo 2000 caracteres."),
});

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;

export const listFeedbacksSchema = z.object({
  productId: z.string().trim().min(1, "Produto inválido."),
});

export type ListFeedbacksInput = z.infer<typeof listFeedbacksSchema>;

export const feedbackSchema = z.object({
  id: z.string(),
  score: z.number().int(),
  comment: z.string(),
  createdAt: z.string(),
  createdBy: z.string(),
  productId: z.string(),
  authorName: z.string().nullable(),
});

export type Feedback = z.infer<typeof feedbackSchema>;
