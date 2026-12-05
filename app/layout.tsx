import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Instrument_Sans, Kalam, Newsreader } from "next/font/google";
import "./globals.css";

/*
 * Fonts are downloaded at build time and served from this site (no runtime Google requests).
 * Newsreader: editorial serif with optical sizes and a true italic (headlines, quotes).
 * Instrument Sans: the interface. Kalam: the user's own handwriting mark.
 */
const sans = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans-face",
  display: "swap",
});
const serif = Newsreader({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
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
    "Paste a client's message. See what they actually said, word for word, what they left vague and what to ask before you quote. Nothing you paste is saved.",
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f4ef",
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
