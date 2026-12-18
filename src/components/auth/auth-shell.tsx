import type { ReactNode } from "react";

type AuthShellProps = {
  children: ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="min-h-screen bg-background text-ink">
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.3fr)_minmax(430px,1fr)]">
        <section className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-surface-muted px-12 py-14 lg:flex xl:px-20 xl:py-16">
          <div className="flex items-center gap-3 text-sm font-medium text-ink-soft">
            <span
              className="h-2.5 w-2.5 rounded-full bg-accent"
              aria-hidden="true"
            />
            <span>Engajamento</span>
          </div>

          <div className="max-w-xl">
            <p className="font-display text-[clamp(2.75rem,5vw,4.5rem)] leading-[1.02] tracking-[-0.035em] text-ink">
              Seu lugar no time começa aqui.
            </p>
            <p className="mt-6 max-w-md text-base leading-7 text-ink-soft">
              Um único acesso para acompanhar o que acontece e participar das
              iniciativas da sua equipe.
            </p>
          </div>

          <div className="max-w-md border-t border-line pt-6">
            <p className="text-sm leading-6 text-ink-soft">
              Cadastro com dados mínimos.
            </p>
          </div>
        </section>

        <section className="flex min-h-screen flex-col px-5 py-8 sm:px-10 lg:px-14 lg:py-12 xl:px-20">
          <div className="flex items-center gap-3 text-sm font-medium text-ink-soft lg:hidden">
            <span
              className="h-2.5 w-2.5 rounded-full bg-accent"
              aria-hidden="true"
            />
            <span>Engajamento</span>
          </div>

          <div className="flex flex-1 items-center justify-center py-10 lg:py-0">
            <div className="w-full max-w-[440px]">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
