/*
 * The deterministic pass: every rule, in a fixed order, over one message.
 * Same input → same output, every time (no clock, no randomness, no network).
 */
import type { Canon } from "../canon";
import type { DeliverableKind, Hit, VagueFlag } from "../types";
import { clauses, type Clause } from "./clauses";
import { findCounts } from "./counts";
import { findDates } from "./dates";
import { findDeliverables } from "./deliverable";
import { findFeatures, findPageNames, findPlatforms } from "./features";
import { findLabelled } from "./labelled";
import { findLinks } from "./links";
import { findMoney } from "./money";
import { findRoles } from "./roles";
import { overlaps } from "./scan";
import { findVague } from "./vague";

export type RulesResult = {
  hits: Hit[];
  vague: VagueFlag[];
  pageNames: Hit[];
  clauses: Clause[];
  kind: DeliverableKind | null;
};

export function runRules(
  original: string,
  c: Canon,
  opts: { receivedOn?: Date } = {},
): RulesResult {
  const cl = clauses(original);
  const deliverables = findDeliverables(original, c);
  const counts = findCounts(original, c);
  const money = findMoney(original, c, cl);
  const dates = findDates(original, c, cl, opts);
  const features = findFeatures(original, c);
  const { names: pageNames, listHit } = findPageNames(original, c, cl);
  const links = findLinks(original, c, cl);
  const roles = findRoles(original, c);
  const labelled = findLabelled(original, cl);
  const { flags, hits: vagueHits } = findVague(original, c);

  // a number that is really a budget or a date is not also a count
  const cleanCounts = counts.filter((h) => !money.some((m) => overlaps(m.span, h.span)));
  // a feature word inside the deliverable clipping ("online store") stays part of it
  const cleanFeatures = features.filter(
    (f) =>
      !deliverables.some(
        (d) =>
          d.span.start <= f.span.start &&
          f.span.end <= d.span.end &&
          d.kind === "website" &&
          f.title !== "Selling online",
      ),
  );
  const platforms = findPlatforms(original, c, [...deliverables, ...cleanFeatures, ...links]);

  // vague words inside a definite answer don't make it unclear ("simple 5 page site" keeps "5 page")
  const definite = [
    ...deliverables,
    ...cleanCounts,
    ...(listHit ? [listHit] : []),
    ...money,
    ...dates,
    ...cleanFeatures,
    ...platforms,
    ...links,
    ...roles,
    ...labelled,
  ];
  const hits = [...definite, ...vagueHits].sort(
    (a, b) => a.span.start - b.span.start || a.decisionId.localeCompare(b.decisionId),
  );

  const kind = deliverables[0]?.kind ?? null;
  return { hits, vague: flags, pageNames, clauses: cl, kind };
}
