/*
 * Scene 2, "Clients write like this" (design.md §4): vague phrases drift as
 * clouds at three depths. Far ones are small, soft and slow; near ones large,
 * sharp and quicker. The phrases are written by us; the question under each
 * is what BriefReady's rules actually write for it (computed here).
 */
import { analyse } from "@/engine/analyse";
import { DriftPause } from "./DriftPause";
import { FogChip } from "./FogChip";
import { Photo } from "./Photo";
import { PHOTOS } from "./photos";
import s from "./sky.module.css";

type Depth = "far" | "mid" | "near";
/* [phrase, x %, y %, depth]. Placed around the headline, never on it. */
const PHRASES: [string, number, number, Depth][] = [
  ["something modern", 7, 20, "near"],
  ["jaldi pls", 74, 17, "mid"],
  ["budget is flexible", 40, 13, "far"],
  ["ASAP", 3, 46, "far"],
  ["like Apple, but desi", 80, 40, "far"],
  ["maybe a blog", 12, 74, "mid"],
  ["premium but simple", 64, 78, "near"],
  ["you know the vibe", 42, 90, "far"],
  ["a few pages", 86, 66, "mid"],
  ["make it pop", 24, 36, "far"],
];

/** What the engine makes of each phrase, in a one-line message around it. */
function read(phrase: string) {
  const msg = `Need a website. ${phrase}`;
  const r = analyse(msg, { receivedOn: "2026-12-01" });
  const v = r.vague[0];
  if (!v) return null;
  const at = v.span.start - 16;
  const q = r.questions.find((q) => q.decisionId === v.decisionId);
  return {
    before: phrase.slice(0, at),
    vague: phrase.slice(at, v.span.end - 16),
    after: phrase.slice(v.span.end - 16),
    ask: q?.text ?? null,
  };
}

export function PhraseSky() {
  return (
    <section className={s.sky} aria-labelledby="sky-h">
      <div className={s.hills} aria-hidden="true" data-drift="-12 12 1.3">
        <Photo src={PHOTOS.fogHills} position="50% 70%" />
      </div>
      <div className={s.copy} data-reveal-group data-stagger="100">
        <p className={s.eyebrow} data-reveal="">Phrases written by us · questions from BriefReady</p>
        <h2 id="sky-h" className={`display ${s.h2}`} data-reveal="lg">
          Clients write in <em>fog</em>. You still have to quote.
        </h2>
        <p className={s.lede} data-reveal="">
          Tap or hover a phrase to see the question BriefReady would send back.
        </p>
        <p className="sr-only">For example: {PHRASES.map(([p]) => p).join("; ")}.</p>
        <DriftPause />
      </div>
      <div className={s.field} data-reveal-group data-stagger="55">
        {PHRASES.map(([p, x, y, d]) => {
          const r = read(p);
          return (
            <span
              key={p}
              className={s.pos}
              data-depth={d}
              data-reveal="lg"
              data-edge={x > 66 ? "right" : x < 20 ? "left" : undefined}
              style={{ "--x": `${x}%`, "--y": `${y}%` } as React.CSSProperties}
            >
              {r ? (
                <FogChip before={r.before} vague={r.vague} after={r.after} ask={r.ask} />
              ) : (
                <span className={s.chipWrap} aria-hidden="true">
                  <span className={s.chip}>{p}</span>
                </span>
              )}
            </span>
          );
        })}
      </div>
    </section>
  );
}
