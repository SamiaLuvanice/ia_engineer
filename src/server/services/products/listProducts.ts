import { getSupabaseServerClient } from "@/server/db/supabase";
import {
  listProductsSchema,
  type Product,
} from "@/lib/validation/product";

export class ProductsError extends Error {
  code: "BAD_REQUEST" | "NOT_FOUND" | "INTERNAL";

  constructor(
    code: "BAD_REQUEST" | "NOT_FOUND" | "INTERNAL",
    message: string
  ) {
    super(message);
    this.code = code;
  }
}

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

export type ListProductsResult = {
  items: Product[];
  nextPage: number | null;
};

export async function listProducts(
  input: unknown
): Promise<ListProductsResult> {
  const parsed = listProductsSchema.safeParse(input);
  if (!parsed.success) {
    const msg =
      parsed.error.issues[0]?.message ?? "Parâmetros de listagem inválidos.";
    throw new ProductsError("BAD_REQUEST", msg);
  }

  const page = parsed.data.cursor ?? parsed.data.page ?? 1;
  const { limit } = parsed.data;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, description, image_url, external_link, score, created_at, updated_at"
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new ProductsError("INTERNAL", "Erro ao listar produtos.");
  }

  const rows = (data ?? []) as ProductRow[];
  const items = rows.map(mapRow);
  const nextPage = items.length === limit ? page + 1 : null;

  return { items, nextPage };
}
