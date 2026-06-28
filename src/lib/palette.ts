// Kategorilere atanabilen renk paleti. Tailwind sınıfları statik tutuldu ki
// build sırasında purge edilmesinler.

export type PaletteKey =
  | "emerald"
  | "lime"
  | "amber"
  | "rose"
  | "sky"
  | "violet"
  | "orange"
  | "teal"
  | "fuchsia"
  | "slate";

export const PALETTE: Record<
  PaletteKey,
  { bg: string; softBg: string; text: string; ring: string; dot: string }
> = {
  emerald: {
    bg: "bg-emerald-500",
    softBg: "bg-emerald-50",
    text: "text-emerald-700",
    ring: "ring-emerald-200",
    dot: "bg-emerald-400",
  },
  lime: {
    bg: "bg-lime-500",
    softBg: "bg-lime-50",
    text: "text-lime-700",
    ring: "ring-lime-200",
    dot: "bg-lime-400",
  },
  amber: {
    bg: "bg-amber-500",
    softBg: "bg-amber-50",
    text: "text-amber-700",
    ring: "ring-amber-200",
    dot: "bg-amber-400",
  },
  rose: {
    bg: "bg-rose-500",
    softBg: "bg-rose-50",
    text: "text-rose-700",
    ring: "ring-rose-200",
    dot: "bg-rose-400",
  },
  sky: {
    bg: "bg-sky-500",
    softBg: "bg-sky-50",
    text: "text-sky-700",
    ring: "ring-sky-200",
    dot: "bg-sky-400",
  },
  violet: {
    bg: "bg-violet-500",
    softBg: "bg-violet-50",
    text: "text-violet-700",
    ring: "ring-violet-200",
    dot: "bg-violet-400",
  },
  orange: {
    bg: "bg-orange-500",
    softBg: "bg-orange-50",
    text: "text-orange-700",
    ring: "ring-orange-200",
    dot: "bg-orange-400",
  },
  teal: {
    bg: "bg-teal-500",
    softBg: "bg-teal-50",
    text: "text-teal-700",
    ring: "ring-teal-200",
    dot: "bg-teal-400",
  },
  fuchsia: {
    bg: "bg-fuchsia-500",
    softBg: "bg-fuchsia-50",
    text: "text-fuchsia-700",
    ring: "ring-fuchsia-200",
    dot: "bg-fuchsia-400",
  },
  slate: {
    bg: "bg-slate-500",
    softBg: "bg-slate-100",
    text: "text-slate-700",
    ring: "ring-slate-200",
    dot: "bg-slate-400",
  },
};

export const PALETTE_KEYS = Object.keys(PALETTE) as PaletteKey[];

export function getPalette(key: string | null | undefined) {
  return PALETTE[(key as PaletteKey) ?? "emerald"] ?? PALETTE.emerald;
}

// Yeni kategori formunda hızlı seçim için önerilen emoji listesi.
export const EMOJI_SUGGESTIONS = [
  "🌿", "🌳", "🐾", "🌸", "🍄", "🐦", "🐞", "🪨",
  "🐟", "🦋", "🌺", "🍂", "☁️", "⭐", "📦", "🌻",
  "🦊", "🐢", "🌷", "🪴",
];
