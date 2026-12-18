import { getSupabaseServerClient } from "@/server/db/supabase";
import {
  listFeedbacksSchema,
  type Feedback,
  type ListFeedbacksInput,
} from "@/lib/validation/feedback";

export class FeedbackError extends Error {
  code: "BAD_REQUEST" | "UNAUTHORIZED" | "NOT_FOUND" | "INTERNAL";

  constructor(
    code: "BAD_REQUEST" | "UNAUTHORIZED" | "NOT_FOUND" | "INTERNAL",
    message: string
  ) {
    super(message);
    this.code = code;
  }
}

type FeedbackRow = {
  id: string;
  score: number;
  comment: string;
  created_at: string;
  created_by: string;
  product_id: string;
};

export async function listFeedbacksByProduct(
  input: ListFeedbacksInput
): Promise<Feedback[]> {
  const parsed = listFeedbacksSchema.safeParse(input);
  if (!parsed.success) {
    const msg =
      parsed.error.issues[0]?.message ?? "Parâmetros inválidos.";
    throw new FeedbackError("BAD_REQUEST", msg);
  }

  const { productId } = parsed.data;
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("products_feedbacks")
    .select("id, score, comment, created_at, created_by, product_id")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new FeedbackError("INTERNAL", "Erro ao listar avaliações.");
  }

  const rows = (data ?? []) as FeedbackRow[];
  if (rows.length === 0) return [];

  const authorIds = [...new Set(rows.map((row) => row.created_by))];
  const { data: accounts } = await supabase
    .from("accounts")
    .select("id, first_name, last_name")
    .in("id", authorIds);

  const nameById = new Map<string, string>();
  for (const account of accounts ?? []) {
    const first = (account.first_name as string) ?? "";
    const last = (account.last_name as string) ?? "";
    const fullName = `${first} ${last}`.trim();
    if (fullName) {
      nameById.set(account.id as string, fullName);
    }
  }

  return rows.map((row) => ({
    id: row.id,
    score: row.score,
    comment: row.comment,
    createdAt: row.created_at,
    createdBy: row.created_by,
    productId: row.product_id,
    authorName: nameById.get(row.created_by) ?? null,
  }));
}
