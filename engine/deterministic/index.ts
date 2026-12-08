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
import { readCarefully, type Exclusion } from "./careful";
import { applyHedges } from "./hedge";
import { findLabelled } from "./labelled";
import { findLinks } from "./links";
import { findMoney } from "./money";
import { findRoles } from "./roles";
import { contains, overlaps } from "./scan";
import { findTerms } from "./terms";
import { findVague } from "./vague";

export type RulesResult = {
  hits: Hit[];
  vague: VagueFlag[];
  pageNames: Hit[];
  clauses: Clause[];
  kind: DeliverableKind | null;
  /** "Can you also do SEO?": asked, not requested (careful.ts). */
  asked: Hit[];
  /** "No login needed": kept out of the brief, with the client's words. */
  excluded: Exclusion[];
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
  // "4k dunga" is money, not a 4K file format
  const roles = findRoles(original, c).filter(
    (r) => !(r.rule === "done:files" && money.some((m) => overlaps(m.span, r.span))),
  );
  const labelled = findLabelled(original, cl);
  const terms = findTerms(original, c);
  const { flags, hits: vagueHits } = findVague(original, c);

  // a number that is really a budget or a date is not also a count
  const cleanCounts = counts.filter((h) => !money.some((m) => overlaps(m.span, h.span)));
  // a feature word inside the deliverable clipping ("online store") stays part of it
  // "Payment 50% advance" is payment terms, not a payment feature
  const termClauses = terms
    .filter((t) => t.decisionId === "payment")
    .map((t) => cl.find((x) => x.start <= t.span.start && t.span.start < x.end));
  const cleanFeatures = features.filter(
    (f) =>
      !(
        f.title === "Payments" &&
        termClauses.some((x) => x && x.start <= f.span.start && f.span.start < x.end)
      ) &&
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
    ...terms,
  ];
  // "maybe a blog": a hedge just before a stated thing makes it Unclear, not Confirmed
  const hedged = applyHedges(original, c, cl, definite);
  const plainVague = vagueHits.filter((v) => !hedged.flags.some((h) => contains(h.span, v.span)));
  // how each thing was said: asked, not wanted, only if, from an earlier chat
  const careful = readCarefully(original, c, cl, [...hedged.hits, ...plainVague]);
  const covering = [...hedged.flags, ...careful.flags];
  const vagueFlags = [
    ...flags.filter(
      (f) =>
        !covering.some((h) => contains(h.span, f.span)) &&
        !careful.excluded.some((x) => contains(x.span, f.span)),
    ),
    ...covering,
  ].sort((a, b) => a.span.start - b.span.start);
  const hits = careful.hits.sort(
    (a, b) => a.span.start - b.span.start || a.decisionId.localeCompare(b.decisionId),
  );

  const kind =
    (
      hits.find((h) => h.decisionId === "deliverable" && h.strength === "definite") ??
      deliverables[0]
    )?.kind ?? null;
  return {
    hits,
    vague: vagueFlags,
    pageNames,
    clauses: cl,
    kind,
    asked: careful.asked,
    excluded: careful.excluded,
  };
}
