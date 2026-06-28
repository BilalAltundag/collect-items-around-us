"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Clock } from "lucide-react";
import { toast } from "sonner";
import type { CategoryWithCount, ItemWithCategory } from "@/lib/types";
import { api, type PhotoPayload } from "@/lib/api-client";
import { Button, Input, Label, Textarea, Spinner } from "./ui";
import { ImageUploader, type DraftPhoto } from "./image-uploader";
import { AddCategoryModal } from "./category-board";
import { Modal } from "./modal";
import { toLocalInputValue, localInputToISO } from "@/lib/utils";
import { getPalette } from "@/lib/palette";
import { cn } from "@/lib/utils";

function toDraft(p: ItemWithCategory["photos"][number]): DraftPhoto {
  return {
    key: p.id,
    id: p.id,
    url: p.url,
    publicId: p.publicId,
    caption: p.caption ?? "",
    width: p.width,
    height: p.height,
    status: "done",
  };
}

export function ItemForm({
  mode,
  initialItem,
  defaultCategoryId,
}: {
  mode: "create" | "edit";
  initialItem?: ItemWithCategory;
  defaultCategoryId?: string;
}) {
  const router = useRouter();

  const [categories, setCategories] = React.useState<CategoryWithCount[]>([]);
  const [loadingCats, setLoadingCats] = React.useState(true);
  const [addCatOpen, setAddCatOpen] = React.useState(false);

  const [categoryId, setCategoryId] = React.useState(
    initialItem?.categoryId ?? defaultCategoryId ?? ""
  );
  const [title, setTitle] = React.useState(initialItem?.title ?? "");
  const [description, setDescription] = React.useState(
    initialItem?.description ?? ""
  );
  const [takenAt, setTakenAt] = React.useState(
    toLocalInputValue(initialItem?.takenAt ?? null)
  );
  const [photos, setPhotos] = React.useState<DraftPhoto[]>(
    initialItem ? initialItem.photos.map(toDraft) : []
  );

  const [saving, setSaving] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      try {
        const cats = await api.listCategories();
        setCategories(cats);
        setCategoryId((current) => {
          if (current) return current;
          if (defaultCategoryId) return defaultCategoryId;
          return cats[0]?.id ?? "";
        });
      } catch {
        toast.error("Kategoriler yüklenemedi");
      } finally {
        setLoadingCats(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const uploading = photos.some((p) => p.status === "uploading");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryId) return toast.error("Bir kategori seç");
    if (!title.trim()) return toast.error("Bir başlık yaz");
    if (uploading) return toast.error("Görseller hâlâ yükleniyor, bekle 🙂");

    const payloadPhotos: PhotoPayload[] = photos
      .filter((p) => p.status === "done")
      .map((p) => ({
        id: p.id,
        url: p.url,
        publicId: p.publicId,
        caption: p.caption.trim() || null,
        width: p.width,
        height: p.height,
      }));

    setSaving(true);
    try {
      if (mode === "create") {
        const item = await api.createItem({
          categoryId,
          title: title.trim(),
          description: description.trim() || null,
          takenAt: localInputToISO(takenAt),
          photos: payloadPhotos,
        });
        toast.success("Eklendi 🌟");
        router.push(`/item/${item.id}`);
      } else if (initialItem) {
        await api.updateItem(initialItem.id, {
          categoryId,
          title: title.trim(),
          description: description.trim() || null,
          takenAt: localInputToISO(takenAt),
          photos: payloadPhotos,
        });
        toast.success("Güncellendi");
        router.push(`/item/${initialItem.id}`);
        router.refresh();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Kaydedilemedi");
      setSaving(false);
    }
  }

  async function remove() {
    if (!initialItem) return;
    setSaving(true);
    try {
      await api.deleteItem(initialItem.id);
      toast.success("Silindi");
      router.push(`/category/${initialItem.categoryId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Silinemedi");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {/* Kategori seçimi */}
      <div>
        <Label>Kategori</Label>
        {loadingCats ? (
          <div className="flex items-center gap-2 text-sm text-[var(--muted)] h-11">
            <Spinner className="h-4 w-4" /> yükleniyor…
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const pal = getPalette(c.color);
              const active = c.id === categoryId;
              return (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => setCategoryId(c.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-sm font-medium border transition-all cursor-pointer",
                    active
                      ? cn(pal.softBg, pal.text, "border-transparent ring-2", pal.ring)
                      : "bg-[var(--card)] border-[var(--border)] hover:bg-black/[0.03]"
                  )}
                >
                  {c.emoji} {c.name}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setAddCatOpen(true)}
              className="rounded-full px-3 py-1.5 text-sm font-medium border border-dashed border-[var(--border)] text-[var(--muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> yeni
            </button>
          </div>
        )}
      </div>

      {/* Başlık */}
      <div>
        <Label htmlFor="title">Başlık</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Mesela: Bahçedeki kırmızı gül"
        />
      </div>

      {/* Fotoğraflar */}
      <div>
        <Label>Fotoğraflar</Label>
        <ImageUploader value={photos} onChange={setPhotos} />
      </div>

      {/* Açıklama */}
      <div>
        <Label htmlFor="desc">Açıklama</Label>
        <Textarea
          id="desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Nerede buldun, neye benziyor, aklında ne kaldı…"
        />
      </div>

      {/* Tarih / çekilme zamanı */}
      <div>
        <Label htmlFor="takenAt" className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" /> Çekilme zamanı
        </Label>
        <Input
          id="takenAt"
          type="datetime-local"
          value={takenAt}
          onChange={(e) => setTakenAt(e.target.value)}
        />
        <p className="text-xs text-[var(--muted)] mt-1.5">
          Boş bırakırsan eklediğin an kullanılır.
        </p>
      </div>

      {/* Aksiyonlar */}
      <div className="flex items-center gap-2 pt-2">
        <Button type="submit" loading={saving} size="lg" className="flex-1">
          {mode === "create" ? "Kaydet" : "Değişiklikleri kaydet"}
        </Button>
        {mode === "edit" && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setConfirmDelete(true)}
            className="text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      <AddCategoryModal
        open={addCatOpen}
        onClose={() => setAddCatOpen(false)}
        onCreated={async () => {
          setAddCatOpen(false);
          const cats = await api.listCategories();
          setCategories(cats);
        }}
      />

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Bu kaydı sil?"
        description="Fotoğraflarıyla birlikte kalıcı olarak silinecek."
      >
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() => setConfirmDelete(false)}
            className="flex-1"
          >
            Vazgeç
          </Button>
          <Button
            variant="danger"
            loading={saving}
            onClick={remove}
            className="flex-1"
          >
            Evet, sil
          </Button>
        </div>
      </Modal>
    </form>
  );
}
