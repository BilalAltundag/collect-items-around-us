import { cn } from "@/lib/utils";

// Bu dosya bilerek "use client" içermez; hem server hem client bileşenleri
// buttonClasses() çağırabilsin diye stil yardımcısı burada tutulur.

export type ButtonVariant =
  | "primary"
  | "soft"
  | "ghost"
  | "outline"
  | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-2 font-medium rounded-2xl transition-all duration-150 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--brand)] cursor-pointer select-none";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--brand)] text-white shadow-sm hover:brightness-105 hover:shadow",
  soft: "bg-[var(--brand-soft)] text-[var(--brand)] hover:brightness-97",
  ghost: "text-[var(--foreground)] hover:bg-black/5",
  outline:
    "border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-black/[0.03]",
  danger: "bg-rose-500 text-white hover:bg-rose-600 shadow-sm",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "h-10 w-10",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md"
) {
  return cn(base, variants[variant], sizes[size]);
}
