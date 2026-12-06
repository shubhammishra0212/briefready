"use client";
/*
 * Wraps every /v page in a palette and shows a small picker so any variant can
 * be tried in any palette. The choice is kept in a cookie (palette id only),
 * so the page is drawn in the right colours on first load.
 */
import { Check, Palette } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { PALETTE_COOKIE, PALETTES, type PaletteId } from "./palettes";

export function PaletteRoot({
  initial,
  children,
}: {
  initial: PaletteId;
  children: React.ReactNode;
}) {
  const [palette, setPalette] = useState<PaletteId>(initial);

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
    document.cookie = `${PALETTE_COOKIE}=${palette}; path=/v; max-age=31536000; samesite=lax`;
    return () => {
      delete document.documentElement.dataset.palette;
    };
  }, [palette]);

  return (
    <div data-palette={palette} className="palette-root">
      {children}
      <Picker value={palette} onChange={setPalette} />
    </div>
  );
}

function Picker({ value, onChange }: { value: PaletteId; onChange: (p: PaletteId) => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const current = PALETTES.find((p) => p.id === value)!;

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent | KeyboardEvent) => {
      if (
        e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div
      ref={box}
      data-palette="paper"
      className="fixed right-4 bottom-4 z-[100] flex flex-col items-end font-sans text-ink"
      style={{ colorScheme: "light" }}
    >
      {open ? (
        <ul
          id={id}
          aria-label="Palettes"
          className="mb-2 w-[244px] rounded-xl border border-line-strong bg-surface p-1.5 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.45)]"
        >
          {PALETTES.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={p.id === value}
                onClick={() => {
                  onChange(p.id);
                  setOpen(false);
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 text-left hover:bg-paper"
              >
                <Swatch colors={p.swatch} />
                <span className="flex-1">
                  <span className="block text-[15px] leading-tight font-semibold">{p.name}</span>
                  <span className="block text-[14px] leading-tight text-muted">{p.note}</span>
                </span>
                {p.id === value ? <Check size={17} aria-label="selected" /> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 items-center gap-2.5 rounded-full border border-line-strong bg-surface py-1.5 pr-4 pl-2 text-[15px] font-semibold shadow-[0_10px_28px_-12px_rgb(0_0_0/0.45)]"
      >
        <Swatch colors={current.swatch} />
        <Palette size={16} aria-hidden="true" />
        <span className="sm:hidden" aria-hidden="true">Palette</span>
        <span className="max-sm:sr-only">Palette: {current.name}</span>
      </button>
    </div>
  );
}

function Swatch({ colors }: { colors: readonly string[] }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-7 shrink-0 overflow-hidden rounded-full border border-black/15"
    >
      {colors.map((c) => (
        <span key={c} className="h-full flex-1" style={{ background: c }} />
      ))}
    </span>
  );
}
