import type { PaletteKey } from "./palette";

export interface Photo {
  id: string;
  url: string;
  publicId: string | null; // Cloudinary public_id (silmek için), local'de null
  caption: string | null; // resmin altına yazılan açıklama
  width: number | null;
  height: number | null;
}

export interface Item {
  id: string;
  categoryId: string;
  title: string;
  description: string | null;
  takenAt: string | null; // ISO string — "çekilme zamanı"
  photos: Photo[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: PaletteKey;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

// İlişkili veri döndüren yardımcı tipler (UI için)
export interface ItemWithCategory extends Item {
  category: Category;
}

export interface CategoryWithCount extends Category {
  itemCount: number;
}
