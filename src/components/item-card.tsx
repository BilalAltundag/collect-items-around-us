import Link from "next/link";
import { ImageIcon, CalendarDays } from "lucide-react";
import type { ItemWithCategory } from "@/lib/types";
import { getPalette } from "@/lib/palette";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function ItemCard({ item }: { item: ItemWithCategory }) {
  const cover = item.photos[0];
  const pal = getPalette(item.category.color);
  const date = formatDate(item.takenAt ?? item.createdAt);

  return (
    <Link
      href={`/item/${item.id}`}
      className="group block rounded-3xl border border-[var(--border)] bg-[var(--card)] overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all"
    >
      <div className="relative aspect-[4/3] bg-[var(--brand-soft)]/40 overflow-hidden">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover.url}
            alt={item.title}
            className="h-full w-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-[var(--muted)]">
            <ImageIcon className="h-8 w-8" />
          </div>
        )}
        <span
          className={cn(
            "absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur",
            pal.softBg,
            pal.text
          )}
        >
          <span>{item.category.emoji}</span>
          {item.category.name}
        </span>
        {item.photos.length > 1 && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 text-white px-2 py-0.5 text-xs backdrop-blur">
            <ImageIcon className="h-3 w-3" />
            {item.photos.length}
          </span>
        )}
      </div>
      <div className="p-3.5">
        <h3 className="font-medium leading-snug line-clamp-1">{item.title}</h3>
        {date && (
          <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--muted)]">
            <CalendarDays className="h-3.5 w-3.5" />
            {date}
          </p>
        )}
      </div>
    </Link>
  );
}
