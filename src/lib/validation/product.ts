import { z } from "zod";

/** Normalized fields stored / returned by the API. */
const productFieldsSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do produto."),
  external_link: z
    .string()
    .trim()
    .min(1, "Informe o link externo.")
    .url("Informe um link válido."),
  image: z
    .string()
    .trim()
    .url("Informe uma URL de imagem válida.")
    .nullable()
    .optional(),
  description: z
    .string()
    .trim()
    .max(500, "A descrição deve ter no máximo 500 caracteres.")
    .optional()
    .nullable(),
});

/**
 * Accepts both our API shape and the n8n "Amazon Deals BR" item shape
 * after Split Deals: { nome, url, imagem, preco, asin }.
 */
export const createProductSchema = z
  .object({
    name: z.string().optional(),
    nome: z.string().optional(),
    external_link: z.string().optional(),
    externalLink: z.string().optional(),
    url: z.string().optional(),
    image: z.string().nullable().optional(),
    imagem: z.string().nullable().optional(),
    image_url: z.string().nullable().optional(),
    imageUrl: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    preco: z.union([z.string(), z.number()]).nullable().optional(),
    price: z.union([z.string(), z.number()]).nullable().optional(),
    asin: z.string().nullable().optional(),
  })
  .passthrough()
  .transform((raw, ctx) => {
    const name = String(raw.name ?? raw.nome ?? "").trim();
    let external_link = String(
      raw.external_link ?? raw.externalLink ?? raw.url ?? ""
    ).trim();
    if (external_link.startsWith("/")) {
      external_link = `https://www.amazon.com.br${external_link}`;
    }

    const imageRaw = raw.image ?? raw.imagem ?? raw.image_url ?? raw.imageUrl;
    const image =
      imageRaw == null || String(imageRaw).trim() === ""
        ? null
        : String(imageRaw).trim();

    let description =
      raw.description == null || String(raw.description).trim() === ""
        ? null
        : String(raw.description).trim();

    if (!description) {
      const preco = raw.preco ?? raw.price;
      const parts: string[] = [];
      if (preco != null && String(preco).trim()) {
        parts.push(`Preço: ${String(preco).trim()}`);
      }
      if (raw.asin != null && String(raw.asin).trim()) {
        parts.push(`ASIN: ${String(raw.asin).trim()}`);
      }
      description = parts.length ? parts.join(" · ") : null;
    }

    const parsed = productFieldsSchema.safeParse({
      name,
      external_link,
      image,
      description,
    });

    if (!parsed.success) {
      ctx.addIssue({
        code: "custom",
        message: parsed.error.issues[0]?.message ?? "Dados inválidos.",
      });
      return z.NEVER;
    }

    return parsed.data;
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
