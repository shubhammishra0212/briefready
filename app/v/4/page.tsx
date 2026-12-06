import type { Metadata } from "next";
import Link from "next/link";
import { Copy, Scissors } from "lucide-react";
import { Armed } from "@/components/v4/Armed";
import { Marked, Note, Stamp, Typed, v } from "@/components/v4/bits";
import { caseData } from "@/components/v4/caseData";
import { MarginIndex, type IndexEntry } from "@/components/v4/MarginIndex";
import s from "@/components/v4/case.module.css";
import { GoogleButton } from "@/components/site/GoogleButton";
import { Wordmark } from "@/components/site/Wordmark";
import { buttonClass } from "@/components/ui/Button";
import { FadeWordmark } from "@/components/v/FadeWordmark";
import { getSession } from "@/lib/server/session";
import { FREE_REVIEWS } from "@/lib/trial";

export const metadata: Metadata = { title: "Case File · BriefReady" };

const INDEX: IndexEntry[] = [
  { id: "front", num: "—", label: "Front page" },
  { id: "method", num: "§1", label: "The method" },
  { id: "marks", num: "§2", label: "Definitions" },
  { id: "terms", num: "§3", label: "Terms" },
  { id: "exhibit-b", num: "§4", label: "Exhibit B" },
  { id: "sealed", num: "§5", label: "Sealed" },
  { id: "next", num: "§6", label: "Your next message" },
];

/* Illustrative margin notes in the reader's own hand (written by us). */
const PEN: Record<string, string> = {
  modern: "modern like which site? ask for 2 or 3",
  "Maybe a blog": "blog: in this job, or not?",
  jaldi: "jaldi = before 20 Jan, or sooner?",
};

