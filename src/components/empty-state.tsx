import Link from "next/link";
import { buttonClasses } from "./button-styles";
import { Plus } from "lucide-react";

export function EmptyState({
  emoji = "🌿",
  title,
  description,
  actionHref,
  actionLabel,
}: {
  emoji?: string;
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--card)]/50 px-6 py-12 text-center flex flex-col items-center">
      <div className="text-4xl mb-3">{emoji}</div>
      <h3 className="font-medium">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--muted)] mt-1.5 max-w-sm">
          {description}
        </p>
      )}
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className={`${buttonClasses("primary", "md")} mt-5`}
        >
          <Plus className="h-4 w-4" />
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
