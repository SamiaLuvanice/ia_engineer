import { nanoid } from "nanoid";
import { getSupabaseServerClient } from "@/server/db/supabase";
import {
  createFeedbackSchema,
  type CreateFeedbackInput,
  type Feedback,
} from "@/lib/validation/feedback";
import {
  AuthRequiredError,
  requireAccount,
} from "@/server/services/auth/session";
import { invalidateProductAiSummary } from "@/server/services/products/summarizeProductFeedbacks";
import { FeedbackError } from "./listFeedbacksByProduct";

type FeedbackRow = {
  id: string;
  score: number;
  comment: string;
  created_at: string;
  created_by: string;
  product_id: string;
};

export async function createFeedback(
  input: CreateFeedbackInput
): Promise<Feedback> {
  const parsed = createFeedbackSchema.safeParse(input);
  if (!parsed.success) {
    const msg =
      parsed.error.issues[0]?.message ?? "Dados inválidos.";
    throw new FeedbackError("BAD_REQUEST", msg);
  }

  let account;
  try {
    account = await requireAccount();
  } catch (err) {
    if (err instanceof AuthRequiredError) {
      throw new FeedbackError(
        "UNAUTHORIZED",
        "Faça login para avaliar este produto."
      );
    }
    throw err;
  }

  const { productId, score, comment } = parsed.data;
  const supabase = getSupabaseServerClient();

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId)
    .maybeSingle();

  if (productError) {
    throw new FeedbackError("INTERNAL", "Erro ao validar produto.");
  }

  if (!product) {
    throw new FeedbackError("NOT_FOUND", "Produto não encontrado.");
  }

  const id = nanoid();
  const { data, error } = await supabase
    .from("products_feedbacks")
    .insert({
      id,
      score,
      comment,
      created_by: account.id,
      product_id: productId,
    })
    .select("id, score, comment, created_at, created_by, product_id")
    .single();

  if (error || !data) {
    throw new FeedbackError("INTERNAL", "Erro ao salvar avaliação.");
  }

  await invalidateProductAiSummary(productId);

  const row = data as FeedbackRow;
  return {
    id: row.id,
    score: row.score,
    comment: row.comment,
    createdAt: row.created_at,
    createdBy: row.created_by,
    productId: row.product_id,
    authorName: `${account.firstName} ${account.lastName}`.trim(),
  };
}
