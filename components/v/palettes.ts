/** Palettes for the home page variants. Colours live in app/v/palettes.css. */
export const PALETTES = [
  { id: "paper", name: "Paper", note: "current", swatch: ["#f6f4ef", "#17160f", "#2440c6"] },
  {
    id: "cobalt",
    name: "Cobalt Night",
    note: "LateLoop sky",
    swatch: ["#0a0f2e", "#ffffff", "#3f5cff"],
  },
  { id: "ember", name: "Ember Ivory", note: "light", swatch: ["#f7f2ea", "#5b1a1a", "#c2410c"] },
  { id: "brass", name: "Forest Brass", note: "dark", swatch: ["#0e2620", "#f6e7be", "#d4af62"] },
  { id: "ultra", name: "Ultramarine", note: "light", swatch: ["#f3f1ec", "#0d1b8c", "#2747ff"] },
  { id: "rose", name: "Rosé Obsidian", note: "dark", swatch: ["#141114", "#fbe7dc", "#e9a68e"] },
] as const;

export type PaletteId = (typeof PALETTES)[number]["id"];
export const PALETTE_COOKIE = "br_palette";
export const DEFAULT_PALETTE: PaletteId = "cobalt";

export function paletteOf(value: string | undefined): PaletteId {
  return PALETTES.some((p) => p.id === value) ? (value as PaletteId) : DEFAULT_PALETTE;
}
