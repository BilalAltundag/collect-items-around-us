import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getItem } from "@/lib/db";
import { ItemForm } from "@/components/item-form";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditItemPage({ params }: Props) {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) notFound();

  return (
    <div className="max-w-xl mx-auto">
      <Link
        href={`/item/${item.id}`}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--foreground)] mb-4 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> geri
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight mb-6">
        Kaydı düzenle
      </h1>
      <ItemForm mode="edit" initialItem={item} />
    </div>
  );
}
