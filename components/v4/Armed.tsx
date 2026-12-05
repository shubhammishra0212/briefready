"use client";
/*
 * Arms the page's entrance motion after mount. The server renders every mark
 * in its finished state; only once this runs (and only if the reader hasn't
 * asked for reduced motion) do blocks below the fold drop back to their
 * "before" state, to be marked up as they scroll into view.
 */
import { useEffect, useRef } from "react";

export function Armed({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const blocks = Array.from(root.querySelectorAll<HTMLElement>("[data-r]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.on = "";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    const vh = window.innerHeight;
    for (const el of blocks) {
      // Already on screen (or scrolled past): leave it finished, no flash.
      if (el.getBoundingClientRect().top < vh) el.dataset.on = "";
      else io.observe(el);
    }
    root.dataset.armed = "";
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
