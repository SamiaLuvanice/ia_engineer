"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/lib/trpc/client";
import {
  signUpSchema,
  type SignUpInput,
} from "@/lib/validation/signUp";
import {
  FormAlert,
  PasswordField,
  SubmitButton,
  TextField,
} from "@/components/auth/form-controls";

export function SignUpForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const mutation = trpc.auth.signUp.useMutation({
    onSuccess: () => {
      router.push("/auth/sign-up/success");
    },
    onError: (err) => {
      setServerError(err.message || "Erro ao criar conta.");
    },
  });

  async function onSubmit(values: SignUpInput) {
    setServerError(null);
    mutation.mutate(values);
  }

  const busy = isSubmitting || mutation.isPending;

  return (
    <div>
      <header>
        <h1 className="font-display text-[2.25rem] leading-[1.1] tracking-[-0.02em] text-ink">
          Criar conta
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink-soft">
          Use seus dados para acessar o módulo de engajamento da sua equipe.
        </p>
      </header>

      {serverError ? (
        <div className="mt-7">
          <FormAlert
            id="signup-server-error"
            title="Não foi possível criar a conta."
          >
            {serverError}
          </FormAlert>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 space-y-7"
        aria-describedby={serverError ? "signup-server-error" : undefined}
        noValidate
      >
        <section aria-labelledby="personal-data-heading">
          <h2 id="personal-data-heading" className="text-sm font-semibold text-ink">
            Seus dados
          </h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <TextField
              id="firstName"
              label="Primeiro nome"
              autoComplete="given-name"
              registration={register("firstName")}
              error={errors.firstName?.message}
            />
            <TextField
              id="lastName"
              label="Sobrenome"
              autoComplete="family-name"
              registration={register("lastName")}
              error={errors.lastName?.message}
            />
          </div>
          <div className="mt-5">
            <TextField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              hint="Usado para identificar sua conta."
              registration={register("email")}
              error={errors.email?.message}
            />
          </div>
        </section>

        <section aria-labelledby="access-heading" className="border-t border-line pt-7">
          <h2 id="access-heading" className="text-sm font-semibold text-ink">
            Acesso
          </h2>
          <div className="mt-4 space-y-5">
            <PasswordField
              id="password"
              label="Senha"
              autoComplete="new-password"
              hint="Pelo menos 8 caracteres."
              registration={register("password")}
              error={errors.password?.message}
            />
            <PasswordField
              id="confirmPassword"
              label="Confirmar senha"
              autoComplete="new-password"
              registration={register("confirmPassword")}
              error={errors.confirmPassword?.message}
            />
          </div>
        </section>

        <SubmitButton busy={busy} />
      </form>

      <p className="mt-7 border-t border-line pt-6 text-sm leading-6 text-ink-soft">
        Não enviamos email nesta etapa.{" "}
        <Link
          href="/"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Voltar ao início
        </Link>
      </p>
    </div>
  );
}
