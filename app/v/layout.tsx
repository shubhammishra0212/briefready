import type { Metadata } from "next";

/* Design variants of the home page, for choosing one. Not indexed. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function VariantsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
