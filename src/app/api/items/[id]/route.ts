import { getItem, updateItem, deleteItem } from "@/lib/db";
import { deleteImage, isCloudinaryConfigured } from "@/lib/cloudinary";
import { updateItemSchema } from "@/lib/validation";
import { ok, notFound, toErrorResponse } from "@/lib/api";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const item = await getItem(id);
    if (!item) return notFound("Öğe bulunamadı");
    return ok(item);
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PATCH(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data = updateItemSchema.parse(body);
    const { item, removedPublicIds } = await updateItem(id, data);
    if (!item) return notFound("Öğe bulunamadı");
    if (isCloudinaryConfigured()) {
      await Promise.all(removedPublicIds.map((pid) => deleteImage(pid)));
    }
    return ok(item);
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const { ok: deleted, publicIds } = await deleteItem(id);
    if (!deleted) return notFound("Öğe bulunamadı");
    if (isCloudinaryConfigured()) {
      await Promise.all(publicIds.map((pid) => deleteImage(pid)));
    }
    return ok({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
