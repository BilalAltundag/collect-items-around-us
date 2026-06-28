"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { CategoryWithCount } from "@/lib/types";
import {
  EMOJI_SUGGESTIONS,
  PALETTE,
  PALETTE_KEYS,
  type PaletteKey,
} from "@/lib/palette";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { Modal } from "./modal";
import { Button, Input, Label } from "./ui";

export function CategoryHeaderActions({
  category,
}: {
  category: CategoryWithCount;
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  async function remove() {
    setDeleting(true);
    try {
      await api.deleteCategory(category.id);
      toast.success("Kategori silindi");
      router.push("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Silinemedi");
      setDeleting(false);
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <Button
        variant="outline"
        size="icon"
        aria-label="Düzenle"
        onClick={() => setEditing(true)}
      >
        <Pencil className="h-4 w-4" />
      </Button>
      {!category.isDefault && (
        <Button
          variant="outline"
          size="icon"
          aria-label="Sil"
          onClick={() => setConfirming(true)}
          className="text-rose-600 hover:bg-rose-50"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Kategoriyi düzenle"
      >
        <EditCategoryForm
          category={category}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            router.refresh();
          }}
        />
      </Modal>

      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Kategoriyi sil?"
        description={`"${category.name}" ve içindeki ${category.itemCount} kayıt kalıcı olarak silinecek.`}
      >
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() => setConfirming(false)}
            className="flex-1"
          >
            Vazgeç
          </Button>
          <Button
            variant="danger"
            loading={deleting}
            onClick={remove}
            className="flex-1"
          >
            Evet, sil
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function EditCategoryForm({
  category,
  onClose,
  onSaved,
}: {
  category: CategoryWithCount;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = React.useState(category.name);
  const [emoji, setEmoji] = React.useState(category.emoji);
  const [color, setColor] = React.useState<PaletteKey>(category.color);
  const [saving, setSaving] = React.useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Bir isim ver");
      return;
    }
    setSaving(true);
    try {
      await api.updateCategory(category.id, { name: name.trim(), emoji, color });
      toast.success("Güncellendi");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Olmadı");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div>
        <Label htmlFor="edit-name">İsim</Label>
        <Input
          id="edit-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
      </div>
      <div>
        <Label>Emoji</Label>
        <div className="flex flex-wrap gap-1.5">
          {Array.from(new Set([emoji, ...EMOJI_SUGGESTIONS])).map((em) => (
            <button
              type="button"
              key={em}
              onClick={() => setEmoji(em)}
              className={cn(
                "h-10 w-10 rounded-xl text-xl flex items-center justify-center transition-all",
                emoji === em
                  ? "bg-[var(--brand-soft)] ring-2 ring-[var(--brand)]"
                  : "hover:bg-black/5"
              )}
            >
              {em}
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label>Renk</Label>
        <div className="flex flex-wrap gap-2">
          {PALETTE_KEYS.map((key) => (
            <button
              type="button"
              key={key}
              onClick={() => setColor(key)}
              aria-label={key}
              className={cn(
                "h-8 w-8 rounded-full transition-all",
                PALETTE[key].dot,
                color === key
                  ? "ring-2 ring-offset-2 ring-[var(--foreground)] scale-110"
                  : "hover:scale-105"
              )}
            />
          ))}
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
          Vazgeç
        </Button>
        <Button type="submit" loading={saving} className="flex-1">
          Kaydet
        </Button>
      </div>
    </form>
  );
}
