/*
 * The hero: "Your client said “<vague word>”. Know what they meant before you
 * quote." The quoted words and the questions beside them are real engine
 * output on our example messages (written by us, labelled on the card).
 * The animation lives in HeroCycle.
 */
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { GoogleButton } from "@/components/site/GoogleButton";
import { analyse } from "@/engine/analyse";
import { EXAMPLES } from "@/lib/examples";
import { HeroCycle, type CycleItem } from "./HeroCycle";
import s from "./v2.module.css";

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;

/** Each vague word the engine flags, paired with the question it writes about that word. */
function cycleItems(): CycleItem[] {
  const seen = new Set<string>();
  const items: CycleItem[] = [];
  for (const e of EXAMPLES) {
    const r = analyse(e.text, { receivedOn: "2026-12-01" });
    for (const v of r.vague) {
      const quote = e.text.slice(v.span.start, v.span.end);
      const q = r.questions.find((q) => q.decisionId === v.decisionId && q.text.includes(quote));
      if (!q || seen.has(quote.toLowerCase())) continue;
      seen.add(quote.toLowerCase());
      items.push({
        word: quote,
        question: q.text,
        source: `From “${e.label}”, an example written by us`,
      });
    }
  }
  // Lead with the saree shop's "modern": the example the rest of the page uses.
  return items.sort((a, b) => Number(b.word === "modern") - Number(a.word === "modern"));
}

export function Hero({ signedIn, freeReviews }: { signedIn: boolean; freeReviews: number }) {
  return (
    <section className={`${s.wrap} ${s.hero}`}>
      <HeroCycle items={cycleItems()} />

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
