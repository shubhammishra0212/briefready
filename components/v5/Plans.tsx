"use client";
/* Free vs signed in, as a spec sheet. Each row's rule is drawn across, then its values set in. */
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import { seg, useLive } from "./useLive";
import s from "./v5.module.css";
import t from "./sections.module.css";

export function Plans({
  rows,
  free,
  account,
}: {
  rows: [string, string, string][];
  free: ReactNode;
  account: ReactNode;
}) {
  const live = useLive();
  const ref = useRef<HTMLTableElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.85", "end 0.6"] });
  return (
    <section className={s.section} aria-labelledby="v5-plans">
      <div className={s.wrap}>
        <div className={s.secHead}>
          <h2 id="v5-plans" className={`${s.h2} grad-type`}>
            Free to try. <em>Free</em> with an account.
          </h2>
        </div>
        <table ref={ref} className={t.spec}>
          <thead>
            <tr>
              <td />
              <th scope="col">Without an account</th>
              <th scope="col">With Google sign-in</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <SpecRow key={r[0]} row={r} i={i} n={rows.length} p={p} live={live} />
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td />
              <td>{free}</td>
              <td>{account}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

function SpecRow({
  row,
  i,
  n,
  p,
  live,
}: {
  row: [string, string, string];
  i: number;
  n: number;
  p: MotionValue<number>;
  live: boolean;
}) {
  const a = (i / n) * 0.8;
  const rule = useTransform(p, (v) => seg(v, a, a + 0.2));
  const x = useTransform(p, (v) => (1 - seg(v, a + 0.05, a + 0.25)) * 28);
  const st = live ? { x } : undefined;
  return (
    <tr className={t.specRow}>
      <th scope="row">
        <motion.span
          aria-hidden="true"
          className={t.specRule}
          style={live ? { scaleX: rule } : undefined}
        />
        {row[0]}
      </th>
      <td>
        <motion.span className={t.specVal} style={st}>
          {row[1]}
        </motion.span>
      </td>
      <td>
        <motion.span className={t.specVal} style={st}>
          {row[2]}
        </motion.span>
      </td>
    </tr>
  );
}
