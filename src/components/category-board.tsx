"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { CategoryWithCount } from "@/lib/types";
import {
  getPalette,
  EMOJI_SUGGESTIONS,
  PALETTE_KEYS,
  PALETTE,
  type PaletteKey,
} from "@/lib/palette";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { Modal } from "./modal";
import { Button, Input, Label } from "./ui";

export function CategoryBoard({
  initialCategories,
}: {
  initialCategories: CategoryWithCount[];
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  return (
    <section>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-base font-semibold">Kategoriler</h2>
        <button
          onClick={() => setOpen(true)}
          className="text-sm text-[var(--brand)] font-medium hover:underline cursor-pointer"
        >
          + kategori ekle
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {initialCategories.map((c) => {
          const pal = getPalette(c.color);
          return (
            <Link
              key={c.id}
              href={`/category/${c.id}`}
              className="group rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4 hover:shadow-md hover:-translate-y-0.5 transition-all"
            >
              <div
                className={cn(
                  "h-12 w-12 rounded-2xl flex items-center justify-center text-2xl mb-3",
                  pal.softBg
                )}
              >
                {c.emoji}
              </div>
              <div className="font-medium leading-tight line-clamp-1">
                {c.name}
              </div>
              <div className="text-xs text-[var(--muted)] mt-0.5">
                {c.itemCount} kayıt
              </div>
            </Link>
          );
        })}

        <button
          onClick={() => setOpen(true)}
          className="rounded-3xl border-2 border-dashed border-[var(--border)] p-4 flex flex-col items-center justify-center gap-2 text-[var(--muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors min-h-[112px] cursor-pointer"
        >
          <Plus className="h-6 w-6" />
          <span className="text-sm font-medium">Yeni kategori</span>
        </button>
      </div>

      <AddCategoryModal
        open={open}
        onClose={() => setOpen(false)}
        onCreated={() => {
          setOpen(false);
          router.refresh();
        }}
      />
    </section>
  );
}

export function AddCategoryModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Yeni kategori"
      description="Mesela: Mantarlar, Kuşlar, Taşlar, Bulutlar…"
    >
      {/* Modal kapalıyken bu form unmount olur, böylece her açılışta sıfırlanır */}
      <AddCategoryForm onClose={onClose} onCreated={onCreated} />
    </Modal>
  );
}

function AddCategoryForm({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = React.useState("");
  const [emoji, setEmoji] = React.useState("📦");
  const [color, setColor] = React.useState<PaletteKey>("slate");
  const [saving, setSaving] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Bir isim ver");
      return;
    }
    setSaving(true);
    try {
      await api.createCategory({ name: name.trim(), emoji, color });
      toast.success("Kategori eklendi 🎉");
      onCreated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Eklenemedi");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="cat-name">İsim</Label>
          <Input
            id="cat-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Kategori adı"
            autoFocus
          />
        </div>

        <div>
          <Label>Emoji</Label>
          <div className="flex flex-wrap gap-1.5">
            {EMOJI_SUGGESTIONS.map((em) => (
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
            Ekle
          </Button>
        </div>
    </form>
  );
}
