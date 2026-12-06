/*
 * Variant 2, "Swiss Kinetic": the International Typographic Style, moving.
 * A visible 12-column grid, very large type, one accent. Every example on the
 * page is the real engine run on a message written by us.
 */
import type { Metadata } from "next";
import { analyse } from "@/engine/analyse";
import { DECISIONS } from "@/engine/label";
import { demoData } from "@/components/home/demoData";
import { EXAMPLES } from "@/lib/examples";
import { getSession } from "@/lib/server/session";
import { FREE_REVIEWS } from "@/lib/trial";
import { Hero } from "@/components/v2/Hero";
import { Readout } from "@/components/v2/Readout";
import { ProductScroll } from "@/components/v2/ProductScroll";
import {
  Closing,
  Footer,
  Header,
  Marks,
  Marquee,
  Plans,
  Privacy,
  Promises,
  SectionHead,
} from "@/components/v2/Sections";
import s from "@/components/v2/v2.module.css";
import { displayFace } from "@/components/v2/fonts";

export const metadata: Metadata = {
  title: "BriefReady — know what your client actually asked for",
};

export default async function SwissKinetic() {
  const session = await getSession();
  const signedIn = Boolean(session);
  const data = demoData();

  // The same example, through the same engine, for the names behind the counts.
  const r = analyse(EXAMPLES.find((e) => e.label === "Saree shop, Hinglish")!.text, {
    receivedOn: "2026-12-01",
  });
  const title = new Map(DECISIONS.map((d) => [d.id, d.title]));
  const missing = r.items
    .filter((i) => i.label === "missing")
    .map((i) => i.title ?? title.get(i.decisionId) ?? "");
  const unclear = r.items
    .filter((i) => i.label === "unclear" && i.evidence)
    .map((i) => i.evidence!.quote);

  return (
    <div className={`${s.root} ${displayFace.variable}`}>
      <div className={s.gridlines} aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>
      <Header signedIn={signedIn} />
      <main>
        <Hero signedIn={signedIn} freeReviews={FREE_REVIEWS} />
        <section id="how-it-works" className={s.section} aria-labelledby="v2-how">
          <SectionHead n="01" id="v2-how" title="Five steps. About a minute.">
            Nothing to install, nothing to learn first. Keep scrolling and watch BriefReady read the
            example message, written by us, exactly as it reads yours.
          </SectionHead>
          <ProductScroll data={data} />
        </section>

        <Marquee />

        <section className={s.section} aria-labelledby="v2-marks">
          <SectionHead n="02" id="v2-marks" title="Four marks. No legend needed.">
            Each mark says what it means in words, so you never have to guess what a colour stands
            for. Specimens from the example, written by us.
          </SectionHead>
          <Marks />
        </section>

        <section className={s.section} aria-labelledby="v2-count">
          <SectionHead n="03" id="v2-count" title="Counted by rules, not by AI.">
            The example message above, run through BriefReady&rsquo;s rules. These are its real
            results. Code decides every label, so it works with AI switched off.
          </SectionHead>
          <div className={s.wrap}>
            <Readout
              items={[
                {
                  label: "confirmed",
                  value: data.counts.confirmed,
                  note: "Said in the client’s own words. Each one is a quote.",
                },
                {
                  label: "unclear",
                  value: data.counts.unclear,
                  note: (
                    <>
                      Said, but vaguely:{" "}
                      {unclear.map((q, i) => (
                        <span key={q}>
                          {i > 0 ? ", " : null}
                          <span className={s.noteBlur}>&ldquo;{q}&rdquo;</span>
                        </span>
                      ))}
                      .
                    </>
                  ),
                },
                {
                  label: "missing",
                  value: data.counts.missing,
                  note: <>Never mentioned: {missing.join(", ").toLowerCase()}.</>,
                },
              ]}
            />
          </div>
        </section>

        <section className={s.section} aria-labelledby="v2-promises">
          <SectionHead n="04" id="v2-promises" title="Three promises." />
          <Promises />
        </section>

        <section className={s.section} aria-labelledby="v2-plans">
          <SectionHead n="05" id="v2-plans" title="Free to try. Free to keep using.">
            Start without an account. Sign in with Google when you want more; that&rsquo;s free too.
          </SectionHead>
          <Plans signedIn={signedIn} freeReviews={FREE_REVIEWS} />
        </section>

        <section className={s.section} aria-labelledby="v2-privacy">
          <SectionHead n="06" id="v2-privacy" title="Your client’s message stays yours." />
          <Privacy message={data.message} />
        </section>

        <Closing signedIn={signedIn} freeReviews={FREE_REVIEWS} />
      </main>
      <Footer />
    </div>
  );
}
