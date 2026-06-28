import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ItemForm } from "@/components/item-form";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ categoryId?: string }> };

export default async function NewItemPage({ searchParams }: Props) {
  const { categoryId } = await searchParams;

  return (
    <div className="max-w-xl mx-auto">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--foreground)] mb-4 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> geri
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight mb-6">
        Yeni keşif ekle
      </h1>
      <ItemForm mode="create" defaultCategoryId={categoryId} />
    </div>
  );
}
