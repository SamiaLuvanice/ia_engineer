import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";

export default function SignUpSuccessPage() {
  return (
    <AuthShell>
      <div>
        <header>
          <h1 className="font-display text-[2.25rem] leading-[1.1] tracking-[-0.02em] text-ink">
            Conta criada
          </h1>
          <p className="mt-3 text-sm leading-6 text-ink-soft">
            Sua conta foi criada com sucesso. Você já pode usar seus dados para
            acessar a plataforma quando o login estiver disponível.
          </p>
        </header>

        <div className="mt-8 space-y-4">
          <Link
            href="/"
            className="flex h-12 w-full items-center justify-center rounded-[10px] bg-ink px-5 text-sm font-semibold text-background transition-colors hover:bg-accent"
          >
            Ir para o início
          </Link>
          <p className="text-sm leading-6 text-ink-soft">
            Precisa corrigir algo?{" "}
            <Link
              href="/auth/sign-up"
              className="font-medium text-accent underline-offset-4 hover:underline"
            >
              Voltar ao cadastro
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
