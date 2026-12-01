import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ChatLink } from "@/components/ChatLink";

export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-6">
      <ChatLink />
      {children}
    </main>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-3xl border-2 border-neutral-700 bg-neutral-900 p-4 ${className}`}
    >
      {children}
    </div>
  );
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" }) {
  const base =
    "min-h-13 w-full rounded-2xl px-4 py-3 text-base font-extrabold shadow-[0_4px_0_0_rgb(0_0_0/0.35)] transition active:translate-y-1 active:shadow-none disabled:opacity-40 disabled:shadow-none disabled:active:translate-y-0";
  const look =
    variant === "primary"
      ? "bg-violet-600 text-white hover:bg-violet-500"
      : "bg-neutral-800 text-neutral-100 hover:bg-neutral-700";
  return <button className={`${base} ${look} ${className}`} {...props} />;
}

export const inputClass =
  "min-h-12 w-full rounded-2xl border-2 border-neutral-700 bg-neutral-800 px-3 py-2 text-base text-neutral-100 placeholder:text-neutral-500";

/** Auswahl aus wenigen Möglichkeiten als große Tasten (2–3 Spalten). */
export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange(v: T): void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1">
      <p className="text-sm text-neutral-500">{label}</p>
      <div className={`grid gap-2 ${options.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`min-h-12 rounded-2xl px-3 py-2 font-bold transition ${
              value === o.value
                ? "bg-violet-600 text-white shadow-[0_3px_0_0_rgb(0_0_0/0.35)]"
                : "bg-neutral-800 text-neutral-100 hover:bg-neutral-700"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
