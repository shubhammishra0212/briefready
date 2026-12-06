"use client";
/*
 * All the home page's scroll motion, in one place. Mounted once; renders
 * nothing. Without JavaScript, or when the reader prefers reduced motion, it
 * does nothing and every element sits in its final, readable state.
 *
 * Reveals. An element marked data-reveal rises into place once, the first
 * time it comes into view (its top passes 85% of the screen). Elements in the
 * same data-reveal-group come in one after another (data-stagger, ms; the
 * group can wait data-delay ms first). The
 * value picks the move: "" rise, "lg" a longer rise, "frame" a photo opening
 * out of a rounded window, "snap" a paper clipping landing, "wipe" a bar
 * drawn left to right, "unfog" a word blurring in, "write" handwriting being
 * written. The styles live in globals.css; once played, the attributes go and
 * the element is left exactly as it was.
 *
 * Scrubbed travel. The hero's layers, the section photos (data-drift), the
 * drifting phrases (data-depth) and the footer's name (data-footword) follow
 * the scroll, but trail it slightly
 * (TRAIL), so the motion glides instead of being bolted to the scrollbar.
 */
import { useEffect } from "react";
import { HERO, HERO_MOBILE, HERO_RANGE_VH, type Travel } from "./parallax.config";

/** Seconds the scrubbed motion takes to catch up with the scroll (about two thirds of the way). */
const TRAIL = 0.2;
/** A reveal plays when its group's top passes this share of the screen height. */
const LINE = 0.85;
/** Longest reveal transition (globals.css), after which the attributes are removed. */
const LONGEST = 1700;
/** Phrase travel by depth, in vh either side of rest. */
const DEPTH: Record<string, number> = { far: 6, mid: 12, near: 20 };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const isPhone = () => window.innerWidth < 768;

type Track = {
  /** What it measures: only read while near the screen, so the lazily rendered
   *  sections further down (content-visibility) are never laid out early. */
  el: Element;
  on: boolean;
  p: number;
  t: number;
  measure: () => number;
  apply: (p: number) => void;
};

export function SceneMotion() {
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const stopReveals = reveals();
    const stopScrub = scrub();
    return () => {
      stopReveals();
      stopScrub();
    };
  }, []);
  return null;
}

/* ---------- Reveals ---------- */

function reveals() {
  const root = document.documentElement;
  const groups = new Map<HTMLElement, HTMLElement[]>();
  for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
    const g = el.parentElement?.closest<HTMLElement>("[data-reveal-group]") ?? el;
    const list = groups.get(g) ?? [];
    list.push(el);
    groups.set(g, list);
  }
  const timers: number[] = [];
  const settle = (el: HTMLElement) => {
    el.removeAttribute("data-reveal");
    el.removeAttribute("data-shown");
    el.style.removeProperty("--rd");
  };
  const show = (g: HTMLElement, animate: boolean) => {
    const list = groups.get(g);
    if (!list) return;
    groups.delete(g);
    io.unobserve(g);
    if (!animate) return list.forEach(settle);
    const step = Number(g.dataset.stagger ?? 90);
    const base = Number(g.dataset.delay ?? 0);
    list.forEach((el, i) => {
      const delay = base + i * step;
      el.style.setProperty("--rd", `${delay}ms`);
      el.setAttribute("data-shown", "");
      timers.push(window.setTimeout(() => settle(el), delay + LONGEST));
    });
  };

  const onSeen = (entries: IntersectionObserverEntry[]) => {
    for (const e of entries) {
      const g = e.target as HTMLElement;
      if (e.isIntersecting) show(g, true);
      // Jumped past it (a link to #pricing, say): just have it there.
      else if (e.boundingClientRect.bottom < 0) show(g, false);
    }
  };
  const atLine = new IntersectionObserver(onSeen, {
    rootMargin: `0px 0px -${Math.round((1 - LINE) * 100)}% 0px`,
  });
  // Near the very end of the page the line may be out of reach: half on screen will do.
  const atEdge = new IntersectionObserver(
    (entries) => onSeen(entries.filter((e) => e.intersectionRatio >= 0.5)),
    { threshold: 0.5 },
  );

  // First pass: whatever is on screen now stays put; the rest waits below,
  // hidden, for its moment.
  let unseen = groups.size;
  const first = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const g = e.target as HTMLElement;
      first.unobserve(g);
      unseen -= 1;
      if (e.isIntersecting || e.boundingClientRect.bottom < 0) show(g, false);
      else {
        atLine.observe(g);
        atEdge.observe(g);
      }
    }
    if (unseen <= 0) root.setAttribute("data-motion", "");
  });
  for (const g of groups.keys()) first.observe(g);
  const io = {
    unobserve: (g: HTMLElement) => {
      atLine.unobserve(g);
      atEdge.unobserve(g);
    },
    disconnect: () => {
      first.disconnect();
      atLine.disconnect();
      atEdge.disconnect();
    },
  };

  return () => {
    io.disconnect();
    timers.forEach(clearTimeout);
    root.removeAttribute("data-motion");
  };
}

/* ---------- Scrubbed travel ---------- */

