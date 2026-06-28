import Link from "next/link";
import { Sparkles } from "lucide-react";
import { listCategories, listItems } from "@/lib/db";
import { CategoryBoard } from "@/components/category-board";
import { ItemCard } from "@/components/item-card";
import { EmptyState } from "@/components/empty-state";

export const dynamic = "force-dynamic";

function greeting() {
  const h = new Date().getHours();
  if (h < 6) return "İyi geceler";
  if (h < 12) return "Günaydın";
  if (h < 18) return "Merhaba";
  return "İyi akşamlar";
}

export default async function HomePage() {
  const [categories, recent] = await Promise.all([
    listCategories(),
    listItems({ limit: 8 }),
  ]);

  const totalItems = categories.reduce((s, c) => s + c.itemCount, 0);

  return (
    <div className="space-y-10">
      <section className="animate-pop-in">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand)] px-3 py-1 text-xs font-medium">
          <Sparkles className="h-3.5 w-3.5" />
          {totalItems > 0 ? `${totalItems} keşif kayıtlı` : "yeni bir başlangıç"}
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight">
          {greeting()}! Bugün ne keşfettin?
        </h1>
        <p className="mt-1.5 text-[var(--muted)] max-w-prose">
          Etrafındaki bitkileri, ağaçları, hayvanları ve aklına eseni topla.
          Fotoğrafını çek, birkaç kelime yaz, tarihini bırak — sonra dönüp
          gülümse.
        </p>
      </section>

      <CategoryBoard initialCategories={categories} />

      <section>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-base font-semibold">Son eklenenler</h2>
          {recent.length > 0 && (
            <Link
              href="/all"
              className="text-sm text-[var(--brand)] font-medium hover:underline"
            >
              tümünü gör
            </Link>
          )}
        </div>

        {recent.length === 0 ? (
          <EmptyState
            emoji="🌱"
            title="Henüz bir şey eklemedin"
            description="İlk keşfini eklemeye ne dersin? Bir yaprak, bir kuş, bir taş…"
            actionHref="/item/new"
            actionLabel="İlk kaydı ekle"
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {recent.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
