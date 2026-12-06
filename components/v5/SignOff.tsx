"use client";
/* Footer sign-off: the giant fading "BriefReady" wordmark, rising out of its own edge as the
   footer scrolls in (transform only). Decorative; the footer's links carry the meaning. */
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { FadeWordmark } from "@/components/v/FadeWordmark";
import { useLive } from "./useLive";
import t from "./sections.module.css";

export function SignOff() {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(p, (v) => `${(1 - v) * 38}%`);
  return (
    <div ref={ref} className={t.signOff} aria-hidden="true">
      <motion.div style={live ? { y } : undefined}>
        <FadeWordmark drift={false} />
      </motion.div>
    </div>
  );
}
