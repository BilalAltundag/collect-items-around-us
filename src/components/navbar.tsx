import Link from "next/link";
import { Plus, Sprout } from "lucide-react";
import { buttonClasses } from "./button-styles";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)] group-hover:scale-105 transition-transform">
            <Sprout className="h-5 w-5" />
          </span>
          <span className="font-semibold tracking-tight leading-none">
            Etrafımdakiler
            <span className="block text-[11px] font-normal text-[var(--muted)]">
              minik bir doğa günlüğü
            </span>
          </span>
        </Link>

        <Link href="/item/new" className={buttonClasses("primary", "sm")}>
          <Plus className="h-4 w-4" />
          <span>Yeni ekle</span>
        </Link>
      </div>
    </header>
  );
}
