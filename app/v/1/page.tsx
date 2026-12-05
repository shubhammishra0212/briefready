/*
 * Home page variant 1, "Cutting Table". A paper-craft desk seen from above:
 * the client's message is a printed scrap, their words are cut out and taped
 * onto a brief, labels are rubber-stamped, the missing budget is black tape.
 * All example content comes from the real engine (demoData), labelled.
 */
import Link from "next/link";
import { demoData } from "@/components/home/demoData";
import { GoogleButton } from "@/components/site/GoogleButton";
import { Wordmark } from "@/components/site/Wordmark";
import { buttonClass } from "@/components/ui/Button";
import { Access } from "@/components/v1/Access";
import { Mark, Stamp, s } from "@/components/v1/bits";
import { CutStage } from "@/components/v1/CutStage";
import { FoldedNote } from "@/components/v1/FoldedNote";
import { HeroScrap } from "@/components/v1/HeroScrap";
import { IndexCards, type CardSpec } from "@/components/v1/IndexCards";
import { MarksSheet } from "@/components/v1/MarksSheet";
import { Privacy } from "@/components/v1/Privacy";
import { Promises } from "@/components/v1/Promises";
import { Ruler } from "@/components/v1/Ruler";
import { getSession } from "@/lib/server/session";
import { FREE_REVIEWS } from "@/lib/trial";

const wrap = "mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-12";
const h2 =
  "font-serif font-medium tracking-[-0.022em] leading-[1.04] text-[38px] sm:text-[52px] lg:text-[60px]";

/** The sentence holding `q`, with one sentence either side, without stray emoji at the ends. */
function excerptAround(text: string, quote: string) {
  const q = text.indexOf(quote);
  const sentences = [
    ...text.matchAll(/[^.?!\p{Extended_Pictographic}]+[.?!\p{Extended_Pictographic}]*/gu),
  ].map((m) => ({
    start: m.index ?? 0,
    end: (m.index ?? 0) + m[0].length,
  }));
  const k = Math.max(
    0,
    sentences.findIndex((x) => x.start <= q && q < x.end),
  );
  const a = sentences[Math.max(0, k - 1)].start;
  const b = sentences[Math.min(sentences.length - 1, k + 1)].end;
  let ex = text.slice(a, b);
  const lead = ex.length - ex.replace(/^[^\p{L}\p{N}]+/u, "").length;
  ex = ex.slice(lead).replace(/[^\p{L}\p{N}.?!]+$/u, "");
  return { excerpt: ex, quoteAt: q - a - lead };
}

