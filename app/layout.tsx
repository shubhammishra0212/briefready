import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Instrument_Sans, Instrument_Serif, Kalam } from "next/font/google";
import "./globals.css";

/*
 * Fonts are downloaded at build time and served from this site (no runtime Google requests).
 * Three families (design.md §5.2). Instrument Serif: headlines and the client's
 * words, with a true italic for the one accent word. Instrument Sans: the
 * interface. Kalam: only the user's own handwriting mark.
 */
const sans = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans-face",
  display: "swap",
});
const serif = Instrument_Serif({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif-face",
  display: "swap",
});
const kalam = Kalam({
  subsets: ["latin", "devanagari"],
  weight: ["700"],
  variable: "--font-kalam",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BriefReady — know what your client actually asked for",
  description:
    "Paste a client's message. See what they actually said, word for word, what they left vague and what to ask before you quote. We never keep what you paste.",
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f5f0",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Reading request headers makes every page render per request, which the CSP nonce needs.
  await headers();
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${kalam.variable}`}>
      <body className="min-h-dvh bg-bg text-ink">{children}</body>
    </html>
  );
}
