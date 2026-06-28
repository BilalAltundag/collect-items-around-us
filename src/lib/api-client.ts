import type {
  Category,
  CategoryWithCount,
  Item,
  ItemWithCategory,
} from "./types";
import type { PaletteKey } from "./palette";

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string })?.error || "İstek başarısız");
  }
  return data as T;
}

// --- Kategoriler ---
export const api = {
  listCategories: () => req<CategoryWithCount[]>("/api/categories"),

  createCategory: (input: {
    name: string;
    emoji?: string;
    color?: PaletteKey;
  }) =>
    req<Category>("/api/categories", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  updateCategory: (
    id: string,
    input: { name?: string; emoji?: string; color?: PaletteKey }
  ) =>
    req<Category>(`/api/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),

  deleteCategory: (id: string) =>
    req<{ ok: boolean }>(`/api/categories/${id}`, { method: "DELETE" }),

  // --- Öğeler ---
  createItem: (input: {
    categoryId: string;
    title: string;
    description?: string | null;
    takenAt?: string | null;
    photos?: PhotoPayload[];
  }) =>
    req<Item>("/api/items", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  updateItem: (
    id: string,
    input: {
      categoryId?: string;
      title?: string;
      description?: string | null;
      takenAt?: string | null;
      photos?: PhotoPayload[];
    }
  ) =>
    req<Item>(`/api/items/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),

  deleteItem: (id: string) =>
    req<{ ok: boolean }>(`/api/items/${id}`, { method: "DELETE" }),

  getItem: (id: string) => req<ItemWithCategory>(`/api/items/${id}`),

  // --- Görsel yükleme ---
  uploadImage: async (file: File): Promise<UploadResult> => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        (data as { error?: string })?.error || "Yükleme başarısız"
      );
    }
    return data as UploadResult;
  },
};

export interface PhotoPayload {
  id?: string;
  url: string;
  publicId?: string | null;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface UploadResult {
  url: string;
  publicId: string | null;
  width: number | null;
  height: number | null;
  local?: boolean;
}
