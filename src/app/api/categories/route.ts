import { listCategories, createCategory } from "@/lib/db";
import { createCategorySchema } from "@/lib/validation";
import { ok, toErrorResponse } from "@/lib/api";
import type { PaletteKey } from "@/lib/palette";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await listCategories();
    return ok(categories);
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = createCategorySchema.parse(body);
    const category = await createCategory({
      name: data.name,
      emoji: data.emoji,
      color: data.color as PaletteKey | undefined,
    });
    return ok(category, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
