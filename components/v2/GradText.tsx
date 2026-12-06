"use client";
/*
 * One gradient across many transformed pieces. Each piece marked `data-g`
 * (a letter of the hero, a line of the closing) paints its own slice of a
 * single gradient: after mount we measure every piece's untransformed layout
 * position (offsetLeft/Top ignore transforms, so the rise and drift animations
 * don't disturb it) and give it the gradient's size and its own offset. The
 * result reads as one continuous gradient across the headline, even while the
 * letters are moving. Before mount, and where background-clip: text is
 * unsupported, the pieces stay solid colour.
 */
import { useEffect, useRef } from "react";

export function GradText({
  className = "",
  hidden = false,
  children,
}: {
  className?: string;
  hidden?: boolean;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (
      !CSS.supports("background-clip", "text") &&
      !CSS.supports("-webkit-background-clip", "text")
    )
      return;

    const measure = () => {
      const pieces = [...el.querySelectorAll<HTMLElement>("[data-g]")].map((p) => {
        let x = 0;
        let y = 0;
        let n: HTMLElement | null = p;
        while (n && n !== el) {
          x += n.offsetLeft;
          y += n.offsetTop;
          n = n.offsetParent as HTMLElement | null;
        }
        return { p, x, y, w: p.offsetWidth, h: p.offsetHeight };
      });
      if (!pieces.length) return;
      const x0 = Math.min(...pieces.map((q) => q.x));
      const y0 = Math.min(...pieces.map((q) => q.y));
      const x1 = Math.max(...pieces.map((q) => q.x + q.w));
      const y1 = Math.max(...pieces.map((q) => q.y + q.h));
      el.style.setProperty("--gw", `${Math.round(x1 - x0)}px`);
      el.style.setProperty("--gh", `${Math.round(y1 - y0)}px`);
      for (const q of pieces) {
        q.p.style.setProperty("--gx", `${Math.round(x0 - q.x)}px`);
        q.p.style.setProperty("--gy", `${Math.round(y0 - q.y)}px`);
      }
      el.dataset.gradOn = "";
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    let alive = true;
    document.fonts?.ready.then(() => alive && measure());
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, []);

  return (
    <span ref={root} className={className} aria-hidden={hidden || undefined}>
      {children}
    </span>
  );
}
