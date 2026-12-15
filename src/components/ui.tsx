import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function buttonClass(variant: "primary" | "secondary" | "ghost" | "danger" = "primary") {
  return cn(
    "inline-flex min-h-11 items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    variant === "primary" && "bg-ift text-white hover:bg-ift-dark",
    variant === "secondary" && "border border-line bg-white text-ink hover:border-ift",
    variant === "ghost" && "text-ift hover:bg-ift-soft",
    variant === "danger" && "border border-accent/30 bg-white text-accent hover:bg-accent-soft",
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  className?: string;
}) {
  return (
    <Link href={href} className={cn(buttonClass(variant), className)} prefetch={false}>
      {children}
    </Link>
  );
}

export const fieldClass =
  "w-full rounded-md border border-line bg-white px-3 py-2 text-base text-ink shadow-sm placeholder:text-muted/70";

export function Field({
  label,
  name,
  hint,
  children,
}: {
  label: string;
  name: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${name}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  name,
  type = "text",
  required,
  defaultValue,
  hint,
  autoComplete,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  hint?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <Field label={label} name={name} hint={hint}>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-describedby={hint ? `${name}-hint` : undefined}
        className={fieldClass}
      />
    </Field>
  );
}

export function TextAreaField({
  label,
  name,
  required,
  defaultValue,
  hint,
  rows = 5,
}: {
  label: string;
  name: string;
  required?: boolean;
  defaultValue?: string;
  hint?: string;
  rows?: number;
}) {
  return (
    <Field label={label} name={name} hint={hint}>
      <textarea
        id={name}
        name={name}
        required={required}
        defaultValue={defaultValue}
        rows={rows}
        aria-describedby={hint ? `${name}-hint` : undefined}
        className={fieldClass}
      />
    </Field>
  );
}

export function SelectField({
  label,
  name,
  defaultValue,
  required,
  children,
  hint,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <Field label={label} name={name} hint={hint}>
      <select id={name} name={name} defaultValue={defaultValue} required={required} className={fieldClass}>
        {children}
      </select>
    </Field>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "blue" | "red" | "ochre" | "pine";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        tone === "neutral" && "bg-paper text-muted",
        tone === "blue" && "bg-ift-soft text-ift-dark",
        tone === "red" && "bg-accent-soft text-accent",
        tone === "ochre" && "bg-ochre-soft text-ochre",
        tone === "pine" && "bg-pine-soft text-pine",
      )}
    >
      {children}
    </span>
  );
}

export function Alert({ tone = "info", children }: { tone?: "info" | "danger" | "ok"; children: ReactNode }) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-4 py-3 text-sm",
        tone === "info" && "border-ift/20 bg-ift-soft text-ift-dark",
        tone === "danger" && "border-accent/30 bg-accent-soft text-accent",
        tone === "ok" && "border-pine/20 bg-pine-soft text-pine",
      )}
    >
      {children}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
      <p className="font-display text-2xl text-ink">{title}</p>
      <div className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{children}</div>
    </div>
  );
}

export function PageTitle({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="text-xs font-medium uppercase tracking-[0.16em] text-ift">{eyebrow}</p> : null}
        <h1 className="mt-1 font-display text-3xl leading-tight text-ink sm:text-4xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Monogram({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .filter((part) => part && part !== "&" && part !== "–")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-ift font-display text-sm text-white">
      {initials || "IF"}
    </span>
  );
}

export function DatabaseMessage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <h1 className="font-display text-3xl">La base n'est pas encore reliée</h1>
      <p className="mt-3 text-muted">
        Renseignez DATABASE_URL, puis lancez <span className="font-medium text-ink">npm run db:setup</span>. Le pas à pas
        est dans le README.
      </p>
    </div>
  );
}
