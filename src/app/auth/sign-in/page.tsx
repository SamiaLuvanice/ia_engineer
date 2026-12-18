import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata = {
  title: "Entrar",
  description: "Acesse sua conta",
};

export default function SignInPage() {
  return (
    <AuthShell>
      <Suspense
        fallback={
          <p className="text-sm text-ink-soft" aria-busy="true">
            Carregando…
          </p>
        }
      >
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
