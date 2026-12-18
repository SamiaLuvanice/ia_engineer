import { NextResponse } from "next/server";
import { getProductById } from "@/server/services/products/getProductById";
import { ProductsError } from "@/server/services/products/listProducts";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const product = await getProductById(id);
    return NextResponse.json(product, { status: 200 });
  } catch (err) {
    if (err instanceof ProductsError) {
      if (err.code === "BAD_REQUEST") {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      if (err.code === "NOT_FOUND") {
        return NextResponse.json({ message: err.message }, { status: 404 });
      }
      return NextResponse.json({ message: err.message }, { status: 500 });
    }
    return NextResponse.json({ message: "Erro interno." }, { status: 500 });
  }
}