export default async function CuttingTable() {
  const session = await getSession();
  const data = demoData();
  const start = session ? "/panel" : "/app";
  const { message, marks, rows, questions, reply, counts } = data;

  const clips = marks.filter((m) => m.kind === "clip");
  const vague = marks.filter((m) => m.kind === "vague").map(({ start, end }) => ({ start, end }));
  const rowQuotes = new Set(rows.map((r) => r.quote).filter(Boolean));
  const guides = clips
    .filter((m) => !rowQuotes.has(message.slice(m.start, m.end)))
    .map(({ start, end }) => ({ start, end }));
  const heroTargets = clips.map(({ start, end }) => ({ start, end, tone: "confirmed" as const }));
  const vagueWords = vague.map((v) => message.slice(v.start, v.end));

  const sample =
    rows.find((r) => r.label === "confirmed" && r.quote && r.quote.length < 12) ?? rows[0];
  const { excerpt, quoteAt } = excerptAround(message, sample.quote!);

  const pieces: { text: string; inserted: boolean }[] = [];
  let at = 0;
  for (const r of reply.inserted) {
    if (r.start > at) pieces.push({ text: reply.text.slice(at, r.start), inserted: false });
    pieces.push({ text: reply.text.slice(r.start, r.end), inserted: true });
    at = r.end;
  }
  if (at < reply.text.length) pieces.push({ text: reply.text.slice(at), inserted: false });

  const lastInsert = reply.inserted[reply.inserted.length - 1];
  const snippetLead = reply.text.slice(Math.max(0, lastInsert.start - 13), lastInsert.start);
  const snippetInsert = reply.text.slice(lastInsert.start, lastInsert.end);

  const summary = `The full review of this message finds ${counts.confirmed} confirmed, ${counts.unclear} unclear and ${counts.missing} missing, with ${questions.length} questions to send.`;

  const cards: CardSpec[] = [
    {
      n: "01",
      title: "Paste the message",
      body: "Copy it from WhatsApp or email, in English or Hinglish. Nothing you paste is saved.",
      detail: (
        <p
          aria-hidden="true"
          className="rounded-[3px] border border-ink bg-white px-3 py-2 font-serif text-[16px] leading-snug"
        >
          {message}
        </p>
      ),
    },
    {
      n: "02",
      title: "See what they said",
      body: "Every fact on the brief is a clipping of their own words, checked character by character.",
      detail: (
        <div className="flex flex-wrap items-center gap-3">
          <span className={`${s.clipping} rotate-[-1.5deg] text-[18px]`}>{sample.quote}</span>
          <Stamp label="confirmed" className="-rotate-3" />
        </div>
      ),
    },
    {
      n: "03",
      title: "Ask about the gaps",
      body: "Vague words are smudged, missing details are taped over, and the questions come ranked.",
      detail: (
        <ol className="space-y-1.5 font-serif text-[16px] leading-snug">
          {questions.slice(0, 2).map((q, i) => (
            <li key={q} className="grid grid-cols-[20px_1fr]">
              <span className="text-muted italic">{i + 1}.</span>
              {q}
            </li>
          ))}
        </ol>
      ),
    },
    {
      n: "04",
      title: "Copy the reply",
      body: "Your questions go into the client's own message, right next to the words they're about.",
      detail: (
        <p className="font-serif text-[16px] leading-snug">
          <span className="text-muted">&hellip;{snippetLead.trimStart()}</span>
          <span className={s.insert}>{snippetInsert}</span>
        </p>
      ),
    },
  ];

  const promises = [
    {
      line: "It never writes a fact your client didn't say.",
      detail:
        "Every line on the brief is a clipping from the message itself. If something isn't there, it stays black tape, not a guess.",
    },
    {
      line: "It never lets AI decide what's confirmed.",
      detail:
        "Rules in code set every Confirmed, Unclear and Missing label, and the whole review works without AI.",
    },
    {
      line: "It never keeps your client's message.",
      detail: "Nothing you paste is saved, and no message ever goes in a link.",
    },
  ];

  return (
    <div className={`${s.page} min-h-dvh`}>
      <Ruler />
      <div className="lg:pl-10">
        {/* ---------- Header ---------- */}
        <header className={`${wrap} flex items-center justify-between gap-4 pt-4 pb-2 sm:pt-6`}>
          <Wordmark />
          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/how-it-works"
              className="hidden min-h-11 items-center rounded-md px-3 text-[15px] font-semibold hover:bg-black/[0.04] md:inline-flex"
            >
              How it works
            </Link>
            <Link
              href="/privacy"
              className="hidden min-h-11 items-center rounded-md px-3 text-[15px] font-semibold hover:bg-black/[0.04] md:inline-flex"
            >
              Privacy
            </Link>
            {session ? null : (
              <Link
                href="/login"
                className="hidden min-h-11 items-center rounded-md px-3 text-[15px] font-semibold hover:bg-black/[0.04] sm:inline-flex"
              >
                Sign in
              </Link>
            )}
            <Link href={start} className={buttonClass("primary", "md", "ml-1")}>
              {session ? "Open your panel" : "Try it free"}
            </Link>
          </nav>
        </header>

        <main>
          {/* ---------- Hero ---------- */}
          <section
            className={`${wrap} grid items-center gap-12 pt-10 pb-20 sm:pt-16 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-32`}
          >
            <div className="lg:col-span-6">
              <h1 className="font-serif text-[48px] leading-[0.98] font-medium tracking-[-0.03em] sm:text-[66px] lg:text-[76px]">
                Cut out what your client <em className="font-normal">actually</em> said.
                <span className="mt-4 block text-[0.5em] leading-[1.1] tracking-[-0.02em] text-muted sm:mt-5">
                  Then ask about the rest.
                </span>
              </h1>
              <p className="mt-7 max-w-[520px] text-[18px] leading-[1.6] text-ink/80">
                Paste a client&rsquo;s WhatsApp or email message, in English or Hinglish. BriefReady
                clips their exact words onto a brief, smudges what&rsquo;s vague, tapes over
                what&rsquo;s missing and writes the questions to send before you quote.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link href={start} className={buttonClass("primary", "lg")}>
                  {session ? "Open your panel" : "Try it free"}
                </Link>
                {session ? null : <GoogleButton size="lg" label="Sign in with Google" />}
              </div>
              <p className="mt-4 text-[15px] font-medium text-muted">
                {FREE_REVIEWS} free reviews, no account. Nothing you paste is saved.
              </p>
            </div>
            <div className="lg:col-span-6 lg:pl-6">
              <HeroScrap message={message} targets={heroTargets} vague={vague} />
            </div>
          </section>

          {/* ---------- 01 The cut (on the mat) ---------- */}
          <section aria-labelledby="v1-cut" className={`${s.mat} relative`}>
            <div
              aria-hidden="true"
              className={`${s.ticksX} absolute inset-x-0 top-0 text-[var(--mat-ink)]`}
            />
            <div className={`${wrap} relative pt-20 sm:pt-28`}>
              <p className="flex items-baseline gap-3 text-[15px] font-semibold text-[var(--mat-muted)]">
                <span className="font-serif text-[22px] font-medium text-[var(--mat-ink)] italic">
                  01
                </span>
                <span
                  className="h-px w-8 translate-y-[-5px] bg-current opacity-60"
                  aria-hidden="true"
                />
                One message, cut into a brief
              </p>
              <h2 id="v1-cut" className={`${h2} mt-5 max-w-[860px] text-[var(--mat-ink)]`}>
                Nothing goes on the brief unless it was{" "}
                <em className="font-normal">cut from the message.</em>
              </h2>
              <p className="mt-5 max-w-[580px] text-[18px] leading-[1.6] text-[var(--mat-muted)]">
                Scroll, and watch each fact get cut out of the client&rsquo;s words and taped down.
                Where the client said nothing, there&rsquo;s black tape instead of a guess.
              </p>
            </div>
            <CutStage
              message={message}
              rows={rows}
              vague={vague}
              guides={guides}
              summary={summary}
            />
          </section>

          {/* ---------- 02 How it works: index cards ---------- */}
          <section aria-labelledby="v1-how" className="pt-24 sm:pt-32 lg:pt-0">
            <IndexCards cards={cards}>
              <Mark n="02">How it works</Mark>
              <h2 id="v1-how" className={`${h2} mt-5 max-w-[760px]`}>
                Four moves, <em className="font-normal">from paste to send.</em>
              </h2>
            </IndexCards>
          </section>

          {/* ---------- 03 The four marks ---------- */}
          <section aria-labelledby="v1-marks" className={`${wrap} pt-24 pb-10 sm:pt-32`}>
            <Mark n="03">The four marks</Mark>
            <h2 id="v1-marks" className={`${h2} mt-5 max-w-[820px]`}>
              Four marks. <em className="font-normal">You&rsquo;ll read them without a legend.</em>
            </h2>
            <div className="mt-14 sm:mt-20">
              <MarksSheet
                excerpt={excerpt}
                quoteAt={quoteAt}
                quote={sample.quote!}
                vagueWords={vagueWords}
              />
            </div>
          </section>

          {/* ---------- 04 Promises: typewriter strips ---------- */}
          <section
            aria-labelledby="v1-promises"
            className={`${wrap} grid gap-12 pt-24 sm:pt-36 lg:grid-cols-12 lg:gap-10`}
          >
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <Mark n="04">Promises</Mark>
                <h2 id="v1-promises" className={`${h2} mt-5`}>
                  Three things it will <em className="font-normal">never</em> do.
                </h2>
              </div>
            </div>
            <div className="lg:col-span-8 lg:pt-4">
              <Promises items={promises} />
            </div>
          </section>

          {/* ---------- 05 Free vs signed in ---------- */}
          <section aria-labelledby="v1-access" className={`${wrap} pt-24 sm:pt-36`}>
            <Mark n="05">Free, either way</Mark>
            <h2 id="v1-access" className={`${h2} mt-5 max-w-[760px]`}>
              Start without an account. <em className="font-normal">Sign in when you need more.</em>
            </h2>
            <div className="mt-12 sm:mt-16">
              <Access free={FREE_REVIEWS} start={start} signedIn={Boolean(session)} />
            </div>
          </section>

          {/* ---------- 06 Privacy ---------- */}
          <section
            aria-labelledby="v1-privacy"
            className={`${wrap} grid items-center gap-12 pt-28 pb-28 sm:pt-40 sm:pb-36 lg:grid-cols-12 lg:gap-14`}
          >
            <div className="lg:col-span-6">
              <Mark n="06">Privacy</Mark>
              <h2 id="v1-privacy" className={`${h2} mt-5`}>
                Their message <em className="font-normal">stays theirs.</em>
              </h2>
              <ul className="mt-8 border-t border-[rgba(23,22,15,0.2)]">
                {[
                  "Nothing you paste is saved.",
                  "No message ever goes in a URL, so it can't end up in links or history.",
                  "The free-review count is a number in your browser, never your text.",
                  "Signing in keeps your name and email in a signed cookie. There is no user database.",
                ].map((f) => (
                  <li
                    key={f}
                    className="border-b border-dashed border-[rgba(23,22,15,0.22)] py-3.5 text-[17px] leading-[1.5] font-medium"
                  >
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/privacy"
                className="mt-5 inline-flex min-h-11 items-center text-[16px] font-semibold text-cobalt underline underline-offset-4"
              >
                Read how privacy works
              </Link>
            </div>
            <div className="lg:col-span-6">
              <Privacy message={message} />
            </div>
          </section>

          {/* ---------- Closing: the reply as a folded note ---------- */}
          <section aria-labelledby="v1-close" className={`${s.mat} relative overflow-hidden`}>
            <div
              aria-hidden="true"
              className={`${s.ticksX} absolute inset-x-0 top-0 text-[var(--mat-ink)]`}
            />
            <div
              className={`${wrap} grid items-center gap-14 pt-24 pb-28 sm:pt-32 sm:pb-36 lg:grid-cols-12 lg:gap-12`}
            >
              <div className="lg:col-span-5">
                <h2 id="v1-close" className={`${h2} text-[var(--mat-ink)]`}>
                  Ask first. <em className="font-normal">Then quote.</em>
                </h2>
                <p className="mt-5 max-w-[460px] text-[18px] leading-[1.6] text-[var(--mat-muted)]">
                  Send back the client&rsquo;s own message with your questions written in. They
                  answer next to their own words, and you quote on facts.
                </p>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <Link
                    href={start}
                    className={buttonClass(
                      "secondary",
                      "lg",
                      "border-transparent! bg-[var(--mat-ink)]! hover:bg-white!",
                    )}
                  >
                    {session ? "Open your panel" : "Try it free"}
                  </Link>
                  {session ? null : <GoogleButton size="lg" label="Sign in with Google" />}
                </div>
              </div>
              <div className="lg:col-span-7 lg:pl-8">
                <FoldedNote pieces={pieces} />
              </div>
            </div>
          </section>
        </main>

        {/* ---------- Footer ---------- */}
        <footer className={`${wrap} pt-12 pb-14`}>
          <div className="flex flex-col gap-6 border-t border-[rgba(23,22,15,0.25)] pt-8 sm:flex-row sm:items-center sm:justify-between">
            <Wordmark />
            <nav aria-label="Footer" className="flex flex-wrap gap-x-2 gap-y-1">
              {[
                ["/how-it-works", "How it works"],
                ["/privacy", "Privacy"],
                ["/login", "Sign in"],
                ["/app", "Open the app"],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="inline-flex min-h-11 items-center rounded-md px-2 text-[15px] font-semibold hover:bg-black/[0.04]"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <p className="mt-6 text-[15px] font-medium text-muted">
            Built by Team Parakh for CodeCrafters India 2026.
          </p>
        </footer>
      </div>
    </div>
  );
}
