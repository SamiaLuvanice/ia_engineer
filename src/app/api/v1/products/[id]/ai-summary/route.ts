import { NextResponse } from "next/server";
import { ProductsError } from "@/server/services/products/listProducts";
import { summarizeProductFeedbacks } from "@/server/services/products/summarizeProductFeedbacks";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, context: RouteContext) {
  const { id } = await context.params;
  const url = new URL(req.url);
  const force = url.searchParams.get("force") === "1";

  try {
    const result = await summarizeProductFeedbacks(id, { force });
    return NextResponse.json(result, { status: 200 });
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
