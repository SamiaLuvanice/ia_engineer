"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { AuthRequiredBlock } from "@/components/feedback/auth-required-block";
import { FeedbackForm } from "@/components/feedback/feedback-form";
import { FeedbackList } from "@/components/feedback/feedback-list";
import { AiSummaryBlock } from "@/components/products/detail/ai-summary-block";

type ProductDetailProps = {
  productId: string;
};

export function ProductDetail({ productId }: ProductDetailProps) {
  const productQuery = trpc.feedback.getProduct.useQuery({ id: productId });
  const feedbackQuery = trpc.feedback.list.useQuery({ productId });
  const meQuery = trpc.auth.me.useQuery();

  if (productQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-8" aria-busy="true">
        <p className="text-sm text-ink-soft">Carregando produto…</p>
      </div>
    );
  }

  if (productQuery.isError || !productQuery.data) {
    return (
      <main className="min-h-screen bg-background text-ink">
        <div className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-8">
          <p className="font-display text-3xl tracking-[-0.02em] text-ink">
            Produto não encontrado
          </p>
          <p className="mt-3 max-w-md text-sm leading-6 text-ink-soft">
            {productQuery.error?.message ||
              "Este item pode ter sido removido ou o link está incorreto."}
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            Voltar para a lista
          </Link>
        </div>
      </main>
    );
  }

  const product = productQuery.data;
  const isAuthenticated = Boolean(meQuery.data);

  return (
    <main className="min-h-screen bg-background text-ink">
      <header className="border-b border-line bg-surface-muted/60">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="/"
            className="text-sm font-medium text-ink-soft transition-colors hover:text-accent"
          >
            ← Produtos
          </Link>
          <div className="flex items-center gap-4 text-sm">
            {isAuthenticated ? (
              <span className="text-ink-soft">
                {meQuery.data?.firstName}
              </span>
            ) : (
              <Link
                href={`/auth/sign-in?next=${encodeURIComponent(`/products/${productId}`)}`}
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                Entrar
              </Link>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_100%_0%,var(--accent-soft),transparent_50%)]" />
        <div className="relative mx-auto grid w-full max-w-5xl gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-12">
          <div className="order-2 lg:order-1">
            <p className="font-display text-[clamp(2.4rem,6vw,4rem)] leading-[0.98] tracking-[-0.035em] text-ink animate-[fade-up_0.55s_ease-out]">
              {product.name}
            </p>
            <p className="mt-5 max-w-xl text-base leading-7 text-ink-soft animate-[fade-up_0.7s_ease-out]">
              {product.description?.trim() ||
                "Sem descrição cadastrada para este produto."}
            </p>
            <a
              href={product.externalLink}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex h-11 items-center justify-center rounded-[10px] bg-ink px-5 text-sm font-semibold text-background transition-colors hover:bg-accent animate-[fade-up_0.85s_ease-out]"
            >
              Abrir link externo
            </a>
          </div>

          <div className="order-1 aspect-[4/3] overflow-hidden bg-surface-muted lg:order-2 animate-[fade-up_0.5s_ease-out]">
            {product.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- remote product URLs without next.config patterns
              <img
                src={product.imageUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="flex h-full w-full items-end bg-[linear-gradient(145deg,var(--accent-soft),var(--surface-muted))] p-6"
                aria-hidden="true"
              >
                <span className="font-display text-6xl leading-none text-accent/60">
                  {product.name.slice(0, 1)}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      <AiSummaryBlock productId={productId} />

      <section
        aria-labelledby="feedbacks-heading"
        className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16"
      >
        <h2
          id="feedbacks-heading"
          className="text-sm font-semibold text-ink"
        >
          Avaliações
        </h2>
        <div className="mt-6">
          <FeedbackList
            feedbacks={feedbackQuery.data ?? []}
            isLoading={feedbackQuery.isLoading}
          />
        </div>

        <div className="mt-4">
          {meQuery.isLoading ? (
            <p className="border-t border-line pt-8 text-sm text-ink-soft">
              Verificando sessão…
            </p>
          ) : isAuthenticated ? (
            <FeedbackForm productId={productId} />
          ) : (
            <AuthRequiredBlock productId={productId} />
          )}
        </div>
      </section>
    </main>
  );
}
