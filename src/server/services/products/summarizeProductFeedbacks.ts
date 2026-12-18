import { mastra } from "@/mastra";
import { getSupabaseServerClient } from "@/server/db/supabase";
import { listFeedbacksByProduct } from "@/server/services/feedback/listFeedbacksByProduct";
import { getProductById } from "@/server/services/products/getProductById";
import { ProductsError } from "@/server/services/products/listProducts";

export type ProductAiSummary = {
  productId: string;
  summary: string | null;
  feedbackCount: number;
  cached: boolean;
  updatedAt: string | null;
  status: "ready" | "empty" | "unavailable";
  message?: string;
};

type CacheRow = {
  ai_summary: string | null;
  ai_summary_feedback_count: number | null;
  ai_summary_updated_at: string | null;
};

function buildPrompt(
  productName: string,
  feedbacks: { score: number; comment: string; authorName: string | null }[]
): string {
  const lines = feedbacks.map((f, i) => {
    const author = f.authorName?.trim() || "Anônimo";
    return `${i + 1}. Nota ${f.score}/5 — ${author}: ${f.comment}`;
  });

  return `Produto: ${productName}

Avaliações (${feedbacks.length}):
${lines.join("\n")}

Escreva o resumo geral das avaliações.`;
}

async function readCache(
  productId: string
): Promise<CacheRow | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select("ai_summary, ai_summary_feedback_count, ai_summary_updated_at")
    .eq("id", productId)
    .maybeSingle();

  if (error) {
    // Columns may not exist yet (migration 004 pending).
    return null;
  }
  return (data as CacheRow | null) ?? null;
}

async function writeCache(
  productId: string,
  summary: string,
  feedbackCount: number
): Promise<void> {
  const supabase = getSupabaseServerClient();
  const { error } = await supabase
    .from("products")
    .update({
      ai_summary: summary,
      ai_summary_feedback_count: feedbackCount,
      ai_summary_updated_at: new Date().toISOString(),
    })
    .eq("id", productId);

  if (error) {
    // Non-fatal: summary still returned to client.
    console.warn("[ai-summary] failed to cache:", error.message);
  }
}

export async function invalidateProductAiSummary(
  productId: string
): Promise<void> {
  const supabase = getSupabaseServerClient();
  await supabase
    .from("products")
    .update({
      ai_summary: null,
      ai_summary_feedback_count: null,
      ai_summary_updated_at: null,
    })
    .eq("id", productId);
}

export async function summarizeProductFeedbacks(
  productId: string,
  options?: { force?: boolean }
): Promise<ProductAiSummary> {
  const id = productId.trim();
  if (!id) {
    throw new ProductsError("BAD_REQUEST", "Produto inválido.");
  }

  const product = await getProductById(id);
  const feedbacks = await listFeedbacksByProduct({ productId: id });

  if (feedbacks.length === 0) {
    return {
      productId: id,
      summary: null,
      feedbackCount: 0,
      cached: false,
      updatedAt: null,
      status: "empty",
      message: "Ainda não há avaliações para resumir.",
    };
  }

  if (!options?.force) {
    const cache = await readCache(id);
    if (
      cache?.ai_summary &&
      cache.ai_summary_feedback_count === feedbacks.length
    ) {
      return {
        productId: id,
        summary: cache.ai_summary,
        feedbackCount: feedbacks.length,
        cached: true,
        updatedAt: cache.ai_summary_updated_at,
        status: "ready",
      };
    }
  }

  const hasGoogleKey = Boolean(
    process.env.GOOGLE_API_KEY ||
      process.env.GOOGLE_GENERATIVE_AI_API_KEY
  );
  if (!hasGoogleKey) {
    return {
      productId: id,
      summary: null,
      feedbackCount: feedbacks.length,
      cached: false,
      updatedAt: null,
      status: "unavailable",
      message:
        "Resumo de IA indisponível: configure GOOGLE_API_KEY (Gemini).",
    };
  }

  try {
    const agent = mastra.getAgentById("product-summary-agent");
    const prompt = buildPrompt(product.name, feedbacks);
    const response = await agent.generate(prompt);
    const summary = (response.text ?? "").trim();

    if (!summary) {
      return {
        productId: id,
        summary: null,
        feedbackCount: feedbacks.length,
        cached: false,
        updatedAt: null,
        status: "unavailable",
        message: "A IA não retornou um resumo. Tente novamente.",
      };
    }

    await writeCache(id, summary, feedbacks.length);

    return {
      productId: id,
      summary,
      feedbackCount: feedbacks.length,
      cached: false,
      updatedAt: new Date().toISOString(),
      status: "ready",
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao gerar resumo com IA.";
    console.error("[ai-summary]", message);
    return {
      productId: id,
      summary: null,
      feedbackCount: feedbacks.length,
      cached: false,
      updatedAt: null,
      status: "unavailable",
      message: "Não foi possível gerar o resumo agora. Tente mais tarde.",
    };
  }
}
