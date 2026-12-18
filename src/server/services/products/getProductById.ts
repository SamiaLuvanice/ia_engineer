import { getSupabaseServerClient } from "@/server/db/supabase";
import type { Product } from "@/lib/validation/product";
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

function mapRow(row: ProductRow): Product {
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

export async function getProductById(id: string): Promise<Product> {
  const productId = id.trim();
  if (!productId) {
    throw new ProductsError("BAD_REQUEST", "Produto inválido.");
  }

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, description, image_url, external_link, score, created_at, updated_at"
    )
    .eq("id", productId)
    .maybeSingle();

  if (error) {
    throw new ProductsError("INTERNAL", "Erro ao buscar produto.");
  }

  if (!data) {
    throw new ProductsError("NOT_FOUND", "Produto não encontrado.");
  }

  return mapRow(data as ProductRow);
}
