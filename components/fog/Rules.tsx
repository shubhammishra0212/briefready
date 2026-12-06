/*
 * Scene 5: the example message's real counts, on a clear midday sky.
 */
import { Cog } from "lucide-react";
import type { DemoData } from "@/components/home/demoData";
import { analyse } from "@/engine/analyse";
import { DECISIONS } from "@/engine/label";
import { EXAMPLES } from "@/lib/examples";
import { RuleCounters } from "./RuleCounters";
import { SceneHead } from "./Scenes";
import { Cloud, Grain, MiddayHills } from "./Scenery";
import s from "./scenes.module.css";

export function Rules({ data }: { data: DemoData }) {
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
    <section className={s.midday} aria-labelledby="rules-h">
      <div className={s.middaySky} aria-hidden="true">
        <Cloud className={`${s.cloud} ${s.cloudA}`} seed={1} />
        <Cloud className={`${s.cloud} ${s.cloudB}`} seed={2} />
        <Cloud className={`${s.cloud} ${s.cloudC}`} seed={3} />
      </div>
      <MiddayHills className={s.middayArt} />
      <Grain className={s.middayGrain} id="midday-grain" />
      <div className={s.wrap}>
        <SceneHead
          eyebrow="03 · Rules, not AI"
          id="rules-h"
          center
          lede="The example message above, run through BriefReady’s rules. These are its real results. Code decides every label: the same message gives the same result, every time."
        >
          Counted by rules, not by <em>AI</em>.
        </SceneHead>
        <p className={s.aiOff}>
          <Cog size={18} strokeWidth={2.25} aria-hidden="true" />
          Works with AI switched off
        </p>
        <RuleCounters
          items={[
            {
              label: "confirmed",
              value: data.counts.confirmed,
              note: "Said in the client’s own words. Each one is a quote.",
            },
            {
              label: "unclear",
              value: data.counts.unclear,
              note: <>Said, but vaguely: {unclear.map((q) => `“${q}”`).join(", ")}.</>,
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
  );
}
