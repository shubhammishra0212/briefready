import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PaletteRoot } from "@/components/v/PaletteRoot";
import { PALETTE_COOKIE, paletteOf } from "@/components/v/palettes";
import "./palettes.css";

/* Design variants of the home page, for choosing one. Not indexed. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function VariantsLayout({ children }: { children: React.ReactNode }) {
  const initial = paletteOf((await cookies()).get(PALETTE_COOKIE)?.value);
  return <PaletteRoot initial={initial}>{children}</PaletteRoot>;
}
