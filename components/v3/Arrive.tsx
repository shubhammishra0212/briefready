"use client";
/*
 * A message arriving: typing dots, then the bubble springs in.
 * Server-rendered visible; only armed (hidden, waiting) after hydration when
 * it is still below the fold and motion is allowed.
 */
import { useEffect, useState } from "react";
import { Dots, cx, type Who } from "./Thread";
import { takeSlot, useArm } from "./motion";
import s from "./v3.module.css";

export function Arrive({
  who,
  children,
  delay = 0,
  typing = true,
  className,
}: {
  who: Who | "system";
  children: React.ReactNode;
  delay?: number;
  typing?: boolean;
  className?: string;
}) {
  const [ref, phase] = useArm<HTMLDivElement>("0px 0px -4% 0px");
  const [step, setStep] = useState<"queued" | "typing" | "shown">("queued");
  const dots = typing && who !== "system";
  useEffect(() => {
    if (phase !== "live") return;
    const slot = takeSlot(delay + (dots ? 460 : 0) + 140);
    const typeMs = dots && !slot.backedUp ? 460 : 0;
    const wait = slot.wait + delay;
    const t1 = window.setTimeout(() => setStep(typeMs ? "typing" : "shown"), wait);
    const t2 = window.setTimeout(() => setStep("shown"), wait + typeMs);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [phase, delay, dots]);
  const state =
    phase === "static" ? "static" : phase === "waiting" || step === "queued" ? "waiting" : step;
  return (
    <div ref={ref} data-arrive={state} className={cx(s.arrive, s[`row_${who}`], className)}>
      {dots ? <Dots who={who as Who} /> : null}
      <div className={s.arriveBody}>{children}</div>
    </div>
  );
}
