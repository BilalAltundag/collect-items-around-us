import type { Category, Item, Photo } from "@/lib/types";
import type { PaletteKey } from "@/lib/palette";
import type { CategoryRow, ItemRow, PhotoRow } from "./database.types";

export function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    emoji: row.emoji,
    color: row.color as PaletteKey,
    isDefault: row.is_default,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapPhoto(row: PhotoRow): Photo {
  return {
    id: row.id,
    url: row.url,
    publicId: row.public_id,
    caption: row.caption,
    width: row.width,
    height: row.height,
  };
}

export function mapItem(
  row: ItemRow,
  photos: PhotoRow[] = []
): Item {
  return {
    id: row.id,
    categoryId: row.category_id,
    title: row.title,
    description: row.description,
    takenAt: row.taken_at,
    photos: photos
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(mapPhoto),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function collectPublicIds(
  photos: { public_id: string | null }[]
): string[] {
  return photos
    .map((p) => p.public_id)
    .filter((id): id is string => Boolean(id));
}
