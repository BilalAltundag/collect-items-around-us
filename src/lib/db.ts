import { randomUUID } from "crypto";
import type {
  Category,
  CategoryWithCount,
  Item,
  ItemWithCategory,
} from "./types";
import type { PaletteKey } from "./palette";
import { getSupabaseAdmin } from "./supabase/server";
import {
  mapCategory,
  mapItem,
  collectPublicIds,
} from "./supabase/mappers";
import type { CategoryRow, ItemRow, PhotoRow } from "./supabase/database.types";

/**
 * Supabase (PostgreSQL) veri katmanı.
 * Tüm erişim sunucu tarafında service role ile yapılır.
 */

type ItemQueryRow = ItemRow & {
  category: CategoryRow;
  photos: PhotoRow[];
};

function sortItems(items: ItemWithCategory[]) {
  return items.sort((a, b) => {
    const ta = new Date(a.takenAt ?? a.createdAt).getTime();
    const tb = new Date(b.takenAt ?? b.createdAt).getTime();
    return tb - ta;
  });
}

function toItemWithCategory(row: ItemQueryRow): ItemWithCategory {
  return {
    ...mapItem(row, row.photos ?? []),
    category: mapCategory(row.category),
  };
}

async function fetchItemById(id: string): Promise<Item | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("items")
    .select("*, photos(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as ItemRow & { photos?: PhotoRow[] };
  return mapItem(row, row.photos ?? []);
}

// --- Kategori işlemleri ---

export async function listCategories(): Promise<CategoryWithCount[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("categories")
    .select("*, items(count)")
    .order("name");

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const r = row as CategoryRow & { items?: { count: number }[] };
    return {
      ...mapCategory(r),
      itemCount: r.items?.[0]?.count ?? 0,
    };
  });
}

export async function getCategory(
  id: string
): Promise<CategoryWithCount | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("categories")
    .select("*, items(count)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const r = data as CategoryRow & { items?: { count: number }[] };
  return {
    ...mapCategory(r),
    itemCount: r.items?.[0]?.count ?? 0,
  };
}

export async function createCategory(input: {
  name: string;
  emoji?: string;
  color?: PaletteKey;
}): Promise<Category> {
  const supabase = getSupabaseAdmin();
  const name = input.name.trim();

  const { data: existing } = await supabase
    .from("categories")
    .select("id")
    .ilike("name", name)
    .maybeSingle();

  if (existing) {
    throw new Error("Bu isimde bir kategori zaten var.");
  }

  const { data, error } = await supabase
    .from("categories")
    .insert({
      name,
      emoji: input.emoji?.trim() || "📦",
      color: input.color ?? "slate",
      is_default: false,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("Bu isimde bir kategori zaten var.");
    }
    throw new Error(error.message);
  }

  return mapCategory(data as CategoryRow);
}

export async function updateCategory(
  id: string,
  input: { name?: string; emoji?: string; color?: PaletteKey }
): Promise<Category | null> {
  const supabase = getSupabaseAdmin();
  const patch: Record<string, string> = {};
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.emoji !== undefined) patch.emoji = input.emoji.trim() || "📦";
  if (input.color !== undefined) patch.color = input.color;

  if (Object.keys(patch).length === 0) {
    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return data ? mapCategory(data as CategoryRow) : null;
  }

  const { data, error } = await supabase
    .from("categories")
    .update(patch)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return mapCategory(data as CategoryRow);
}

export async function deleteCategory(
  id: string
): Promise<{ ok: boolean; publicIds: string[] }> {
  const supabase = getSupabaseAdmin();

  const { data: items, error: fetchError } = await supabase
    .from("items")
    .select("photos(public_id)")
    .eq("category_id", id);

  if (fetchError) throw new Error(fetchError.message);

  const publicIds =
    items?.flatMap((item) => {
      const photos = item.photos as unknown as { public_id: string | null }[];
      return collectPublicIds(photos ?? []);
    }) ?? [];

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);

  return { ok: true, publicIds };
}

// --- Öğe işlemleri ---

