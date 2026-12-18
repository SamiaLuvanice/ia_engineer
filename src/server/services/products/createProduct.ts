import { nanoid } from "nanoid";
import { getSupabaseServerClient } from "@/server/db/supabase";
import {
  createProductSchema,
  type Product,
} from "@/lib/validation/product";
import { ProductsError } from "./listProducts";

type ProductRow = {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  external_link: string;
  score: boolean;
  created_at: string;
  updated_at: string;
};

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    imageUrl: row.image_url,
    externalLink: row.external_link,
    score: row.score,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createProduct(input: unknown): Promise<Product> {
  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success) {
    const msg =
      parsed.error.issues[0]?.message ?? "Dados inválidos.";
    throw new ProductsError("BAD_REQUEST", msg);
  }

  const { name, external_link, image, description } = parsed.data;
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("products")
    .insert({
      id: nanoid(),
      name,
      description: description?.trim() ? description.trim() : null,
      image_url: image ?? null,
      external_link,
      score: false,
    })
    .select(
      "id, name, description, image_url, external_link, score, created_at, updated_at"
    )
    .single();

  if (error || !data) {
    throw new ProductsError("INTERNAL", "Erro ao criar produto.");
  }

  return toProduct(data as ProductRow);
}

/** Create many products (n8n batch / `produtos` array). Continues on per-item errors. */
export async function createProducts(
  inputs: unknown[]
): Promise<{ created: Product[]; errors: { index: number; message: string }[] }> {
  const created: Product[] = [];
  const errors: { index: number; message: string }[] = [];

  for (let i = 0; i < inputs.length; i++) {
    try {
      created.push(await createProduct(inputs[i]));
    } catch (err) {
      const message =
        err instanceof ProductsError
          ? err.message
          : "Erro ao criar produto.";
      errors.push({ index: i, message });
    }
  }

  return { created, errors };
}
