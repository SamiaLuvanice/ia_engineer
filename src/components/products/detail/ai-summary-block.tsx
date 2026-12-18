"use client";

import { trpc } from "@/lib/trpc/client";

type AiSummaryBlockProps = {
  productId: string;
};

export function AiSummaryBlock({ productId }: AiSummaryBlockProps) {
  const summaryQuery = trpc.feedback.aiSummary.useQuery(
    { productId },
    {
      staleTime: 60_000,
      retry: 1,
    }
  );

  const data = summaryQuery.data;

  return (
    <section
      aria-labelledby="ai-summary-heading"
      className="relative overflow-hidden border-y border-line bg-[linear-gradient(120deg,var(--accent-soft)_0%,var(--surface)_45%,var(--surface-muted)_100%)]"
    >
      <div className="pointer-events-none absolute -right-8 top-0 h-32 w-32 rounded-full bg-accent/10 blur-2xl" />
      <div className="relative mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-[6px] bg-ink px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-background">
            IA
          </span>
          <h2
            id="ai-summary-heading"
            className="font-display text-xl tracking-[-0.02em] text-ink sm:text-2xl"
          >
            Resumo das avaliações
          </h2>
        </div>

        {summaryQuery.isLoading ? (
          <p className="mt-4 max-w-3xl text-sm leading-6 text-ink-soft animate-pulse">
            A IA está lendo os comentários…
          </p>
        ) : null}

        {summaryQuery.isError ? (
          <p className="mt-4 max-w-3xl text-sm leading-6 text-danger">
            {summaryQuery.error.message ||
              "Não foi possível carregar o resumo."}
          </p>
        ) : null}

        {data?.status === "empty" ? (
          <p className="mt-4 max-w-3xl text-sm leading-6 text-ink-soft">
            {data.message ??
              "Quando houver avaliações, a IA gera um resumo aqui."}
          </p>
        ) : null}

        {data?.status === "unavailable" ? (
          <p className="mt-4 max-w-3xl text-sm leading-6 text-ink-soft">
            {data.message ?? "Resumo temporariamente indisponível."}
          </p>
        ) : null}

        {data?.status === "ready" && data.summary ? (
          <p className="mt-4 max-w-3xl text-base leading-7 text-ink animate-[fade-up_0.45s_ease-out]">
            {data.summary}
          </p>
        ) : null}

        {data?.feedbackCount ? (
          <p className="mt-3 text-xs text-ink-soft">
            Com base em {data.feedbackCount}{" "}
            {data.feedbackCount === 1 ? "avaliação" : "avaliações"}
            {data.cached ? " · em cache" : ""}
          </p>
        ) : null}
      </div>
    </section>
  );
}
