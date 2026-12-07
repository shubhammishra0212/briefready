/*
 * Scenes 3 (phones), 4 and 6–9 of the home page (design.md §4). Server
 * rendered. data-reveal / data-drift mark what SceneMotion moves; without it
 * every element simply sits in its final, readable state.
 */
import { ArrowRight, Check, ClipboardCopy, Scissors, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { GoogleButton } from "@/components/site/GoogleButton";
import { Wordmark } from "@/components/site/Wordmark";
import type { DemoData } from "@/components/home/demoData";
import { segments, splitReply } from "@/components/v2/text";
import { Mark } from "./Mark";
import { STEPS } from "./steps";
import { Photo } from "./Photo";
import { PHOTOS } from "./photos";
import { TornEdge } from "./TornEdge";
import s from "./scenes.module.css";

export function SceneHead({
  eyebrow,
  id,
  children,
  lede,
  center = false,
}: {
  eyebrow: string;
  id: string;
  children: React.ReactNode;
  lede?: React.ReactNode;
  center?: boolean;
}) {
  return (
    <div className={`${s.head} ${center ? s.center : ""}`} data-reveal-group data-stagger="100">
      <p className={s.eyebrow} data-reveal="">
        {eyebrow}
      </p>
      <h2 id={id} className={`display ${s.h2}`} data-reveal="lg">
        {children}
      </h2>
      {lede ? (
        <p className={s.lede} data-reveal="">
          {lede}
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Scene 3 on phones and tablets: the steps as stacked cards ---------- */

export function StepCards({ data }: { data: DemoData }) {
  const segs = segments(data.message, data.marks);
  const reply = splitReply(data.reply.text, data.reply.inserted);
  const confirmed = data.rows.filter((r) => r.label === "confirmed");
  const gaps = data.rows.filter((r) => r.label !== "confirmed");
  const shots: React.ReactNode[] = [
    <p key="paste" className={s.cardMsg}>
      {data.message}
    </p>,
    <ul key="see" className={s.cardRows}>
      {confirmed.map((r) => (
        <li key={r.title}>
          <span className={s.rowTitle}>{r.title}</span>
          <span className={s.quote}>{r.quote}</span>
        </li>
      ))}
    </ul>,
    <div key="spot">
      <p className={s.cardMsg}>
        {segs.map((g, i) => (
          <span key={i} className={g.vague ? s.blurWord : undefined}>
            {g.text}
          </span>
        ))}
      </p>
      <ul className={s.cardRows}>
        {gaps.map((r) => (
          <li key={r.title}>
            <span className={s.rowTitle}>{r.title}</span>
            {r.quote ? (
              <span className={s.quote}>{r.quote}</span>
            ) : (
              <span className={s.barMark}>not stated by client</span>
            )}
            <Mark label={r.label} />
          </li>
        ))}
      </ul>
    </div>,
    <ol key="ask" className={s.cardQs}>
      {data.questions.slice(0, 4).map((q, i) => (
        <li key={q}>
          <span className={s.qNum}>{i + 1}</span>
          {q}
        </li>
      ))}
    </ol>,
    <div key="copy">
      <p className={s.cardMsg}>
        {reply.map((r, i) =>
          r.inserted ? (
            <mark key={i} className={s.ins}>
              {r.text}
            </mark>
          ) : (
            <span key={i}>{r.text}</span>
          ),
        )}
      </p>
      <p className={s.copied}>
        <span className={s.copyPill} aria-hidden="true">
          <ClipboardCopy size={16} />
          Copy reply
        </span>
        <span>
          <Check size={16} strokeWidth={3} aria-hidden="true" /> Then paste it in the chat.
        </span>
      </p>
    </div>,
  ];
  return (
    <ol className={s.steps}>
      {STEPS.map((st, i) => {
        const Icon = st.icon;
        return (
          <li key={st.verb} className={s.stepCard} data-reveal="lg">
            <p className={s.stepTop}>
              <span className={s.stepIcon} aria-hidden="true">
                <Icon size={18} />
              </span>
              <span className={s.stepNum}>0{i + 1}</span> {st.verb}
            </p>
            <h3 className={`display ${s.stepTitle}`}>{st.title}</h3>
            <p className={s.stepLine}>{st.line}</p>
            <div className={s.shot}>{shots[i]}</div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Scene 4: the four marks, on paper ---------- */

export function MarkBento() {
  return (
    <section className={s.paper} aria-labelledby="marks-h">
      <TornEdge className={s.tornTop} seed={4} />
      <div className={s.wrap}>
        <SceneHead
          eyebrow="02 · How to read it"
          id="marks-h"
          lede="Each mark says what it means in words, so you never have to guess what a colour stands for. Specimens from the example, written by us."
        >
          Four marks. No legend <em>needed</em>.
        </SceneHead>
        <ul className={s.bento} data-reveal-group data-stagger="90">
          <li className={s.tile} data-reveal="lg" data-reveal-group data-delay="380">
            <div className={s.spec} aria-hidden="true">
              <span className={s.specClip} data-reveal="snap">
                <Scissors size={26} strokeWidth={2} />5 pages
              </span>
            </div>
            <h3 className={s.h3}>The clipping</h3>
            <p>The client said it. Code found the exact words in the message and checked them.</p>
            <Mark label="confirmed" />
          </li>
          <li className={s.tile} data-reveal="lg" data-reveal-group data-delay="380">
            <div className={s.spec} aria-hidden="true">
              <span className={s.specKey}>Budget</span>
              <span className={s.specBar} data-reveal="wipe">
                not stated by client
              </span>
            </div>
            <h3 className={s.h3}>The black bar</h3>
            <p>
              Nobody said it. There is nothing to quote, so nothing is made up to fill the space.
            </p>
            <Mark label="missing" />
          </li>
          <li className={s.tile} data-reveal="lg" data-reveal-group data-delay="380">
            <div className={s.spec} aria-hidden="true">
              <span className={s.specBlur} data-reveal="unfog">
                modern
              </span>
            </div>
            <h3 className={s.h3}>The blurred word</h3>
            <p>
              The client wrote something vague. It blurs, sharpens when you hover or focus it, and
              becomes a question.
            </p>
            <Mark label="unclear" />
          </li>
          <li className={s.tile} data-reveal="lg" data-reveal-group data-delay="380">
            <div className={s.spec} aria-hidden="true">
              <span className={s.specHand} data-reveal="write">
                ₹20,000
              </span>
              <span className={s.specHandTag}>Your proposal · not from the client</span>
            </div>
            <h3 className={s.h3}>The handwriting</h3>
            <p>
              Your own proposal, in blue ink. It can never pass as the client&rsquo;s words, and it
              is copied as &ldquo;proposed, please confirm&rdquo;.
            </p>
            <span className={s.mark} data-label="proposal">
              Your proposal
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}

/* ---------- Scene 6: three promises, along a trail ---------- */

const PROMISES: [string, string][] = [
  [
    "Never writes a fact the client didn’t say.",
    "Every Confirmed line is a quote, checked against the message character by character. If the exact words aren’t there, it isn’t shown as theirs.",
  ],
  [
    "Never lets AI decide what’s confirmed.",
    "Fixed rules in code set every label. BriefReady works with AI switched off.",
  ],
  [
    "Never keeps your client’s message.",
    "We never keep what you paste, signed in or not. No message ever goes in a link.",
  ],
];

export function PromiseTrail() {
  return (
    <section className={s.trail} aria-labelledby="promises-h">
      <div className={`${s.wrap} ${s.trailGrid}`}>
        <div className={s.cairnPhoto} aria-hidden="true" data-reveal="frame" data-drift="-8 8 1.2">
          <Photo src={PHOTOS.cairn} sizes="(min-width: 1024px) 420px, 100vw" position="28% 55%" />
        </div>
        <div>
          <SceneHead eyebrow="04 · Why you can trust it" id="promises-h">
            Three <em>promises</em>.
          </SceneHead>
          <ol className={s.promises}>
            {PROMISES.map(([big, small], i) => (
              <li key={big} className={s.promise} data-reveal="">
                <span className={s.promiseNum} aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <p className={`display ${s.promiseBig}`}>{big}</p>
                  <p className={s.promiseSmall}>{small}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- Scene 7: the message evaporates ---------- */

/* A fixed scattered order, so each character leaves at its own moment. */
const R = [
  0.42, 0.05, 0.71, 0.28, 0.93, 0.15, 0.6, 0.36, 0.84, 0.21, 0.55, 0.02, 0.77, 0.47, 0.9, 0.11,
  0.66, 0.31,
];

export function PrivacyEvaporate({ message }: { message: string }) {
  // Words stay whole (each character drifts on its own, but a word never breaks).
  const words: { text: string; at: number }[] = [];
  for (const text of message.split(" ")) {
    const prev = words[words.length - 1];
    words.push({ text, at: prev ? prev.at + prev.text.length + 1 : 0 });
  }
  return (
    <section id="privacy" className={s.privacy} aria-labelledby="privacy-h">
      <div className={`${s.wrap} ${s.privGrid}`}>
        <div className={s.privText} data-reveal-group data-stagger="80">
          <SceneHead eyebrow="05 · Privacy" id="privacy-h">
            Your client&rsquo;s message stays <em>yours</em>.
          </SceneHead>
          <p className={s.privLead} data-reveal="">
            We never keep what you paste, signed in or not.
          </p>
          <p className={s.body} data-reveal="">
            BriefReady reviews the message and shows you the result. It doesn&rsquo;t keep a copy.
            Signed in, you can choose to save a client&rsquo;s chat in your own Google Drive.
          </p>
          <p className={s.urlLine} aria-hidden="true" data-reveal="">
            <span className={s.urlBad}>/app?message=Hi bhai, need a&hellip;</span>
            <span className={s.urlGood}>/app</span>
          </p>
          <p className={s.body} data-reveal="">
            No message ever goes in a link, so it can&rsquo;t end up in your browser history.
          </p>
          <Link href="/privacy" className={s.textLink} data-reveal="">
            Read the privacy page
            <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        </div>
        <figure className={s.evap} data-reveal="lg">
          <figcaption className={s.cap}>Example written by us</figcaption>
          <p className="sr-only">{message} This message is not saved.</p>
          <p className={s.evapMsg} aria-hidden="true">
            {words.map((w, wi) => (
              <span key={wi}>
                {wi > 0 ? " " : null}
                <span className={s.word}>
                  {[...w.text].map((c, i) => (
                    <span
                      key={i}
                      className={s.ch}
                      style={{ "--r": R[((w.at + i) * 7) % R.length] } as React.CSSProperties}
                    >
                      {c}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </p>
          <p className={s.notSaved} aria-hidden="true">
            <ShieldCheck size={22} strokeWidth={2.25} />
            Not saved.
          </p>
        </figure>
      </div>
    </section>
  );
}

/* ---------- Scene 8: pricing, on a warm afternoon ---------- */

export function Pricing({ signedIn, freeReviews }: { signedIn: boolean; freeReviews: number }) {
  return (
    <section id="pricing" className={s.pricing} aria-labelledby="pricing-h">
      <div className={s.pricingPhoto} aria-hidden="true" data-drift="-10 6 1.2">
        <Photo src={PHOTOS.teaHill} position="50% 60%" />
      </div>
      <div className={s.wrap}>
        <SceneHead
          eyebrow="06 · Pricing"
          id="pricing-h"
          center
          lede="Start without an account. Sign in with Google when you want more; that’s free too."
        >
          Free to try. Free to <em>keep</em> using.
        </SceneHead>
        <div className={s.plans} data-reveal-group data-stagger="140">
          <div className={s.plan} data-reveal="lg">
            <h3 className={s.h3}>Without an account</h3>
            <p className={s.planBig}>
              <span className={`display ${s.planFig}`}>{freeReviews}</span>
              <span className={s.planUnit}>free reviews</span>
            </p>
            <ul className={s.planList}>
              <li>Open the app and paste. No sign-up, no email.</li>
              <li>All four marks, ranked questions and the reply.</li>
              <li>Nothing you paste is saved.</li>
            </ul>
            <Link href="/app" className={s.btnGlass}>
              {signedIn ? "Open the app" : "Try it free"}
              <ArrowRight size={19} strokeWidth={2.5} aria-hidden="true" />
            </Link>
          </div>
          <div className={`${s.plan} ${s.planPick}`} data-reveal="lg">
            <p className={s.pick}>Recommended</p>
            <h3 className={s.h3}>Signed in with Google, free</h3>
            <p className={s.planBig}>
              <span className={`display ${s.planFig}`}>Unlimited</span>
              <span className={s.planUnit}>reviews</span>
            </p>
            <ul className={s.planList}>
              <li>Your own panel and settings.</li>
              <li>Save each client&rsquo;s chat in your own Google Drive. We never keep it.</li>
            </ul>
            {signedIn ? (
              <Link href="/panel" className={s.btn}>
                Open your panel
                <ArrowRight size={19} strokeWidth={2.5} aria-hidden="true" />
              </Link>
            ) : (
              <GoogleButton
                size="lg"
                label="Sign in with Google"
                variant="primary"
                className={s.btnG}
              />
            )}
          </div>
        </div>
        <p className={s.planNote} data-reveal="">
          How the account works: your name and email in a signed cookie. No user database.
        </p>
      </div>
    </section>
  );
}

/* ---------- Scene 9: paste it first, then golden hour ---------- */

export function Closing({ signedIn, freeReviews }: { signedIn: boolean; freeReviews: number }) {
  return (
    <section className={s.closing} aria-labelledby="close-h">
      <TornEdge className={s.tornTop} seed={6} />
      <div className={`${s.wrap} ${s.closeGrid}`}>
        <div className={s.closeInner} data-reveal-group data-stagger="100">
          <h2 id="close-h" className={`display ${s.closeH}`} data-reveal="lg">
            New client message? Paste it <em>first</em>.
          </h2>
          <div className={s.closeCtas} data-reveal="">
            <Link href={signedIn ? "/panel" : "/app"} className={s.btn}>
              {signedIn ? "Open your panel" : "Try it free"}
              <ArrowRight size={19} strokeWidth={2.5} aria-hidden="true" />
            </Link>
            {!signedIn ? (
              <GoogleButton size="lg" label="Sign in with Google" className={s.btnG2} />
            ) : null}
          </div>
          <p className={s.closeNote} data-reveal="">
            {signedIn
              ? "You’re signed in: unlimited reviews, and you can save each client’s chat to your own Google Drive."
              : `${freeReviews} free reviews without an account. Then sign in with Google for unlimited reviews, still free.`}
          </p>
        </div>
        <div className={s.deskPhoto} aria-hidden="true" data-reveal="frame" data-drift="-6 6 1.15">
          <Photo src={PHOTOS.desk} sizes="(min-width: 900px) 460px, 100vw" position="58% 40%" />
        </div>
      </div>
      <TornEdge className={s.tornBottom} seed={9} />
    </section>
  );
}

export function GoldenFooter() {
  return (
    <footer className={s.golden}>
      <div className={s.goldenArt} aria-hidden="true" data-drift="-14 0 1.2" data-drift-to="end">
        <Photo src={PHOTOS.golden} position="50% 45%" />
      </div>
      <div className={s.footInner}>
        <div className={s.footBar} data-reveal="">
          <Wordmark />
          <nav aria-label="Footer" className={s.footNav}>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/login">Sign in</Link>
            <Link href="/app">Open the app</Link>
          </nav>
          <p className={s.footNote}>Built by Team Parakh for CodeCrafters India 2026.</p>
        </div>
        {/* The name, as big as the field: decoration, so screen readers skip it. */}
        <p className={`display ${s.footWord}`} aria-hidden="true" data-footword="">
          BriefReady
        </p>
      </div>
    </footer>
  );
}
