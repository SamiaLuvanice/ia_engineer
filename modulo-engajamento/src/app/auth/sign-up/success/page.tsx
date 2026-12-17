import Link from "next/link";

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 font-sans dark:bg-black">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          Conta criada
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          Sua conta foi criada com sucesso.
        </p>
        <Link
          href="/auth/sign-up"
          className="mt-8 inline-block rounded-lg bg-zinc-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Voltar para o cadastro
        </Link>
      </div>
    </div>
  );
}
