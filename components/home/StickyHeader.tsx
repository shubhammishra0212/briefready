"use client";
import { useEffect, useState } from "react";

/** Header bar that gains a hairline and a solid background once the page scrolls. */
export function StickyHeader({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${scrolled ? "border-line bg-bg" : "border-transparent bg-bg"}`}
    >
      {children}
    </header>
  );
}