function scrub() {
  const tracks: Track[] = [];
  const vh = () => window.innerHeight;

  // The hero: pinned for its first 70vh on wider screens, the first screen on phones.
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (hero) {
    const layers = [...hero.querySelectorAll<HTMLElement>("[data-layer]")];
    tracks.push({
      el: hero,
      on: true,
      p: 0,
      t: 0,
      measure: () =>
        clamp(window.scrollY / (isPhone() ? vh() : (vh() * HERO_RANGE_VH) / 100)),
      apply: (p) => {
        const phone = isPhone();
        for (const el of layers) {
          const name = el.dataset.layer!;
          const t: Travel | undefined = phone ? HERO_MOBILE[name] : HERO[name];
          if (!t) {
            el.style.translate = el.style.scale = el.style.opacity = "";
            continue;
          }
          let o = lerp(t.fromO ?? 1, t.o ?? 1, p);
          if (name === "copy") o = p < 0.6 ? 1 : lerp(1, t.o ?? 1, (p - 0.6) / 0.4);
          if (name === "card") o = lerp(t.fromO ?? 1, 1, clamp(p / 0.5));
          el.style.translate = `${lerp(0, t.tx ?? 0, p)}vw ${lerp(t.fromTy ?? 0, t.ty ?? 0, p)}vh`;
          el.style.scale = String(lerp(1, t.s ?? 1, p));
          el.style.opacity = String(o);
        }
      },
    });
  }

  // Section photos: the picture inside its frame drifts as the section passes.
  // data-drift="from to scale" (% of the frame's height); data-drift-to="end"
  // finishes when the frame's bottom reaches the bottom of the screen.
  for (const frame of document.querySelectorAll<HTMLElement>("[data-drift]")) {
    const img = frame.querySelector<HTMLElement>("img");
    if (!img) continue;
    const [from, to, scale] = frame.dataset.drift!.split(" ").map(Number);
    const toEnd = frame.dataset.driftTo === "end";
    tracks.push({
      el: frame,
      on: false,
      p: 0,
      t: 0,
      measure: () => {
        const r = frame.getBoundingClientRect();
        return clamp((vh() - r.top) / (toEnd ? r.height : vh() + r.height));
      },
      apply: (p) => {
        const k = isPhone() ? 0.5 : 1;
        img.style.transform = `translate3d(0, ${lerp(from, to, p) * k}%, 0) scale(${scale})`;
      },
    });
  }

  // The footer's name rises out of the field as the page ends: from when the
  // footer's top passes 80% of the screen until its bottom reaches the bottom.
  const word = document.querySelector<HTMLElement>("[data-footword]");
  const foot = word?.closest("footer");
  if (word && foot) {
    tracks.push({
      el: foot,
      on: false,
      p: 0,
      t: 0,
      measure: () => {
        const r = foot.getBoundingClientRect();
        return clamp((vh() * 0.8 - r.top) / Math.max(1, r.height - vh() * 0.2));
      },
      apply: (p) => {
        word.style.translate = `0 ${lerp(40, 0, p)}%`;
        word.style.opacity = String(p);
      },
    });
  }

  // The drifting phrases: near ones travel further than far ones (wider screens).
  const sky = document.querySelector<HTMLElement>("[data-depth]")?.closest("section");
  if (sky) {
    const phrases = [...sky.querySelectorAll<HTMLElement>("[data-depth]")];
    tracks.push({
      el: sky,
      on: false,
      p: 0,
      t: 0,
      measure: () => {
        const r = sky.getBoundingClientRect();
        return clamp((vh() - r.top) / (vh() + r.height));
      },
      apply: (p) => {
        const phone = isPhone();
        for (const el of phrases) {
          const d = DEPTH[el.dataset.depth!] ?? 0;
          el.style.transform = phone ? "" : `translate3d(0, ${lerp(d, -d, p)}vh, 0)`;
        }
      },
    });
  }

  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    const k = 1 - Math.exp(-dt / TRAIL);
    for (const tr of tracks) if (tr.on) tr.t = tr.measure(); // read everything first…
    let moving = false;
    for (const tr of tracks) {
      if (!tr.on) continue;
      // …then write.
      const d = tr.t - tr.p;
      if (d === 0) continue;
      tr.p = Math.abs(d) < 0.0005 ? tr.t : tr.p + d * k;
      tr.apply(tr.p);
      moving = true;
    }
    if (moving) frame = requestAnimationFrame(tick);
    else frame = last = 0;
  };
  const kick = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  // A track wakes as its section nears the screen and starts where the scroll
  // already is (no catch-up from far away).
  const near = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const tr = tracks.find((t) => t.el === e.target);
        if (!tr) continue;
        if (e.isIntersecting && !tr.on) {
          tr.on = true;
          tr.p = tr.t = tr.measure();
          tr.apply(tr.p);
        } else if (!e.isIntersecting) tr.on = false;
      }
      kick();
    },
    { rootMargin: "25% 0px" },
  );
  for (const tr of tracks) {
    if (tr.on) {
      tr.p = tr.t = tr.measure();
      tr.apply(tr.p);
    } else near.observe(tr.el);
  }
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick, { passive: true });

  return () => {
    near.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", kick);
    window.removeEventListener("resize", kick);
  };
}
