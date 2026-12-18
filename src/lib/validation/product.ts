import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do produto."),
  external_link: z
    .string()
    .trim()
    .min(1, "Informe o link externo.")
    .url("Informe um link válido."),
  image: z
    .string()
    .trim()
    .min(1, "Informe a URL da imagem.")
    .url("Informe uma URL de imagem válida."),
  description: z
    .string()
    .trim()
    .max(500, "A descrição deve ter no máximo 500 caracteres.")
    .optional()
    .nullable(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

export const listProductsSchema = z.object({
  /** 1-based page; REST uses `page`, tRPC infinite uses `cursor`. */
  page: z.coerce.number().int().min(1).optional(),
  cursor: z.number().int().min(1).nullish(),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type ListProductsInput = z.infer<typeof listProductsSchema>;

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  externalLink: z.string(),
  score: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Product = z.infer<typeof productSchema>;
