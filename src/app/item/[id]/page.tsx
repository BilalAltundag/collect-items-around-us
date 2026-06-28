import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Pencil, ImageIcon } from "lucide-react";
import { getItem } from "@/lib/db";
import { getPalette } from "@/lib/palette";
import { formatDateTime } from "@/lib/utils";
import { buttonClasses } from "@/components/button-styles";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function ItemDetailPage({ params }: Props) {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) notFound();

  const pal = getPalette(item.category.color);
  const when = formatDateTime(item.takenAt ?? item.createdAt);

  return (
    <article className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/category/${item.categoryId}`}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> {item.category.name}
        </Link>
        <Link
          href={`/item/${item.id}/edit`}
          className={buttonClasses("outline", "sm")}
        >
          <Pencil className="h-4 w-4" /> Düzenle
        </Link>
      </div>

      <header>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
            pal.softBg,
            pal.text
          )}
        >
          <span>{item.category.emoji}</span>
          {item.category.name}
        </span>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          {item.title}
        </h1>
        {when && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--muted)]">
            <CalendarDays className="h-4 w-4" />
            {when}
          </p>
        )}
      </header>

      {item.description && (
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
          {item.description}
        </p>
      )}

      {item.photos.length > 0 ? (
        <div className="space-y-5">
          {item.photos.map((photo) => (
            <figure key={photo.id} className="space-y-2">
              <div className="rounded-3xl overflow-hidden border border-[var(--border)] bg-black/[0.02]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.caption ?? item.title}
                  className="w-full h-auto object-contain"
                />
              </div>
              {photo.caption && (
                <figcaption className="text-sm text-[var(--muted)] text-center px-2">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-[var(--border)] py-12 flex flex-col items-center text-[var(--muted)]">
          <ImageIcon className="h-8 w-8 mb-2" />
          <span className="text-sm">Bu kayıtta fotoğraf yok</span>
        </div>
      )}
    </article>
  );
}
