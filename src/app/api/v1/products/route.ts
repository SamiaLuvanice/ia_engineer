import { NextResponse } from "next/server";
import { createProduct } from "@/server/services/products/createProduct";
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

  try {
    const product = await createProduct(
      body as {
        name: string;
        external_link: string;
        image: string;
        description?: string | null;
      }
    );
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
