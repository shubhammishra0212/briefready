/*
 * The hero headline assembles letter by letter (transform only, CSS, so the
 * server-rendered text is complete without JavaScript). The client's vague
 * words arrive blurred, snap sharp, and get stamped Unclear.
 *
 * Opening: the 12 grid columns draw down, the letters rise into register, and
 * once they land a single band of light sweeps through the headline's
 * gradient, continuous across every split letter (see GradText), then rests.
 */
import { ArrowRight, Waves } from "lucide-react";
import Link from "next/link";
import { GoogleButton } from "@/components/site/GoogleButton";
import { GradText } from "./GradText";
import s from "./v2.module.css";

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;

/** One word, split into letters that rise in turn. */
function Word({ text, at, step = 0.034 }: { text: string; at: number; step?: number }) {
  return (
    <span className={s.word}>
      {[...text].map((c, i) => (
        <span
          key={i}
          data-g=""
          className={s.ch}
          style={{ "--d": `${(at + i * step).toFixed(3)}s` } as CSSVars}
        >
          {c}
        </span>
      ))}
    </span>
  );
}

/** Several words on one line; each word starts after the last. */
function Words({ text, at, step = 0.034 }: { text: string; at: number; step?: number }) {
  const words = text.split(" ");
  const starts = words.map((_, i) =>
    words.slice(0, i).reduce((sum, w) => sum + (w.length + 1) * step, at),
  );
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          {i > 0 ? " " : null}
          <Word text={w} at={starts[i]} step={step} />
        </span>
      ))}
    </>
  );
}

function Vague({
  text,
  at,
  stampAt,
  after = false,
}: {
  text: string;
  at: number;
  stampAt: number;
  after?: boolean;
}) {
  return (
    <span className={s.vague} style={{ "--snap": `${stampAt - 0.2}s` } as CSSVars}>
      <Word text={text} at={at} step={0.05} />
      <span
        className={`${s.stamp} ${after ? s.stampAfter : ""}`}
        style={{ "--d": `${stampAt}s` } as CSSVars}
      >
        <Waves size={16} strokeWidth={2.5} aria-hidden="true" />
        Unclear
      </span>
    </span>
  );
}

export function Hero({ signedIn, freeReviews }: { signedIn: boolean; freeReviews: number }) {
  return (
    <section className={`${s.wrap} ${s.hero}`}>
      <h1 className={s.h1}>
        <span className="sr-only">They said modern, jaldi. Ask before you quote.</span>
        <GradText hidden className={`${s.h1vis} ${s.gradRoot}`}>
          <span className={`${s.ln} ${s.l1}`}>
            <Words text="They said" at={0.1} />
          </span>
          <span className={`${s.ln} ${s.l2}`}>
            <Vague text="modern," at={0.45} stampAt={1.75} />
            <span className={s.l2gap} />
            <Vague text="jaldi." at={0.8} stampAt={1.95} after />
          </span>
          <span className={`${s.ln} ${s.l3}`}>
            <Word text="Ask" at={1.05} step={0.03} />{" "}
            <span className={s.serifWord}>
              <Word text="before" at={1.17} step={0.03} />
            </span>{" "}
            <Words text="you quote." at={1.38} step={0.03} />
          </span>
        </GradText>
      </h1>

      <div className={`${s.g} ${s.heroFoot}`}>
        <p className={`${s.lede} ${s.heroRise} col-span-full lg:col-start-1 lg:col-end-6`}>
          Paste a client&rsquo;s WhatsApp message or email. BriefReady shows what they actually
          said, word for word, what they left vague, what they never mentioned, and the questions to
          send before you quote a price.
        </p>
        <div
          className={`${s.heroRise} ${s.heroCtas} col-span-full lg:col-start-7 lg:col-end-13`}
          style={{ "--d": "0.15s" } as CSSVars}
        >
          <div className={s.ctaRow}>
            <Link href={signedIn ? "/panel" : "/app"} className={s.btn}>
              {signedIn ? "Open your panel" : "Try it free"}
              <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
            </Link>
            {!signedIn ? (
              <GoogleButton
                size="lg"
                label="Sign in with Google"
                className={`${s.btnGoogle} rounded-none!`}
              />
            ) : null}
          </div>
          <p className={s.small}>
            {signedIn
              ? "Unlimited reviews. Nothing you paste is saved."
              : `${freeReviews} free reviews, no account needed. Nothing you paste is saved.`}
          </p>
        </div>
      </div>
    </section>
  );
}
