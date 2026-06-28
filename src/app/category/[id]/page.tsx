import { notFound } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getCategory, listItems } from "@/lib/db";
import { getPalette } from "@/lib/palette";
import { ItemCard } from "@/components/item-card";
import { EmptyState } from "@/components/empty-state";
import { CategoryHeaderActions } from "@/components/category-header-actions";
import { buttonClasses } from "@/components/button-styles";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function CategoryPage({ params }: Props) {
  const { id } = await params;
  const category = await getCategory(id);
  if (!category) notFound();

  const items = await listItems({ categoryId: id });
  const pal = getPalette(category.color);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-4">
          <div
            className={cn(
              "h-16 w-16 rounded-3xl flex items-center justify-center text-3xl",
              pal.softBg
            )}
          >
            {category.emoji}
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {category.name}
            </h1>
            <p className="text-sm text-[var(--muted)] mt-0.5">
              {category.itemCount} kayıt
            </p>
          </div>
        </div>
        <CategoryHeaderActions category={category} />
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Kayıtlar</h2>
        <Link
          href={`/item/new?categoryId=${category.id}`}
          className={buttonClasses("soft", "sm")}
        >
          <Plus className="h-4 w-4" />
          Bu kategoriye ekle
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          emoji={category.emoji}
          title="Bu kategori henüz boş"
          description="İlk kaydı ekleyip koleksiyonu başlat."
          actionHref={`/item/new?categoryId=${category.id}`}
          actionLabel="Kayıt ekle"
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
