"use client";
/*
 * The reply, as a folded note. It arrives folded in half and opens flat as
 * you scroll to it, showing the client's own message with your questions
 * written into it. The real text sits underneath for layout and screen
 * readers; the two paper halves on top are decorative copies.
 */
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { s } from "./bits";
import { easeInOut, span, useLive } from "./hooks";

type Piece = { text: string; inserted: boolean };

function Body({ pieces }: { pieces: Piece[] }) {
  return (
    <div className={`${s.card} h-full text-ink px-6 pt-6 pb-7 sm:px-9 sm:pt-8 sm:pb-9`}>
      <div className="flex items-baseline justify-between gap-3 border-b border-dashed border-line-strong pb-3">
        <span className="text-[15px] font-semibold text-ink">Your reply</span>
        <span className="text-[14px] font-semibold text-muted">Example, written by us</span>
      </div>
      <p className="mt-4 font-serif text-[18px] leading-[1.75] sm:text-[20px]">
        {pieces.map((p, i) =>
          p.inserted ? (
            <span key={i} className={s.insert}>
              <span className="sr-only">Your question: </span>
              {p.text}
            </span>
          ) : (
            <span key={i}>{p.text}</span>
          ),
        )}
      </p>
      <p className="mt-4 flex items-center gap-2 text-[14px] font-semibold text-cobalt">
        <span aria-hidden="true" className="inline-block h-[3px] w-6 rounded bg-current" />
        Your questions, threaded into their message
      </p>
    </div>
  );
}

export function FoldedNote({ pieces }: { pieces: Piece[] }) {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.95", "center 0.55"] });
  const open = useTransform(p, (v) => easeInOut(span(v, 0.1, 0.9)));
  const rotateX = useTransform(open, (v) => -178 * (1 - v));
  const crease = useTransform(open, (v) => 0.5 * (1 - v));
  const tilt = useTransform(open, (v) => -5 + 4 * v);
  const lift = useTransform(open, (v) => 40 * (1 - v));

  return (
    <motion.div
      ref={ref}
      className={`${s.fold} relative`}
      style={live ? { rotate: tilt, y: lift } : { rotate: -1 }}
    >
      <div style={live ? { opacity: 0 } : undefined}>
        <Body pieces={pieces} />
      </div>
      {live ? (
        <>
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/2 overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-[200%]">
              <Body pieces={pieces} />
            </div>
            <motion.span
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[rgba(23,22,15,0.35)] to-transparent"
              style={{ opacity: crease }}
            />
          </div>
          <motion.div
            aria-hidden="true"
            className={`${s.flap} absolute inset-x-0 top-1/2 h-1/2`}
            style={{ rotateX }}
          >
            <div className={s.face}>
              <div className="absolute inset-x-0 -top-full h-[200%]">
                <Body pieces={pieces} />
              </div>
              <motion.span
                className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[rgba(23,22,15,0.25)] to-transparent"
                style={{ opacity: crease }}
              />
            </div>
            <div
              className={`${s.face} ${s.card} flex items-center justify-center`}
              style={{ transform: "rotateX(180deg)" }}
            >
              <span className={`${s.ink} -rotate-3 text-[30px]`}>for the client</span>
            </div>
          </motion.div>
        </>
      ) : null}
    </motion.div>
  );
}
