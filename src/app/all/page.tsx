"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import type { CategoryWithCount, ItemWithCategory } from "@/lib/types";
import { api } from "@/lib/api-client";
import { ItemCard } from "@/components/item-card";
import { EmptyState } from "@/components/empty-state";
import { Input, Spinner } from "@/components/ui";
import { getPalette } from "@/lib/palette";
import { cn } from "@/lib/utils";

export default function AllItemsPage() {
  const [categories, setCategories] = React.useState<CategoryWithCount[]>([]);
  const [items, setItems] = React.useState<ItemWithCategory[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const [activeCat, setActiveCat] = React.useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const [cats, list] = await Promise.all([
          api.listCategories(),
          fetch("/api/items").then((r) => r.json()),
        ]);
        setCategories(cats);
        setItems(list);
      } catch {
        toast.error("Kayıtlar yüklenemedi");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (activeCat && i.categoryId !== activeCat) return false;
      if (!q) return true;
      return (
        i.title.toLowerCase().includes(q) ||
        (i.description ?? "").toLowerCase().includes(q) ||
        i.photos.some((p) => (p.caption ?? "").toLowerCase().includes(q))
      );
    });
  }, [items, query, activeCat]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tüm kayıtlar</h1>
        <p className="text-sm text-[var(--muted)] mt-0.5">
          Koleksiyonunun tamamı bir arada.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Başlık, açıklama veya not içinde ara…"
          className="pl-10"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <FilterChip
          active={activeCat === null}
          onClick={() => setActiveCat(null)}
          label="Tümü"
        />
        {categories.map((c) => (
          <FilterChip
            key={c.id}
            active={activeCat === c.id}
            onClick={() => setActiveCat(c.id)}
            label={`${c.emoji} ${c.name}`}
            colorKey={c.color}
          />
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-[var(--muted)]">
          <Spinner />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          emoji="🔍"
          title="Sonuç yok"
          description="Aramanı değiştir ya da yeni bir kayıt ekle."
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  colorKey,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  colorKey?: string;
}) {
  const pal = colorKey ? getPalette(colorKey) : null;
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full px-3.5 py-1.5 text-sm font-medium border transition-all cursor-pointer",
        active
          ? pal
            ? cn(pal.softBg, pal.text, "border-transparent")
            : "bg-[var(--foreground)] text-[var(--background)] border-transparent"
          : "bg-[var(--card)] border-[var(--border)] hover:bg-black/[0.03]"
      )}
    >
      {label}
    </button>
  );
}
