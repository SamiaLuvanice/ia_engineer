import Link from "next/link";

type AuthRequiredBlockProps = {
  productId: string;
};

export function AuthRequiredBlock({ productId }: AuthRequiredBlockProps) {
  const next = encodeURIComponent(`/products/${productId}`);

  return (
    <div className="border-t border-line pt-8">
      <div className="border-l-4 border-accent bg-accent-soft px-5 py-6 sm:px-6">
        <h3 className="font-display text-2xl tracking-[-0.02em] text-ink">
          Entre para avaliar
        </h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-ink-soft">
          Você pode ler todas as avaliações. Para publicar uma nota e um
          comentário, faça login com sua conta.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/auth/sign-in?next=${next}`}
            className="inline-flex h-11 items-center justify-center rounded-[10px] bg-ink px-5 text-sm font-semibold text-background transition-colors hover:bg-accent"
          >
            Entrar
          </Link>
          <Link
            href="/auth/sign-up"
            className="inline-flex h-11 items-center justify-center rounded-[10px] border border-line bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-ink-soft"
          >
            Criar conta
          </Link>
        </div>
      </div>
    </div>
  );
}
