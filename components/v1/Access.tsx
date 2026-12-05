"use client";
/*
 * Free vs signed in. The free side is a ticket with one hole per free
 * review; scrolling punches them one at a time (the punched-out disc drops
 * away). The signed-in side is a card that slides out of its sleeve.
 */
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { GoogleButton } from "@/components/site/GoogleButton";
import { buttonClass } from "@/components/ui/Button";
import { s } from "./bits";
import { easeOut, span, useLive } from "./hooks";

function Hole({ p, i, n, live }: { p: MotionValue<number>; i: number; n: number; live: boolean }) {
  const a = 0.15 + (i * 0.55) / n;
  const punch = useTransform(p, (v) => easeOut(span(v, a, a + 0.12)));
  const scale = useTransform(punch, (v) => v);
  const discY = useTransform(punch, (v) => v * 70);
  const discR = useTransform(punch, (v) => v * 140);
  const discO = useTransform(punch, (v) => (v > 0 && v < 1 ? 1 : 0));
  return (
    <span className="relative inline-flex flex-col items-center gap-1.5">
      <span className="relative inline-block size-9">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-[1.5px] border-dashed border-[rgba(23,22,15,0.35)]"
        />
        <motion.span
          aria-hidden="true"
          className={`${s.hole} absolute inset-0`}
          style={live ? { scale } : undefined}
        />
        {live ? (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#fffdf8] shadow-[0_1px_2px_rgba(23,22,15,0.3)]"
            style={{ y: discY, rotate: discR, opacity: discO }}
          />
        ) : null}
      </span>
      <span aria-hidden="true" className="text-[14px] font-semibold text-muted">
        {i + 1}
      </span>
    </span>
  );
}

export function Access({
  free,
  start,
  signedIn,
}: {
  free: number;
  start: string;
  signedIn: boolean;
}) {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.85", "center 0.4"] });
  const slide = useTransform(p, (v) => 90 * (1 - easeOut(span(v, 0.1, 0.8))));

  return (
    <div ref={ref} className="grid gap-12 lg:grid-cols-2 lg:gap-14">
      {/* Free: the ticket */}
      <div className="-rotate-1">
        <div className={`${s.ticket} ${s.card} px-7 pt-6 pb-7 sm:px-10`}>
          <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-line-strong pb-3">
            <span className="text-[15px] font-semibold text-muted">Without an account</span>
            <span className="text-[14px] font-semibold text-muted">Admit one, {free} times</span>
          </div>
          <p className="mt-5 font-serif text-[34px] leading-[1.08] font-medium sm:text-[40px]">
            {free} free reviews. <em className="font-normal">No sign-up.</em>
          </p>
          <p className="mt-3 max-w-[440px] text-[16px] leading-[1.6] text-muted">
            Open the app and paste. Each review punches one hole; after {free}, sign in with Google
            to keep going, still free. The count is a number in your browser, never your text.
          </p>
          <div
            className="mt-6 flex items-center gap-3"
            aria-label={`${free} holes, one per free review`}
            role="img"
          >
            {Array.from({ length: free }, (_, i) => (
              <Hole key={i} p={p} i={i} n={free} live={live} />
            ))}
          </div>
          <a href="/app" className={buttonClass("primary", "lg", "mt-7")}>
            Try it free
          </a>
        </div>
      </div>

      {/* Signed in: card out of its sleeve */}
      <div className="relative pt-6 lg:pt-10">
        <motion.div
          className={`${s.card} relative z-0 rotate-[0.8deg] px-7 pt-6 pb-7 sm:px-10`}
          style={live ? { y: slide } : undefined}
        >
          <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-line-strong pb-3">
            <span className="text-[15px] font-semibold text-muted">Signed in with Google</span>
            <span className="text-[14px] font-semibold text-muted">Free</span>
          </div>
          <p className="mt-5 font-serif text-[34px] leading-[1.08] font-medium sm:text-[40px]">
            Unlimited reviews, <em className="font-normal">and a panel.</em>
          </p>
          <p className="mt-3 max-w-[460px] text-[16px] leading-[1.6] text-muted">
            Your account is your name and email, kept in a signed cookie in your browser. There is
            no user database.
          </p>
          <div className="mt-7 pb-14">
            {signedIn ? (
              <a href={start} className={buttonClass("secondary", "lg")}>
                Open your panel
              </a>
            ) : (
              <GoogleButton size="lg" label="Continue with Google" />
            )}
          </div>
        </motion.div>
        {/* The sleeve */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-10px] bottom-[-18px] z-10 h-20 rounded-b-[4px] bg-[#cfc2a4] shadow-[0_-1px_0_rgba(255,255,255,0.4)_inset,0_8px_16px_-10px_rgba(23,22,15,0.4)]"
          style={{
            backgroundImage: "var(--noise)",
            clipPath: "polygon(0 0, 40% 0, 50% 34%, 60% 0, 100% 0, 100% 100%, 0 100%)",
          }}
        />
      </div>
    </div>
  );
}
