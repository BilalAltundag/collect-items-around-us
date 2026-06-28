import { listItems, createItem } from "@/lib/db";
import { createItemSchema } from "@/lib/validation";
import { ok, toErrorResponse } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId") ?? undefined;
    const search = searchParams.get("search") ?? undefined;
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? Number(limitParam) : undefined;

    const items = await listItems({ categoryId, search, limit });
    return ok(items);
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = createItemSchema.parse(body);
    const item = await createItem(data);
    return ok(item, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
