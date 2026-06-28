import { z } from "zod";
import { PALETTE_KEYS } from "./palette";

const paletteEnum = z.enum(PALETTE_KEYS as [string, ...string[]]);

export const photoSchema = z.object({
  id: z.string().optional(),
  url: z.string().min(1),
  publicId: z.string().nullable().optional(),
  caption: z.string().max(500).nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, "İsim gerekli").max(60),
  emoji: z.string().trim().max(8).optional(),
  color: paletteEnum.optional(),
});

export const updateCategorySchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  emoji: z.string().trim().max(8).optional(),
  color: paletteEnum.optional(),
});

export const createItemSchema = z.object({
  categoryId: z.string().min(1, "Kategori seç"),
  title: z.string().trim().min(1, "Başlık gerekli").max(120),
  description: z.string().max(2000).nullable().optional(),
  takenAt: z.string().nullable().optional(),
  photos: z.array(photoSchema).optional(),
});

export const updateItemSchema = z.object({
  categoryId: z.string().min(1).optional(),
  title: z.string().trim().min(1).max(120).optional(),
  description: z.string().max(2000).nullable().optional(),
  takenAt: z.string().nullable().optional(),
  photos: z.array(photoSchema).optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type CreateItemInput = z.infer<typeof createItemSchema>;
