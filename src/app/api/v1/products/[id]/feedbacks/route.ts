import { NextResponse } from "next/server";
import { createFeedback } from "@/server/services/feedback/createFeedback";
import {
  FeedbackError,
  listFeedbacksByProduct,
} from "@/server/services/feedback/listFeedbacksByProduct";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const feedbacks = await listFeedbacksByProduct({ productId: id });
    return NextResponse.json(feedbacks, { status: 200 });
  } catch (err) {
    if (err instanceof FeedbackError) {
      if (err.code === "BAD_REQUEST") {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      return NextResponse.json({ message: err.message }, { status: 500 });
    }
    return NextResponse.json({ message: "Erro interno." }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { message: "Má formatação de dados." },
      { status: 400 }
    );
  }

  const payload = body as { score?: number; comment?: string };

  try {
    const feedback = await createFeedback({
      productId: id,
      score: payload.score as number,
      comment: payload.comment as string,
    });
    return NextResponse.json(feedback, { status: 201 });
  } catch (err) {
    if (err instanceof FeedbackError) {
      if (err.code === "BAD_REQUEST") {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      if (err.code === "UNAUTHORIZED") {
        return NextResponse.json({ message: err.message }, { status: 401 });
      }
      if (err.code === "NOT_FOUND") {
        return NextResponse.json({ message: err.message }, { status: 404 });
      }
      return NextResponse.json({ message: err.message }, { status: 500 });
    }
    return NextResponse.json({ message: "Erro interno." }, { status: 500 });
  }
}
