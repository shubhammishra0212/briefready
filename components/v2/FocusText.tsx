/*
 * Text whose letters come into focus in a scattered order: each letter starts
 * blurred and pale (never invisible) and sharpens on its own beat.
 *
 *   mode="scroll"  each letter's beat is tied to the heading's scroll into view
 *   mode="load"    a one-off on page load, after `delay` seconds
 *
 * The order is a fixed pseudo-random sequence (same on server and client).
 * Words never break inside. Server-rendered, no JavaScript. Screen readers get
 * the plain text once; the letter spans are hidden from them. With reduced
 * motion, or where scroll timelines are unsupported, the text is simply sharp.
 */
import f from "./focus.module.css";

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;

/** A fixed scatter in [0, 1) for letter n of a text (hash, varied by seed). */
function scatter(n: number, seed: number) {
  // Integer hash only, so server and every browser agree exactly.
  let x = Math.imul(n + 1, 2654435761) ^ Math.imul(seed + 7, 40503);
  x = Math.imul(x ^ (x >>> 15), 2246822519);
  x ^= x >>> 13;
  return ((x >>> 0) % 1000) / 1000;
}

function seedOf(text: string) {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 997;
  return h;
}

/** Words of letters, each letter with its scatter value. */
function scatterWords(text: string) {
  const seed = seedOf(text);
  let n = 0;
  return text.split(" ").map((w) => [...w].map((c) => ({ c, r: scatter(n++, seed).toFixed(3) })));
}

export function FocusLetters({
  text,
  mode = "scroll",
  delay = 0,
  spread = 0.7,
  className = "",
}: {
  text: string;
  mode?: "scroll" | "load";
  /** load mode: seconds before the first letter starts. */
  delay?: number;
  /** load mode: seconds over which the letters' starts are scattered. */
  spread?: number;
  className?: string;
}) {
  const words = scatterWords(text);
  return (
    <span
      aria-hidden="true"
      className={`${f.text} ${mode === "scroll" ? f.scroll : f.load} ${className}`}
      style={{ "--base": `${delay}s`, "--spread": `${spread}s` } as CSSVars}
    >
      {words.map((w, wi) => (
        <span key={wi}>
          {wi > 0 ? " " : null}
          <span className={f.word}>
            {w.map(({ c, r }, ci) => (
              <span key={ci} className={f.ch} style={{ "--r": r } as CSSVars}>
                {c}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

/** A heading's text: plain for screen readers, focusing letters for the eye. */
export function FocusHeading({
  text,
  mode = "scroll",
  delay,
  spread,
}: {
  text: string;
  mode?: "scroll" | "load";
  delay?: number;
  spread?: number;
}) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <FocusLetters text={text} mode={mode} delay={delay} spread={spread} />
    </>
  );
}