export async function listItems(options?: {
  categoryId?: string;
  search?: string;
  limit?: number;
}): Promise<ItemWithCategory[]> {
  const supabase = getSupabaseAdmin();
  let query = supabase
    .from("items")
    .select("*, category:categories(*), photos(*)");

  if (options?.categoryId) {
    query = query.eq("category_id", options.categoryId);
  }

  const q = options?.search?.trim();
  if (q) {
    query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  let items = (data as ItemQueryRow[] | null)?.map(toItemWithCategory) ?? [];

  // Fotoğraf alt yazılarında arama (Postgres tarafında basit değil)
  if (q) {
    const lower = q.toLowerCase();
    items = items.filter(
      (i) =>
        i.title.toLowerCase().includes(lower) ||
        (i.description ?? "").toLowerCase().includes(lower) ||
        i.photos.some((p) => (p.caption ?? "").toLowerCase().includes(lower))
    );
  }

  items = sortItems(items);
  if (options?.limit) items = items.slice(0, options.limit);
  return items;
}

export async function getItem(id: string): Promise<ItemWithCategory | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("items")
    .select("*, category:categories(*), photos(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return toItemWithCategory(data as ItemQueryRow);
}

export interface PhotoInput {
  id?: string;
  url: string;
  publicId?: string | null;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
}

export async function createItem(input: {
  categoryId: string;
  title: string;
  description?: string | null;
  takenAt?: string | null;
  photos?: PhotoInput[];
}): Promise<Item> {
  const supabase = getSupabaseAdmin();

  const { data: category } = await supabase
    .from("categories")
    .select("id")
    .eq("id", input.categoryId)
    .maybeSingle();

  if (!category) throw new Error("Kategori bulunamadı.");

  const { data: item, error } = await supabase
    .from("items")
    .insert({
      category_id: input.categoryId,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      taken_at: input.takenAt || null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  const inserted = item as ItemRow;
  const photos = input.photos ?? [];
  if (photos.length > 0) {
    const { error: photoError } = await supabase.from("photos").insert(
      photos.map((p, index) => ({
        id: p.id ?? randomUUID(),
        item_id: inserted.id,
        url: p.url,
        public_id: p.publicId ?? null,
        caption: p.caption?.trim() || null,
        width: p.width ?? null,
        height: p.height ?? null,
        sort_order: index,
      }))
    );
    if (photoError) throw new Error(photoError.message);
  }

  return (await fetchItemById(inserted.id))!;
}

export async function updateItem(
  id: string,
  input: {
    categoryId?: string;
    title?: string;
    description?: string | null;
    takenAt?: string | null;
    photos?: PhotoInput[];
  }
): Promise<{ item: Item | null; removedPublicIds: string[] }> {
  const supabase = getSupabaseAdmin();

  const { data: existingItem } = await supabase
    .from("items")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (!existingItem) return { item: null, removedPublicIds: [] };

  if (input.categoryId !== undefined) {
    const { data: category } = await supabase
      .from("categories")
      .select("id")
      .eq("id", input.categoryId)
      .maybeSingle();
    if (!category) throw new Error("Kategori bulunamadı.");
  }

  const patch: Record<string, string | null> = {};
  if (input.categoryId !== undefined) patch.category_id = input.categoryId;
  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.description !== undefined)
    patch.description = input.description?.trim() || null;
  if (input.takenAt !== undefined) patch.taken_at = input.takenAt || null;

  if (Object.keys(patch).length > 0) {
    const { error } = await supabase.from("items").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
  }

  let removedPublicIds: string[] = [];

  if (input.photos !== undefined) {
    const { data: existingPhotos, error: photoFetchError } = await supabase
      .from("photos")
      .select("id, public_id")
      .eq("item_id", id);

    if (photoFetchError) throw new Error(photoFetchError.message);

    const keptIds = new Set(
      input.photos.map((p) => p.id).filter((pid): pid is string => Boolean(pid))
    );

    removedPublicIds = collectPublicIds(
      ((existingPhotos ?? []) as { id: string; public_id: string | null }[]).filter(
        (p) => !keptIds.has(p.id)
      )
    );

    const { error: deleteError } = await supabase
      .from("photos")
      .delete()
      .eq("item_id", id);
    if (deleteError) throw new Error(deleteError.message);

    if (input.photos.length > 0) {
      const { error: insertError } = await supabase.from("photos").insert(
        input.photos.map((p, index) => ({
          id: p.id ?? randomUUID(),
          item_id: id,
          url: p.url,
          public_id: p.publicId ?? null,
          caption: p.caption?.trim() || null,
          width: p.width ?? null,
          height: p.height ?? null,
          sort_order: index,
        }))
      );
      if (insertError) throw new Error(insertError.message);
    }
  }

  const item = await fetchItemById(id);
  return { item, removedPublicIds };
}

export async function deleteItem(
  id: string
): Promise<{ ok: boolean; publicIds: string[] }> {
  const supabase = getSupabaseAdmin();

  const { data: photos, error: fetchError } = await supabase
    .from("photos")
    .select("public_id")
    .eq("item_id", id);

  if (fetchError) throw new Error(fetchError.message);

  const publicIds = collectPublicIds(photos ?? []);

  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) throw new Error(error.message);

  return { ok: true, publicIds };
}
