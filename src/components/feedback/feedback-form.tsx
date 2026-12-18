"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc/client";
import { FormAlert, SubmitButton } from "@/components/auth/form-controls";

const formSchema = z.object({
  score: z
    .number()
    .int("A nota deve ser um número inteiro.")
    .min(1, "A nota mínima é 1.")
    .max(5, "A nota máxima é 5."),
  comment: z
    .string()
    .trim()
    .min(1, "Escreva um comentário.")
    .max(2000, "O comentário deve ter no máximo 2000 caracteres."),
});
type FormValues = z.infer<typeof formSchema>;

type FeedbackFormProps = {
  productId: string;
};

export function FeedbackForm({ productId }: FeedbackFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      score: 5,
      comment: "",
    },
  });

  const score = watch("score");

  const mutation = trpc.feedback.create.useMutation({
    onSuccess: async () => {
      setSuccess(true);
      setServerError(null);
      reset({ score: 5, comment: "" });
      await Promise.all([
        utils.feedback.list.invalidate({ productId }),
        utils.feedback.aiSummary.invalidate({ productId }),
      ]);
    },
    onError: (err) => {
      setSuccess(false);
      setServerError(err.message || "Erro ao enviar avaliação.");
    },
  });

  function onSubmit(values: FormValues) {
    setServerError(null);
    setSuccess(false);
    mutation.mutate({
      productId,
      score: values.score,
      comment: values.comment,
    });
  }

  const busy = isSubmitting || mutation.isPending;

  return (
    <div className="border-t border-line pt-8">
      <h3 className="font-display text-2xl tracking-[-0.02em] text-ink">
        Sua avaliação
      </h3>
      <p className="mt-2 text-sm leading-6 text-ink-soft">
        Escolha uma nota de 1 a 5 e deixe um comentário.
      </p>

      {serverError ? (
        <div className="mt-5">
          <FormAlert
            id="feedback-server-error"
            title="Não foi possível enviar."
          >
            {serverError}
          </FormAlert>
        </div>
      ) : null}

      {success ? (
        <p
          className="mt-5 border-l-4 border-accent bg-accent-soft px-4 py-3 text-sm text-ink"
          role="status"
        >
          Avaliação publicada.
        </p>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 space-y-6"
        aria-describedby={serverError ? "feedback-server-error" : undefined}
        noValidate
      >
        <fieldset>
          <legend className="text-sm font-semibold text-ink">Nota</legend>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup">
            {[1, 2, 3, 4, 5].map((value) => {
              const selected = Number(score) === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() =>
                    setValue("score", value, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  className={`flex h-11 w-11 items-center justify-center rounded-[10px] border text-sm font-semibold transition-colors ${
                    selected
                      ? "border-accent bg-accent text-background"
                      : "border-line bg-surface text-ink hover:border-ink-soft"
                  }`}
                >
                  {value}
                </button>
              );
            })}
          </div>
          <input type="hidden" {...register("score", { valueAsNumber: true })} />
          {errors.score?.message ? (
            <p className="mt-2 text-sm text-danger">{errors.score.message}</p>
          ) : null}
        </fieldset>

        <div>
          <label
            htmlFor="feedback-comment"
            className="block text-sm font-semibold text-ink"
          >
            Comentário
          </label>
          <textarea
            id="feedback-comment"
            rows={4}
            {...register("comment")}
            aria-invalid={errors.comment ? true : undefined}
            className={`mt-2 w-full rounded-[10px] border bg-surface px-4 py-3 text-[15px] text-ink transition-colors placeholder:text-ink-soft/70 focus-visible:border-accent ${
              errors.comment
                ? "border-danger"
                : "border-line hover:border-ink-soft"
            }`}
            placeholder="O que funcionou bem? O que poderia melhorar?"
          />
          {errors.comment?.message ? (
            <p className="mt-2 text-sm text-danger">{errors.comment.message}</p>
          ) : null}
        </div>

        <SubmitButton
          busy={busy}
          label="Publicar avaliação"
          busyLabel="Publicando..."
        />
      </form>
    </div>
  );
}
