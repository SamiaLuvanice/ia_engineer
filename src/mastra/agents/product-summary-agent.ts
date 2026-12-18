import { Agent } from "@mastra/core/agent";

/**
 * Free/cheap Gemini Flash Lite via Google provider key.
 * Requires GOOGLE_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY in env.
 */
export const productSummaryAgent = new Agent({
  id: "product-summary-agent",
  name: "Product Feedback Summary",
  instructions: `Você é um assistente que resume avaliações de produtos para uma vitrine de engajamento.

Regras:
- Responda sempre em português do Brasil.
- Produza um parágrafo curto (2 a 4 frases) com o sentimento geral, pontos positivos e negativos recorrentes.
- Seja neutro e útil; não invente opiniões que não estejam nos comentários.
- Não liste cada avaliação; sintetize.
- Se houver poucas avaliações, diga isso de forma breve.
- Não use markdown, títulos nem bullets — apenas texto corrido.`,
  model: "google/gemini-3.5-flash-lite",
});
