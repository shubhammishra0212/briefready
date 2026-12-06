/*
 * Scene 1, "Fog" (design.md §4): the valley at dawn, thick with mist. The
 * headline's vague word comes into focus once and then stays still. As you
 * scroll, the stage stays pinned while the mist drifts apart, the hills rise
 * and the glass card comes up out of the mist.
 *
 * The card's words and questions are real engine output on our example
 * messages (written by us, labelled on the card).
 */
import { ArrowRight, Waves } from "lucide-react";
import Link from "next/link";
import { GoogleButton } from "@/components/site/GoogleButton";
import { analyse } from "@/engine/analyse";
import { EXAMPLES } from "@/lib/examples";
import { HeroCard, type CardItem } from "./HeroCard";
import { ParallaxFallback } from "./ParallaxFallback";
import { DawnFar, DawnMid, Grain, Meadow } from "./Scenery";
import { HERO, HERO_MOBILE, travelVars } from "./parallax.config";
import s from "./hero.module.css";

/** Each vague word the engine flags, paired with the question it writes about that word. */
function cardItems(): CardItem[] {
  const seen = new Set<string>();
  const items: CardItem[] = [];
  for (const e of EXAMPLES) {
    const r = analyse(e.text, { receivedOn: "2026-12-01" });
    for (const v of r.vague) {
      const quote = e.text.slice(v.span.start, v.span.end);
      const q = r.questions.find((q) => q.decisionId === v.decisionId && q.text.includes(quote));
      if (!q || seen.has(quote.toLowerCase())) continue;
      seen.add(quote.toLowerCase());
      items.push({ word: quote, question: q.text, source: `From “${e.label}”, written by us` });
    }
  }
  // Lead with the saree shop's "modern", the word in the headline.
  return items.sort((a, b) => Number(b.word === "modern") - Number(a.word === "modern"));
}

const layer = (name: keyof typeof HERO) => ({
  "data-layer": name,
  style: travelVars(HERO[name], HERO_MOBILE[name]),
});

export function Hero({ signedIn, freeReviews }: { signedIn: boolean; freeReviews: number }) {
  return (
    <section className={s.hero} aria-labelledby="hero-h">
      <div className={s.stage}>
        <div className={s.sky} aria-hidden="true" />
        <div className={s.dawn} aria-hidden="true" {...layer("dawn")} />
        <div className={s.sun} aria-hidden="true" {...layer("sun")} />
        <div className={s.layer} {...layer("far")}>
          <DawnFar className={s.art} />
        </div>
        <div className={`${s.mist} ${s.mistFar}`} aria-hidden="true" {...layer("mist-far")} />
        <div className={s.layer} {...layer("mid")}>
          <DawnMid className={s.art} />
        </div>
        <div className={s.layer} {...layer("foreground")}>
          <Meadow className={s.art} />
        </div>
        <Grain className={s.grain} id="hero-grain" />
        <div className={s.scrim} aria-hidden="true" />

        <div className={s.copy} {...layer("copy")}>
          <p className={s.badge}>
            <span className={s.dot} aria-hidden="true" />
            Free · Nothing you paste is saved
          </p>
          <h1 id="hero-h" className={`display ${s.h1}`}>
            <span className="sr-only">
              Your client said &ldquo;modern&rdquo;. Know what they meant before you quote.
            </span>
            <span className={s.h1a} aria-hidden="true">
              Your client said{" "}
              <span className={s.vague}>
                &ldquo;<span className={s.vagueWord}>modern</span>&rdquo;.
                <span className={s.tag} aria-hidden="true">
                  <Waves size={14} strokeWidth={2.75} />
                  Unclear
                </span>
              </span>
            </span>{" "}
            <span className={s.h1b} aria-hidden="true">
              Know what they <em>meant</em> before you quote.
            </span>
          </h1>
          <p className={s.lede}>
            Paste a WhatsApp message or email. See what was said, what&rsquo;s vague, what&rsquo;s
            missing, and the questions to send back.
          </p>
          <div className={s.ctas}>
            <Link href={signedIn ? "/panel" : "/app"} className={s.primary}>
              {signedIn ? "Open your panel" : "Try it free"}
              <ArrowRight size={19} strokeWidth={2.5} aria-hidden="true" />
            </Link>
            {!signedIn ? (
              <GoogleButton size="lg" label="Sign in with Google" className={s.secondary} />
            ) : null}
          </div>
          <p className={s.micro}>
            {signedIn
              ? "Unlimited reviews · nothing saved"
              : `${freeReviews} free reviews · no account · nothing saved`}
          </p>
        </div>

        <div className={s.cardWrap} {...layer("card")}>
          <HeroCard items={cardItems()} />
        </div>
        <div className={`${s.mist} ${s.mistNear}`} aria-hidden="true" {...layer("mist-near")} />
      </div>
      <ParallaxFallback />
    </section>
  );
}
