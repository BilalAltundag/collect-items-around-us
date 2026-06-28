"use client";

import * as React from "react";
import { ImagePlus, X, Loader2, ChevronUp, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { Input } from "./ui";
import { cn } from "@/lib/utils";

export interface DraftPhoto {
  key: string;
  id?: string;
  url: string;
  publicId: string | null;
  caption: string;
  width: number | null;
  height: number | null;
  status: "uploading" | "done" | "error";
}

let counter = 0;
const newKey = () => `p${Date.now()}-${counter++}`;

export function ImageUploader({
  value,
  onChange,
}: {
  value: DraftPhoto[];
  onChange: (photos: DraftPhoto[]) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const valueRef = React.useRef(value);
  valueRef.current = value;

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    const drafts: DraftPhoto[] = Array.from(files).map((file) => ({
      key: newKey(),
      url: URL.createObjectURL(file),
      publicId: null,
      caption: "",
      width: null,
      height: null,
      status: "uploading" as const,
      _file: file,
    })) as (DraftPhoto & { _file: File })[];

    onChange([...valueRef.current, ...drafts]);

    await Promise.all(
      (drafts as (DraftPhoto & { _file: File })[]).map(async (d) => {
        try {
          const res = await api.uploadImage(d._file);
          patch(d.key, {
            url: res.url,
            publicId: res.publicId,
            width: res.width,
            height: res.height,
            status: "done",
          });
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Yükleme hatası");
          patch(d.key, { status: "error" });
        }
      })
    );
  }

  function patch(key: string, partial: Partial<DraftPhoto>) {
    onChange(
      valueRef.current.map((p) => (p.key === key ? { ...p, ...partial } : p))
    );
  }

  function remove(key: string) {
    onChange(valueRef.current.filter((p) => p.key !== key));
  }

  function move(key: string, dir: -1 | 1) {
    const list = [...valueRef.current];
    const idx = list.findIndex((p) => p.key === key);
    const next = idx + dir;
    if (next < 0 || next >= list.length) return;
    [list[idx], list[next]] = [list[next], list[idx]];
    onChange(list);
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {value.length === 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-3xl border-2 border-dashed border-[var(--border)] py-10 flex flex-col items-center gap-2 text-[var(--muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors cursor-pointer"
        >
          <ImagePlus className="h-7 w-7" />
          <span className="text-sm font-medium">Fotoğraf ekle</span>
          <span className="text-xs">istediğin kadar resim seçebilirsin</span>
        </button>
      ) : (
        <div className="space-y-3">
          {value.map((p, idx) => (
            <div
              key={p.key}
              className="flex gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2.5"
            >
              <div className="relative h-20 w-20 shrink-0 rounded-xl overflow-hidden bg-black/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.url}
                  alt=""
                  className={cn(
                    "h-full w-full object-cover",
                    p.status !== "done" && "opacity-50"
                  )}
                />
                {p.status === "uploading" && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-white drop-shadow" />
                  </div>
                )}
                {p.status === "error" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-rose-500/70 text-white text-[10px] font-medium px-1 text-center">
                    yüklenemedi
                  </div>
                )}
                {idx === 0 && p.status === "done" && (
                  <span className="absolute bottom-1 left-1 rounded-md bg-black/60 text-white text-[9px] font-medium px-1.5 py-0.5">
                    kapak
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <Input
                  value={p.caption}
                  onChange={(e) => patch(p.key, { caption: e.target.value })}
                  placeholder="Bu resmin altına yazı (opsiyonel)"
                  className="h-9 text-sm"
                />
              </div>

              <div className="flex flex-col items-center justify-between py-0.5">
                <button
                  type="button"
                  onClick={() => remove(p.key)}
                  aria-label="Kaldır"
                  className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-[var(--muted)] hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="flex flex-col gap-0.5">
                  <button
                    type="button"
                    onClick={() => move(p.key, -1)}
                    disabled={idx === 0}
                    aria-label="Yukarı taşı"
                    className="h-5 w-7 inline-flex items-center justify-center rounded text-[var(--muted)] hover:bg-black/5 disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(p.key, 1)}
                    disabled={idx === value.length - 1}
                    aria-label="Aşağı taşı"
                    className="h-5 w-7 inline-flex items-center justify-center rounded text-[var(--muted)] hover:bg-black/5 disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full rounded-2xl border border-dashed border-[var(--border)] py-3 flex items-center justify-center gap-2 text-sm text-[var(--muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors cursor-pointer"
          >
            <ImagePlus className="h-4 w-4" />
            Daha fazla ekle
          </button>
        </div>
      )}
    </div>
  );
}
