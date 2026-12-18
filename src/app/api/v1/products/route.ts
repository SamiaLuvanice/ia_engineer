import { NextResponse } from "next/server";
import {
  createProduct,
  createProducts,
} from "@/server/services/products/createProduct";
import {
  listProducts,
  ProductsError,
} from "@/server/services/products/listProducts";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const page = url.searchParams.get("page") ?? "1";
  const limit = url.searchParams.get("limit") ?? "12";

  try {
    const result = await listProducts({ page, limit });
    return NextResponse.json(result.items, { status: 200 });
  } catch (err) {
    if (err instanceof ProductsError) {
      if (err.code === "BAD_REQUEST") {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      return NextResponse.json({ message: err.message }, { status: 500 });
    }
    return NextResponse.json(
      { message: "Erro interno." },
      { status: 500 }
    );
  }
}

/**
 * Public POST — no auth.
 * Accepts:
 * - one product: { name, external_link, image } or n8n shape { nome, url, imagem, preco?, asin? }
 * - batch: [{...}, ...] or { produtos: [...] } (n8n Montar JSON payload)
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { message: "Má formatação de dados." },
      { status: 400 }
    );
  }

  const batch = extractBatch(body);

  try {
    if (batch) {
      if (batch.length === 0) {
        return NextResponse.json(
          { message: "Nenhum produto para criar." },
          { status: 400 }
        );
      }
      const { created, errors } = await createProducts(batch);
      const status =
        created.length === 0 ? 400 : errors.length > 0 ? 207 : 201;
      return NextResponse.json(
        {
          ok: created.length > 0,
          created: created.length,
          failed: errors.length,
          items: created,
          errors,
        },
        { status }
      );
    }

    const product = await createProduct(body);
    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    if (err instanceof ProductsError) {
      if (err.code === "BAD_REQUEST") {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      return NextResponse.json({ message: err.message }, { status: 500 });
    }
    return NextResponse.json(
      { message: "Erro interno." },
      { status: 500 }
    );
  }
}

function extractBatch(body: unknown): unknown[] | null {
  if (Array.isArray(body)) return body;
  if (
    body &&
    typeof body === "object" &&
    Array.isArray((body as { produtos?: unknown }).produtos)
  ) {
    return (body as { produtos: unknown[] }).produtos;
  }
  return null;
}
