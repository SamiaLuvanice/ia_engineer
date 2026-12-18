"use client";

import { useState, type ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

const inputClassName =
  "h-12 w-full rounded-[10px] border bg-surface px-4 text-[15px] text-ink transition-colors placeholder:text-ink-soft/70 focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-60";

function getDescribedBy(id: string, hint?: string, error?: string) {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(
    Boolean,
  );

  return ids.length ? ids.join(" ") : undefined;
}

type FieldProps = {
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  autoComplete: string;
  hint?: string;
  error?: string;
};

type TextFieldProps = FieldProps & {
  type?: "text" | "email";
};

export function TextField({
  id,
  label,
  registration,
  autoComplete,
  type = "text",
  hint,
  error,
}: TextFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        {...registration}
        id={id}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={getDescribedBy(id, hint, error)}
        className={`${inputClassName} mt-2 ${
          error ? "border-danger" : "border-line hover:border-ink-soft"
        }`}
      />
      {hint ? (
        <p id={`${id}-hint`} className="mt-2 text-xs leading-5 text-ink-soft">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm leading-5 text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function PasswordField({
  id,
  label,
  registration,
  autoComplete,
  hint,
  error,
}: FieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          {...registration}
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={getDescribedBy(id, hint, error)}
          className={`${inputClassName} pr-12 ${
            error ? "border-danger" : "border-line hover:border-ink-soft"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? `Ocultar ${label}` : `Mostrar ${label}`}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-[10px] text-ink-soft transition-colors hover:text-accent"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      {hint ? (
        <p id={`${id}-hint`} className="mt-2 text-xs leading-5 text-ink-soft">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm leading-5 text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type FormAlertProps = {
  id?: string;
  title: string;
  children: ReactNode;
};

export function FormAlert({ id, title, children }: FormAlertProps) {
  return (
    <div
      id={id}
      role="alert"
      className="border-l-4 border-danger bg-danger-soft px-4 py-3 text-danger"
    >
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-1 text-sm leading-6">{children}</p>
    </div>
  );
}

export function SubmitButton({
  busy,
  label = "Criar conta",
  busyLabel = "Criando conta...",
}: {
  busy: boolean;
  label?: string;
  busyLabel?: string;
}) {
  return (
    <button
      type="submit"
      disabled={busy}
      aria-busy={busy}
      className="flex h-12 w-full items-center justify-center rounded-[10px] bg-ink px-5 text-sm font-semibold text-background transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy ? busyLabel : label}
    </button>
  );
}

function EyeIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M2.25 12s3.5-6.75 9.75-6.75 9.75 6.75 9.75 6.75-3.5 6.75-9.75 6.75S2.25 12 2.25 12Z" />
      <circle cx="12" cy="12" r="2.75" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="m3 3 18 18" />
      <path d="M10.6 5.35A9.9 9.9 0 0 1 12 5.25c6.25 0 9.75 6.75 9.75 6.75a17.6 17.6 0 0 1-2.16 3.19M6.3 6.78A17.4 17.4 0 0 0 2.25 12s3.5 6.75 9.75 6.75c1.5 0 2.88-.35 4.1-.9" />
      <path d="M9.9 9.9a2.75 2.75 0 0 0 3.9 3.9" />
    </svg>
  );
}
