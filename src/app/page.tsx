import Link from "next/link";
import { ProductList } from "@/components/products/product-list";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-ink">
      <div className="relative overflow-hidden border-b border-line bg-[radial-gradient(120%_80%_at_0%_0%,var(--accent-soft),transparent_55%),linear-gradient(180deg,var(--surface-muted),var(--background))]">
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
          <div className="flex items-center gap-3 text-sm font-medium text-ink-soft">
            <span
              className="h-2.5 w-2.5 rounded-full bg-accent"
              aria-hidden="true"
            />
            <span>Engajamento</span>
          </div>
          <Link
            href="/auth/sign-up"
            className="text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            Criar conta
          </Link>
        </header>

        <section className="mx-auto w-full max-w-5xl px-5 pb-14 pt-6 sm:px-8 sm:pb-20 sm:pt-10">
          <h1 className="font-display text-[clamp(2.75rem,7vw,4.75rem)] leading-[0.98] tracking-[-0.035em] text-ink">
            Engajamento
          </h1>
          <p className="mt-5 max-w-xl text-lg font-medium leading-snug text-ink sm:text-xl">
            Produtos da equipe, em uma lista contínua.
          </p>
          <p className="mt-3 max-w-md text-sm leading-6 text-ink-soft">
            Explore o catálogo público. Clique no nome para abrir os detalhes.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="products-heading"
        className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14"
      >
        <div className="mb-2 flex items-end justify-between gap-4">
          <h2
            id="products-heading"
            className="text-sm font-semibold text-ink"
          >
            Produtos
          </h2>
        </div>
        <ProductList />
      </section>
    </main>
  );
}
