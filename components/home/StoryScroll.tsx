"use client";
/*
 * "How it works" told by scrolling: the steps scroll on the left while the
 * stage on the right stays pinned and changes to show each step.
 * On narrow screens each step simply shows its own picture underneath.
 */
import { useEffect, useRef, useState } from "react";

export type StoryStep = { n: string; title: string; body: React.ReactNode };

export function StoryScroll({ steps, frames }: { steps: StoryStep[]; frames: React.ReactNode[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-20">
      <ol>
        {steps.map((s, i) => (
          <li
            key={s.n}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-step={i}
            className="border-t border-line py-10 first:border-t-0 first:pt-0 lg:flex lg:min-h-[72vh] lg:flex-col lg:justify-center lg:border-t-0 lg:py-0"
          >
            <div
              className={`transition-opacity duration-500 lg:max-w-[440px] ${active === i ? "lg:opacity-100" : "lg:opacity-35"}`}
            >
              <span className="font-serif text-[22px] text-muted italic">{s.n}</span>
              <h3 className="mt-2 font-serif text-[30px] leading-tight font-medium sm:text-[36px]">
                {s.title}
              </h3>
              <div className="mt-4 space-y-3 text-[17px] leading-relaxed text-muted">{s.body}</div>
            </div>
            <div className="mt-8 lg:hidden">{frames[i]}</div>
          </li>
        ))}
      </ol>
      <div className="hidden lg:block">
        <div className="sticky top-[calc(50vh-230px)] h-[460px]">
          {frames.map((f, i) => (
            <div
              key={i}
              data-active={active === i}
              aria-hidden={active !== i}
              className="story-frame absolute inset-0 flex items-center"
            >
              <div className="w-full">{f}</div>
            </div>
          ))}
          <div className="absolute -bottom-10 left-0 flex gap-2" aria-hidden="true">
            {frames.map((_, i) => (
              <span
                key={i}
                className={`h-1 rounded-full transition-all duration-500 ${active === i ? "w-10 bg-ink" : "w-4 bg-line-strong"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
