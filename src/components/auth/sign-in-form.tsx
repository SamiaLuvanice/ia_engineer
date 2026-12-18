"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/lib/trpc/client";
import { signInSchema, type SignInInput } from "@/lib/validation/signIn";
import {
  FormAlert,
  PasswordField,
  SubmitButton,
  TextField,
} from "@/components/auth/form-controls";

function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const [serverError, setServerError] = useState<string | null>(null);
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const mutation = trpc.auth.signIn.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      router.push(nextPath);
      router.refresh();
    },
    onError: (err) => {
      setServerError(err.message || "Erro ao entrar.");
    },
  });

  async function onSubmit(values: SignInInput) {
    setServerError(null);
    mutation.mutate(values);
  }

  const busy = isSubmitting || mutation.isPending;

  return (
    <div>
      <header>
        <h1 className="font-display text-[2.25rem] leading-[1.1] tracking-[-0.02em] text-ink">
          Entrar
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink-soft">
          Use o email e a senha da sua conta para avaliar produtos.
        </p>
      </header>

      {serverError ? (
        <div className="mt-7">
          <FormAlert id="signin-server-error" title="Não foi possível entrar.">
            {serverError}
          </FormAlert>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 space-y-7"
        aria-describedby={serverError ? "signin-server-error" : undefined}
        noValidate
      >
        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          registration={register("email")}
          error={errors.email?.message}
        />
        <PasswordField
          id="password"
          label="Senha"
          autoComplete="current-password"
          registration={register("password")}
          error={errors.password?.message}
        />
        <SubmitButton
          busy={busy}
          label="Entrar"
          busyLabel="Entrando..."
        />
      </form>

      <p className="mt-7 border-t border-line pt-6 text-sm leading-6 text-ink-soft">
        Ainda não tem conta?{" "}
        <Link
          href="/auth/sign-up"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Criar conta
        </Link>
      </p>
    </div>
  );
}
