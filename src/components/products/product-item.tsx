import Link from "next/link";
import type { Product } from "@/lib/validation/product";

type ProductItemProps = {
  product: Product;
};

export function ProductItem({ product }: ProductItemProps) {
  const description =
    product.description?.trim() ||
    "Sem descrição — abra o produto para ver mais.";

  return (
    <article className="group grid grid-cols-[5.5rem_1fr] gap-5 border-b border-line py-7 sm:grid-cols-[7.5rem_1fr] sm:gap-8">
      <div className="relative aspect-square overflow-hidden bg-surface-muted">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote product URLs without next.config patterns
          <img
            src={product.imageUrl}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="flex h-full w-full items-end bg-[linear-gradient(145deg,var(--accent-soft),var(--surface-muted))] p-2"
            aria-hidden="true"
          >
            <span className="font-display text-2xl leading-none text-accent/70">
              {product.name.slice(0, 1)}
            </span>
          </div>
        )}
      </div>

      <div className="min-w-0 self-center">
        <h2 className="font-display text-[1.35rem] leading-tight tracking-[-0.02em] text-ink sm:text-[1.6rem]">
          <Link
            href={`/products/${product.id}`}
            className="underline-offset-[0.18em] transition-colors hover:text-accent hover:underline focus-visible:text-accent"
          >
            {product.name}
          </Link>
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft line-clamp-2">
          {description}
        </p>
      </div>
    </article>
  );
}
