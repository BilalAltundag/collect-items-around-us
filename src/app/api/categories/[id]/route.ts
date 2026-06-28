import { getCategory, updateCategory, deleteCategory } from "@/lib/db";
import { deleteImage, isCloudinaryConfigured } from "@/lib/cloudinary";
import { updateCategorySchema } from "@/lib/validation";
import { ok, notFound, toErrorResponse } from "@/lib/api";
import type { PaletteKey } from "@/lib/palette";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const category = await getCategory(id);
    if (!category) return notFound("Kategori bulunamadı");
    return ok(category);
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PATCH(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data = updateCategorySchema.parse(body);
    const category = await updateCategory(id, {
      ...data,
      color: data.color as PaletteKey | undefined,
    });
    if (!category) return notFound("Kategori bulunamadı");
    return ok(category);
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const { ok: deleted, publicIds } = await deleteCategory(id);
    if (!deleted) return notFound("Kategori bulunamadı");
    if (isCloudinaryConfigured()) {
      await Promise.all(publicIds.map((pid) => deleteImage(pid)));
    }
    return ok({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
