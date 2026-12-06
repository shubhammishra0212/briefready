/*
 * The home page, "The fog lifts" (design.md). A painted hill-country valley
 * that starts in dawn mist and clears as you scroll: vague client words are
 * the fog, BriefReady is the sunrise. Every example on the page is the real
 * engine run on a message written by us.
 */
import { demoData } from "@/components/home/demoData";
import { getSession } from "@/lib/server/session";
import { FREE_REVIEWS } from "@/lib/trial";
import { GlassNav } from "./GlassNav";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { PhraseSky } from "./PhraseSky";
import { Rules } from "./Rules";
import { SceneMotion } from "./SceneMotion";
import {
  Closing,
  GoldenFooter,
  MarkBento,
  Pricing,
  PrivacyEvaporate,
  PromiseTrail,
  SceneHead,
  StepCards,
} from "./Scenes";
import s from "./scenes.module.css";

export async function FogHome() {
  const session = await getSession();
  const signedIn = Boolean(session);
  const data = demoData();
  return (
    <>
      <GlassNav signedIn={signedIn} />
      <main>
        <Hero signedIn={signedIn} freeReviews={FREE_REVIEWS} />
        <PhraseSky />
        <section id="how-it-works" className={s.how} aria-labelledby="how-h">
          <div className={`${s.wrap} ${s.howHead}`}>
            <SceneHead
              eyebrow="01 · How it works"
              id="how-h"
              center
              lede="Nothing to install, nothing to learn first. Watch BriefReady read the example message, written by us, exactly as it reads yours."
            >
              Five steps. About a <em>minute</em>.
            </SceneHead>
          </div>
          <HowItWorks data={data} />
          <div className={`${s.wrap} ${s.howPhone}`}>
            <StepCards data={data} />
          </div>
        </section>
        <MarkBento />
        <Rules data={data} />
        <PromiseTrail />
        <PrivacyEvaporate message={data.message} />
        <Pricing signedIn={signedIn} freeReviews={FREE_REVIEWS} />
        <Closing signedIn={signedIn} freeReviews={FREE_REVIEWS} />
      </main>
      <GoldenFooter />
      <SceneMotion />
    </>
  );
}
