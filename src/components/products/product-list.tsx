"use client";

import { useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc/client";
import { ProductItem } from "./product-item";

const PAGE_SIZE = 12;

export function ProductList() {
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = trpc.products.list.useInfiniteQuery(
    { limit: PAGE_SIZE },
    {
      getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
      initialCursor: 1,
    }
  );

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (
          entry?.isIntersecting &&
          hasNextPage &&
          !isFetchingNextPage
        ) {
          void fetchNextPage();
        }
      },
      { rootMargin: "240px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const products = data?.pages.flatMap((page) => page.items) ?? [];

  if (isLoading) {
    return (
      <div className="space-y-6 py-4" aria-busy="true" aria-live="polite">
        <p className="text-sm text-ink-soft">Carregando produtos…</p>
        <div className="space-y-0">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="grid grid-cols-[5.5rem_1fr] gap-5 border-b border-line py-7 sm:grid-cols-[7.5rem_1fr] sm:gap-8"
            >
              <div className="aspect-square animate-pulse bg-surface-muted" />
              <div className="space-y-3 self-center">
                <div className="h-6 w-2/3 max-w-xs animate-pulse bg-surface-muted" />
                <div className="h-4 w-full max-w-md animate-pulse bg-surface-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="border border-danger/30 bg-danger-soft px-4 py-4 text-sm text-danger"
        role="alert"
      >
        <p className="font-medium">Não foi possível carregar os produtos.</p>
        <p className="mt-1 opacity-90">
          {error.message || "Tente novamente em instantes."}
        </p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="border-y border-line py-16 text-center">
        <p className="font-display text-2xl tracking-[-0.02em] text-ink">
          Nenhum produto por aqui
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink-soft">
          Quando houver itens cadastrados, eles aparecem nesta lista com
          carregamento contínuo ao rolar.
        </p>
      </div>
    );
  }

  return (
    <div>
      <ul className="list-none p-0">
        {products.map((product) => (
          <li key={product.id}>
            <ProductItem product={product} />
          </li>
        ))}
      </ul>

      <div ref={sentinelRef} className="h-8" aria-hidden="true" />

      <div className="pb-8 text-center text-sm text-ink-soft" aria-live="polite">
        {isFetchingNextPage
          ? "Carregando mais…"
          : hasNextPage
            ? null
            : "Você viu todos os produtos."}
      </div>
    </div>
  );
}
