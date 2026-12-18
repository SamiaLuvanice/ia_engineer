"use client";

import type { Feedback } from "@/lib/validation/feedback";

type FeedbackListProps = {
  feedbacks: Feedback[];
  isLoading?: boolean;
};

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function FeedbackList({ feedbacks, isLoading }: FeedbackListProps) {
  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-live="polite">
        <p className="text-sm text-ink-soft">Carregando avaliações…</p>
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="grid grid-cols-[3rem_1fr] gap-5 border-b border-line py-6">
            <div className="h-10 animate-pulse bg-surface-muted" />
            <div className="space-y-3">
              <div className="h-4 w-1/3 animate-pulse bg-surface-muted" />
              <div className="h-4 w-full animate-pulse bg-surface-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (feedbacks.length === 0) {
    return (
      <div className="border-y border-line py-12">
        <p className="font-display text-xl tracking-[-0.02em] text-ink">
          Nenhuma avaliação ainda
        </p>
        <p className="mt-2 max-w-md text-sm leading-6 text-ink-soft">
          Seja a primeira pessoa a deixar uma nota e um comentário sobre este
          produto.
        </p>
      </div>
    );
  }

  return (
    <ul className="list-none p-0">
      {feedbacks.map((item) => (
        <li
          key={item.id}
          className="grid grid-cols-[3rem_1fr] gap-5 border-b border-line py-6 sm:grid-cols-[3.5rem_1fr] sm:gap-7"
        >
          <div
            className="font-display text-[2rem] leading-none tracking-[-0.03em] text-accent"
            aria-label={`Nota ${item.score} de 5`}
          >
            {item.score}
          </div>
          <div className="min-w-0">
            <p className="text-sm leading-6 text-ink">{item.comment}</p>
            <p className="mt-3 text-xs leading-5 text-ink-soft">
              {item.authorName ? (
                <span>{item.authorName}</span>
              ) : (
                <span>Membro</span>
              )}
              <span aria-hidden="true"> · </span>
              <time dateTime={item.createdAt}>
                {formatDate(item.createdAt)}
              </time>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