export default async function CaseFile() {
  const session = await getSession();
  const d = caseData();
  const start = session
    ? { href: "/panel", label: "Open your panel" }
    : { href: "/app", label: "Try it free" };
  const ex = (q: string) => d.rows.find((r) => r.quote === q);
  const deadline = d.rows.find((r) => r.title === "Deadline");
  const sameWhy = d.missing.every((m) => m.why === d.missing[0]?.why);

  // The reply, cut at the questions BriefReady threaded into it.
  const replyParts: { text: string; inserted: boolean }[] = [];
  let at = 0;
  for (const r of d.reply.inserted) {
    if (r.start > at) replyParts.push({ text: d.reply.text.slice(at, r.start), inserted: false });
    replyParts.push({ text: d.reply.text.slice(r.start, r.end), inserted: true });
    at = r.end;
  }
  if (at < d.reply.text.length) replyParts.push({ text: d.reply.text.slice(at), inserted: false });

  return (
    <Armed className={s.root}>
      {/* ---------- Masthead ---------- */}
      <header className={s.wrap}>
        <div className={s.mast}>
          <Wordmark />
          <nav aria-label="Site" className={s.mastNav}>
            <Link href="/how-it-works" className={s.navLink}>
              How it works
            </Link>
            <Link href="/privacy" className={s.navLink}>
              Privacy
            </Link>
            {session ? null : (
              <Link href="/login" className={s.navLink}>
                Log in
              </Link>
            )}
            <Link href={start.href} className={buttonClass("primary", "md", `${s.mastCta} ${s.btnP}`)}>
              {start.label}
            </Link>
          </nav>
        </div>
        <div className={s.rule2} aria-hidden="true" />
        <div className={s.dateline}>
          <span>One client message, examined line by line</span>
          <span>Example, written by us · received 1 December 2026</span>
        </div>
      </header>

      <main>
        {/* ---------- Front page ---------- */}
        <section id="front" className={`${s.wrap} ${s.hero}`} aria-labelledby="v4-h1">
          <FadeWordmark className={s.letterhead} size="clamp(64px, 13vw, 176px)" />
          <div className={s.heroText}>
            <h1 id="v4-h1" className={s.h1}>
              <span className={s.h1Line}>
                <span className={s.h1In} style={v({ "--gy": "0%" })}>
                  Nothing assumed.
                </span>
              </span>{" "}
              <em className={s.h1Line}>
                <span className={s.h1In} style={v({ "--gy": "100%" })}>
                  Everything <span className={s.h1Hl}>cited.</span>
                </span>
              </em>
            </h1>
            <p className={s.dek}>
              Paste a client&rsquo;s WhatsApp or email, in English or Hinglish. BriefReady shows
              what they actually said, word for word, marks what they left vague or never said, and
              writes the questions to send before you quote.
            </p>
            <div className={s.ctaRow}>
              <Link href={start.href} className={buttonClass("primary", "lg", s.btnP)}>
                {start.label}
              </Link>
              {session ? null : <GoogleButton size="lg" label="Sign in with Google" />}
            </div>
            <p className={s.ctaNote}>
              {FREE_REVIEWS} free reviews without an account. Nothing you paste is saved.
            </p>
          </div>

          <figure className={s.exhibitA}>
            <div className={s.sheetHead}>
              <span className={s.exhibitTitle}>Exhibit A</span>
              <span className={s.sheetLabel}>Example, written by us</span>
            </div>
            <blockquote className={s.heroMsg}>
              <Marked segments={d.segments} vague refs />
            </blockquote>
            <figcaption className={s.tally}>
              <span className={s.tallyRow}>
                <Stamp label="confirmed" i={0} tilt={-4} />
                <span className={s.tallyText}>
                  &ldquo;{deadline?.quote}&rdquo;, read as {deadline?.normalised}
                </span>
              </span>
              <span className={s.tallyRow}>
                <Stamp label="unclear" i={1} tilt={2} />
                <span className={s.tallyText}>&ldquo;modern&rdquo; means what, exactly?</span>
              </span>
              <span className={s.tallyRow}>
                <Stamp label="missing" i={2} tilt={-2} />
                <span className={s.tallyText}>
                  Budget: <span className={s.barSm}>not stated by client</span>
                </span>
              </span>
            </figcaption>
          </figure>
        </section>

        <div className={`${s.wrap} ${s.body}`}>
          <aside className={s.indexCol}>
            <MarginIndex entries={INDEX} cta={start} />
          </aside>

          <div className={s.content}>
            {/* ---------- §1 The method ---------- */}
            <section id="method" className={s.section} aria-labelledby="v4-method">
              <h2 id="v4-method" className={`${s.h2} grad-type`}>
                <span className={s.secNum}>§1</span> How one message becomes a brief
              </h2>
              <div className={s.cols}>
                <p className={s.lede}>
                  Every review runs the same four steps, in the same order, on your client&rsquo;s
                  own words. Fixed rules find what was asked for, how much, by when and for how much
                  money, and every phrase they treat as fact is checked against the message,
                  character by character.
                </p>
                <p>
                  Below, the four steps run on one message we wrote as an example. What you see is
                  the real engine&rsquo;s output for it, not a mock-up.
                </p>
              </div>

              {/* i. Paste */}
              <div className={s.block} data-r>
                <div className={s.main}>
                  <h3 className={s.h3}>
                    <span className={s.stepNum}>i.</span> Paste the message
                  </h3>
                  <p className={s.p}>
                    Copy the WhatsApp or email exactly as the client sent it and paste it in.
                    English or Roman-script Hinglish. No account needed for your first{" "}
                    {FREE_REVIEWS} reviews.
                  </p>
                  <div className={s.paste}>
                    <span className={s.ruler} aria-hidden="true" />
                    <p className={s.pasteText}>{d.message}</p>
                    <p className={s.pasteMeta}>
                      <span>Example, written by us</span>
                      <span>Read character by character: {d.length} characters</span>
                    </p>
                  </div>
                </div>
                <aside className={s.margin}>
                  <Note>
                    The review is built by code running in your browser. The message isn&rsquo;t
                    saved and never goes in the page address.
                  </Note>
                </aside>
              </div>

              {/* ii. What they said */}
              <div className={s.block} data-r>
                <div className={s.main}>
                  <h3 className={s.h3}>
                    <span className={s.stepNum}>ii.</span> See what they actually said
                  </h3>
                  <p className={s.p}>
                    Each fact is a quote, cut from the message. If the exact words aren&rsquo;t
                    there, it isn&rsquo;t shown as something the client said. The footnotes are the
                    proof.
                  </p>
                  <blockquote className={s.evidence}>
                    <Marked segments={d.segments} idPrefix="v4" />
                  </blockquote>
                  <p className={s.evidenceFoot}>
                    Each of these {d.citations.length} quotes was found, character for character, in
                    the message.
                  </p>
                </div>
                <aside className={s.margin} aria-label="Footnotes">
                  <ol className={s.fns}>
                    {d.citations.map((c) => (
                      <li
                        key={c.n}
                        id={`v4-fn-${c.n}`}
                        className={s.fn}
                        style={v({ "--i": c.n - 1 })}
                      >
                        <a href={`#v4-ref-${c.n}`} className={s.fnNum}>
                          <span className="sr-only">Back to reference </span>
                          {c.n}
                        </a>
                        <div>
                          <p className={s.fnQuote}>&ldquo;{c.quote}&rdquo;</p>
                          <p className={s.fnMeta}>
                            {c.title}. Verified in the message, characters {c.from}&ndash;{c.to}.
                            {c.normalised ? ` Read as ${c.normalised}.` : ""}
                          </p>
                          <Stamp
                            label="confirmed"
                            i={c.n - 1}
                            tilt={c.n % 2 ? -3 : 2}
                            className={s.fnStamp}
                          />
                        </div>
                      </li>
                    ))}
                  </ol>
                </aside>
              </div>

              {/* iii. Gaps */}
              <div className={s.block}>
                <div className={s.main}>
                  <h3 className={s.h3}>
                    <span className={s.stepNum}>iii.</span> Ask about the gaps
                  </h3>
                  <p className={s.p}>
                    Some words sound like an answer and aren&rsquo;t one. Those are marked Unclear,
                    with the rule that fired. What the client never mentioned gets a black bar: not
                    stated by client.
                  </p>
                </div>
              </div>

              <div className={s.ledger}>
                {d.vague.map((x, i) => (
                  <div key={x.quote} className={`${s.block} ${s.ledgerRow}`} data-r>
                    <div className={s.main}>
                      <div className={s.ledgerLine}>
                        <span className={s.ledgerTitle}>{x.title}</span>
                        <span className={s.strike} style={v({ "--i": 0 })}>
                          &ldquo;{x.quote}&rdquo;
                        </span>
                        <Stamp label="unclear" i={1} tilt={i % 2 ? 3 : -3} />
                      </div>
                      <p className={s.ledgerWhy}>{x.why}</p>
                    </div>
                    <aside className={s.margin}>
                      {PEN[x.quote] ? (
                        <p className={s.pen}>
                          <svg className={s.penArrow} viewBox="0 0 64 28" aria-hidden="true">
                            <path d="M62 6 C 44 2, 22 4, 6 20 M6 20 L 7 9 M6 20 L 17 19" />
                          </svg>
                          <span className={s.penText}>{PEN[x.quote]}</span>
                        </p>
                      ) : null}
                    </aside>
                  </div>
                ))}
                {d.missing.map((x, i) => (
                  <div key={x.title} className={`${s.block} ${s.ledgerRow}`} data-r>
                    <div className={s.main}>
                      <div className={s.ledgerLine}>
                        <span className={s.ledgerTitle}>{x.title}</span>
                        <span className={s.redact}>
                          <span aria-hidden="true">not stated by client</span>
                          <span className="sr-only">Not stated by client. To be confirmed.</span>
                        </span>
                        <Stamp label="missing" i={1} tilt={i % 2 ? 2 : -2} />
                      </div>
                      {sameWhy && i < d.missing.length - 1 ? null : (
                        <p className={s.ledgerWhy}>
                          {sameWhy && d.missing.length > 1 ? `All ${d.missing.length}: ` : ""}
                          {x.why}
                        </p>
                      )}
                    </div>
                    <aside className={s.margin} />
                  </div>
                ))}
                <div className={s.block}>
                  <p className={`${s.main} ${s.penKey}`}>
                    <span className={s.penKeyInk}>Cobalt handwriting</span> is always yours: notes
                    and proposals you add. These three are written by us, for illustration.
                  </p>
                </div>
              </div>

              <div className={s.block} data-r>
                <div className={s.main}>
                  <h4 className={s.h4}>The questions to send, ranked by what blocks the work</h4>
                  <ol className={s.questions}>
                    {d.questions.map((q, i) => (
                      <li key={q} style={v({ "--i": i })}>
                        <span className={s.qNum} aria-hidden="true">
                          {i + 1}
                        </span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <aside className={s.margin}>
                  <Note>
                    Up to five questions, ranked by how much each gap holds up the job. Edit or drop
                    any of them before you send.
                  </Note>
                </aside>
              </div>

              {/* iv. Reply */}
              <div className={s.block} data-r>
                <div className={s.main}>
                  <h3 className={s.h3}>
                    <span className={s.stepNum}>iv.</span> Copy the reply
                  </h3>
                  <p className={s.p}>
                    BriefReady threads the questions into the client&rsquo;s own message, right
                    after the words they&rsquo;re about. Your reply reads like a conversation, not a
                    form.
                  </p>
                  <figure className={s.reply}>
                    <div className={s.sheetHead}>
                      <span className={s.exhibitTitle}>Your reply</span>
                      <span className={s.sheetLabel}>Example, written by us</span>
                    </div>
                    <p className={s.replyText}>
                      {replyParts.map((p, i) =>
                        p.inserted ? (
                          <span key={i} className={s.insWrap}>
                            <span className={s.caretMark} aria-hidden="true">
                              &#8248;
                            </span>
                            <ins className={s.ins} style={v({ "--i": i })}>
                              {p.text}
                            </ins>
                          </span>
                        ) : (
                          <span key={i}>{p.text}</span>
                        ),
                      )}
                    </p>
                    <div className={s.replyFoot} aria-hidden="true">
                      <span className={s.fakeBtn}>
                        <Copy size={16} strokeWidth={2.25} />
                        Copy reply
                      </span>
                    </div>
                  </figure>
                </div>
                <aside className={s.margin}>
                  <Note>
                    When you copy, every line still shown as the client&rsquo;s words is checked
                    against the message once more.
                  </Note>
                </aside>
              </div>
            </section>

            {/* ---------- §2 Definitions ---------- */}
            <section id="marks" className={s.section} aria-labelledby="v4-marks">
              <h2 id="v4-marks" className={`${s.h2} grad-type`}>
                <span className={s.secNum}>§2</span> Four marks, one meaning each
              </h2>
              <p className={`${s.p} ${s.intro}`}>
                In this file, and in every review, these four marks mean exactly one thing. Nothing
                else looks like them.
              </p>
              <dl className={s.defs}>
                <div className={s.def} data-r>
                  <dt className={s.defTerm}>
                    <span className={s.defLetter}>(a)</span> Clipping
                  </dt>
                  <dd className={s.defBody}>
                    <p>
                      The client said it. Their exact words, cut out of the message and verified
                      against it.
                    </p>
                    <div className={s.specimen} aria-hidden="true">
                      <span className={`clip ${s.specClip}`}>
                        <Scissors size={14} />
                        <span>{ex("5 pages")?.quote ?? "5 pages"}</span>
                      </span>
                    </div>
                  </dd>
                </div>
                <div className={s.def} data-r>
                  <dt className={s.defTerm}>
                    <span className={s.defLetter}>(b)</span> Black bar
                  </dt>
                  <dd className={s.defBody}>
                    <p>
                      Nobody said it. A decision the job needs that the message never mentions, to
                      be confirmed with the client.
                    </p>
                    <div className={s.specimen} aria-hidden="true">
                      <span className={s.redact}>not stated by client</span>
                    </div>
                  </dd>
                </div>
                <div className={s.def} data-r>
                  <dt className={s.defTerm}>
                    <span className={s.defLetter}>(c)</span> Blurred word
                  </dt>
                  <dd className={s.defBody}>
                    <p>
                      They said something, but not enough to work from. &ldquo;Modern&rdquo;,
                      &ldquo;jaldi&rdquo;, &ldquo;maybe a blog&rdquo;: blurred until you ask.
                    </p>
                    <div className={s.specimen} aria-hidden="true">
                      <span className={s.specBlur}>modern</span>
                    </div>
                  </dd>
                </div>
                <div className={s.def} data-r>
                  <dt className={s.defTerm}>
                    <span className={s.defLetter}>(d)</span> Handwriting
                  </dt>
                  <dd className={s.defBody}>
                    <p>
                      Your words, not the client&rsquo;s. A price or date you propose is written in
                      your hand, in cobalt, so it can never pass for something they said.
                    </p>
                    <div className={s.specimen} aria-hidden="true">
                      <span className={s.specHand}>
                        <span className={s.penText}>₹20,000</span>
                        <span className={s.specTag}>Your proposal · not from the client</span>
                      </span>
                    </div>
                  </dd>
                </div>
              </dl>
            </section>

            {/* ---------- §3 Terms ---------- */}
            <section id="terms" className={s.section} aria-labelledby="v4-terms">
              <h2 id="v4-terms" className={`${s.h2} grad-type`}>
                <span className={s.secNum}>§3</span> Three terms we hold ourselves to
              </h2>
              <ol className={s.terms}>
                <li className={s.block} data-r>
                  <div className={`${s.main} ${s.term}`}>
                    <span className={s.clause} aria-hidden="true">
                      3.1
                    </span>
                    <div>
                      <h3 className={s.termHead}>
                        <Typed text="BriefReady never writes a fact the client didn’t say." />
                      </h3>
                      <p className={s.p}>
                        Every Confirmed line is a quote that exists, character for character, in the
                        message you pasted. Anything else is Unclear or Missing.
                      </p>
                    </div>
                  </div>
                  <aside className={s.margin}>
                    <Note>
                      See footnotes <a href="#v4-fn-1">1</a> to{" "}
                      <a href={`#v4-fn-${d.citations.length}`}>{d.citations.length}</a> in §1: each
                      one cites where its words sit in the message.
                    </Note>
                  </aside>
                </li>
                <li className={s.block} data-r>
                  <div className={`${s.main} ${s.term}`}>
                    <span className={s.clause} aria-hidden="true">
                      3.2
                    </span>
                    <div>
                      <h3 className={s.termHead}>
                        <Typed text="BriefReady never lets AI decide what’s confirmed." />
                      </h3>
                      <p className={s.p}>
                        Fixed rules in code set every label, and the review works with no AI at all.
                        If you switch the optional AI step on, it can only suggest the
                        client&rsquo;s exact words, and code checks each one.
                      </p>
                    </div>
                  </div>
                  <aside className={s.margin}>
                    <p className={s.marginLabel}>Labels, set by code</p>
                    <div className={s.stampStack}>
                      <Stamp label="confirmed" i={0} tilt={-3} />
                      <Stamp label="unclear" i={1} tilt={2} />
                      <Stamp label="missing" i={2} tilt={-1} />
                    </div>
                  </aside>
                </li>
                <li className={s.block} data-r>
                  <div className={`${s.main} ${s.term}`}>
                    <span className={s.clause} aria-hidden="true">
                      3.3
                    </span>
                    <div>
                      <h3 className={s.termHead}>
                        <Typed text="BriefReady never keeps your client’s message." />
                      </h3>
                      <p className={s.p}>
                        Not on our server, not in a database, not in the page address. Signed in or
                        not.
                      </p>
                    </div>
                  </div>
                  <aside className={s.margin}>
                    <Note>
                      See <a href="#sealed">§5, Sealed</a>, for exactly what is and isn&rsquo;t
                      kept.
                    </Note>
                  </aside>
                </li>
              </ol>
            </section>

            {/* ---------- §4 Exhibit B ---------- */}
            <section id="exhibit-b" className={s.section} aria-labelledby="v4-exb">
              <h2 id="v4-exb" className={`${s.h2} grad-type`}>
                <span className={s.secNum}>§4</span> {FREE_REVIEWS} reviews on us. Then sign in,
                still free.
              </h2>
              <div className={s.exbStage} data-r>
                <article className={s.exb}>
                  <svg className={s.clipSvg} viewBox="0 0 40 110" aria-hidden="true">
                    <path d="M14 98 V 22 a 9 9 0 0 1 18 0 V 88 a 14 14 0 0 1 -28 0 V 30" />
                  </svg>
                  <div className={s.sheetHead}>
                    <span className={s.exhibitTitle}>Exhibit B</span>
                    <span className={s.sheetLabel}>Free either way</span>
                  </div>
                  <div className={s.exbCols}>
                    <section className={s.exbCol} aria-labelledby="v4-free">
                      <h3 id="v4-free" className={s.exbHead}>
                        Without an account
                      </h3>
                      <dl className={s.exbList}>
                        <div style={v({ "--i": 0 })}>
                          <dt>Reviews</dt>
                          <dd>{FREE_REVIEWS} free, in this browser</dd>
                        </div>
                        <div style={v({ "--i": 1 })}>
                          <dt>Your panel</dt>
                          <dd>Not included</dd>
                        </div>
                        <div style={v({ "--i": 2 })}>
                          <dt>What&rsquo;s kept</dt>
                          <dd>
                            How many free reviews you&rsquo;ve used, as a number, in your browser
                          </dd>
                        </div>
                        <div style={v({ "--i": 3 })}>
                          <dt>Client&rsquo;s message</dt>
                          <dd>Never saved</dd>
                        </div>
                      </dl>
                      <Link href="/app" className={buttonClass("primary", "md", `${s.exbBtn} ${s.btnP}`)}>
                        Try it free
                      </Link>
                    </section>
                    <section className={s.exbCol} aria-labelledby="v4-signed">
                      <h3 id="v4-signed" className={s.exbHead}>
                        Signed in with Google
                      </h3>
                      <dl className={s.exbList}>
                        <div style={v({ "--i": 0 })}>
                          <dt>Reviews</dt>
                          <dd>Unlimited, still free</dd>
                        </div>
                        <div style={v({ "--i": 1 })}>
                          <dt>Your panel</dt>
                          <dd>Your own panel and settings</dd>
                        </div>
                        <div style={v({ "--i": 2 })}>
                          <dt>What&rsquo;s kept</dt>
                          <dd>
                            Your name and email, in a signed cookie in your browser. No user
                            database.
                          </dd>
                        </div>
                        <div style={v({ "--i": 3 })}>
                          <dt>Client&rsquo;s message</dt>
                          <dd>Never saved</dd>
                        </div>
                      </dl>
                      {session ? (
                        <Link href="/panel" className={buttonClass("secondary", "md", s.exbBtn)}>
                          Open your panel
                        </Link>
                      ) : (
                        <GoogleButton label="Sign in with Google" className={s.exbBtn} />
                      )}
                    </section>
                  </div>
                </article>
              </div>
            </section>

            {/* ---------- §5 Sealed ---------- */}
            <section
              id="sealed"
              className={`${s.section} ${s.sealed}`}
              aria-labelledby="v4-sealed"
              data-r
            >
              <div className={s.sealedText}>
                <h2 id="v4-sealed" className={`${s.h2} grad-type-band`}>
                  <span className={s.secNum}>§5</span> Sealed. What you paste stays yours.
                </h2>
                <ul className={s.sealList}>
                  <li>
                    The review is built by code in your browser. Your client&rsquo;s message is not
                    saved, and is never put in the page address.
                  </li>
                  <li>Refreshing the page, or pressing &ldquo;Start over&rdquo;, clears it.</li>
                  <li>
                    There is no user database. Signing in keeps only your name and email, in a
                    signed cookie in your browser.
                  </li>
                  <li>No analytics and no tracking cookies.</li>
                </ul>
                <Link href="/privacy" className={s.sealLink}>
                  Read the full privacy page <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className={s.envelope} aria-hidden="true">
                <div className={s.envBack} />
                <svg className={s.envFlapBack} viewBox="0 0 300 120" preserveAspectRatio="none">
                  <path d="M0 0 H300 L150 116 Z" />
                </svg>
                <p className={s.envLetter}>{d.message}</p>
                <div className={s.envFront} />
                <svg className={s.envFlap} viewBox="0 0 300 120" preserveAspectRatio="none">
                  <path d="M0 0 H300 L150 116 Z" />
                </svg>
                <span className={s.seal}>
                  <span>Not</span>
                  <span>saved</span>
                </span>
              </div>
            </section>

            {/* ---------- §6 Next message ---------- */}
            <section
              id="next"
              className={`${s.section} ${s.close}`}
              aria-labelledby="v4-next"
              data-r
            >
              <h2 id="v4-next" className={`${s.closeHead} grad-type`}>
                <span className={s.secNum}>§6</span> Before you quote, read what they{" "}
                <mark className={s.hl} style={v({ "--i": 0 })}>
                  actually said.
                </mark>
              </h2>
              <p className={s.dek}>
                Paste your next client message. It takes a few seconds, and the first {FREE_REVIEWS}{" "}
                reviews need no account.
              </p>
              <div className={s.ctaRow}>
                <Link href={start.href} className={buttonClass("primary", "lg", s.btnP)}>
                  {start.label}
                </Link>
                {session ? null : <GoogleButton size="lg" label="Sign in with Google" />}
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className={s.wrap}>
        <div className={s.rule2} aria-hidden="true" />
        <div className={s.foot}>
          <Wordmark />
          <nav aria-label="Footer" className={s.footNav}>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/login">Log in</Link>
            <Link href="/app">Try it free</Link>
          </nav>
          <p className={s.credit}>Built by Team Parakh for CodeCrafters India 2026.</p>
        </div>
      </footer>
    </Armed>
  );
}
