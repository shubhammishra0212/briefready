/*
 * The server-rendered sections of variant 2. All their motion is CSS
 * scroll-driven (animation-timeline: view()), guarded by @supports and
 * prefers-reduced-motion in v2.module.css, so without it every element simply
 * sits in its final state.
 */
import { ArrowRight, Scissors } from "lucide-react";
import Link from "next/link";
import { GoogleButton } from "@/components/site/GoogleButton";
import { Wordmark } from "@/components/site/Wordmark";
import { FadeWordmark } from "@/components/v/FadeWordmark";
import { Status } from "./Status";
import { FocusHeading, FocusLetters } from "./FocusText";
import s from "./v2.module.css";

export function Header({ signedIn }: { signedIn: boolean }) {
  return (
    <header className={`${s.wrap} ${s.header}`}>
      <Wordmark />
      <nav aria-label="Main" className={s.nav}>
        <Link href="/how-it-works">How it works</Link>
        <Link href="/privacy">Privacy</Link>
        {signedIn ? <Link href="/panel">Your panel</Link> : <Link href="/login">Sign in</Link>}
      </nav>
    </header>
  );
}

export function SectionHead({
  n,
  id,
  title,
  children,
}: {
  n: string;
  id: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`${s.wrap} ${s.g} ${s.head}`}>
      <span
        className={`${s.bigNum} ${s.gt} col-span-full lg:col-start-1 lg:col-end-6`}
        aria-hidden="true"
      >
        {n}
      </span>
      <div className={`${s.headText} col-span-full lg:col-start-6 lg:col-end-13`}>
        <h2 id={id} className={s.h2}>
          <FocusHeading text={title} />
        </h2>
        {children ? <p className={s.lede}>{children}</p> : null}
      </div>
    </div>
  );
}

/* Phrases written by us, for illustration. The vague part of each is marked. */
const PHRASES: [string, string, string][] = [
  ["something ", "modern", ""],
  ["", "jaldi", " pls"],
  ["", "maybe", " a blog"],
  ["premium but ", "simple", ""],
  ["budget is ", "flexible", ""],
  ["like Apple, but ", "desi", ""],
  ["", "ASAP", ""],
  ["you know ", "the vibe", ""],
  ["", "a few", " pages"],
  ["make it ", "pop", ""],
];

function PhraseRun({ from, dup }: { from: number; dup?: boolean }) {
  const list = [...PHRASES.slice(from), ...PHRASES.slice(0, from)];
  return (
    <span className={`${s.mqRun} ${dup ? s.mqDup : ""}`}>
      {list.map(([a, v, b]) => (
        <span key={a + v + b} className={s.mqItem}>
          {a}
          <span className={s.mqVague}>{v}</span>
          {b}
          <span className={s.mqSep}>/</span>
        </span>
      ))}
    </span>
  );
}

export function Marquee() {
  return (
    <section className={s.marquee} aria-label="What clients write">
      <p className={`${s.wrap} ${s.mqLabel}`}>
        Clients write like this. Phrases written by us, for illustration.
      </p>
      <p className="sr-only">{PHRASES.map(([a, v, b]) => `${a}${v}${b}`).join("; ")}.</p>
      <div className={`${s.mqRow} ${s.mqLeft}`} aria-hidden="true">
        <div className={s.mqTrack}>
          <PhraseRun from={0} />
          <PhraseRun from={0} dup />
        </div>
      </div>
      <div className={`${s.mqRow} ${s.mqRight}`} aria-hidden="true">
        <div className={`${s.mqTrack} ${s.mqRev}`}>
          <PhraseRun from={5} />
          <PhraseRun from={5} dup />
        </div>
      </div>
    </section>
  );
}

export function Marks() {
  return (
    <ol className={s.wrap}>
      <li className={`${s.g} ${s.markRow}`}>
        <div className={`${s.markText} col-span-full lg:col-start-1 lg:col-end-6`}>
          <h3 className={s.h3}>
            <FocusHeading text="The clipping" />
          </h3>
          <p>The client said it. Code found the exact words in the message and checked them.</p>
          <Status label="confirmed" />
        </div>
        <div
          className={`${s.markSpec} col-span-full lg:col-start-6 lg:col-end-13`}
          aria-hidden="true"
        >
          <span className={s.cutLine}>
            <span className={s.specClip}>
              <Scissors className={s.specIcon} strokeWidth={2.25} />5 pages
            </span>
          </span>
        </div>
      </li>
      <li className={`${s.g} ${s.markRow}`}>
        <div className={`${s.markText} col-span-full lg:col-start-1 lg:col-end-6`}>
          <h3 className={s.h3}>
            <FocusHeading text="The black bar" />
          </h3>
          <p>Nobody said it. There is nothing to quote, so nothing is made up to fill the space.</p>
          <Status label="missing" />
        </div>
        <div
          className={`${s.markSpec} col-span-full lg:col-start-6 lg:col-end-13`}
          aria-hidden="true"
        >
          <span className={s.specKey}>Budget</span>
          <span className={s.specBar}>not stated by client</span>
        </div>
      </li>
      <li className={`${s.g} ${s.markRow}`}>
        <div className={`${s.markText} col-span-full lg:col-start-1 lg:col-end-6`}>
          <h3 className={s.h3}>
            <FocusHeading text="The blurred word" />
          </h3>
          <p>
            The client wrote something vague. It blurs, sharpens when you hover or focus it, and
            becomes a question.
          </p>
          <Status label="unclear" />
        </div>
        <div
          className={`${s.markSpec} col-span-full lg:col-start-6 lg:col-end-13`}
          aria-hidden="true"
        >
          <span className={s.specBlur}>modern</span>
        </div>
      </li>
      <li className={`${s.g} ${s.markRow}`}>
        <div className={`${s.markText} col-span-full lg:col-start-1 lg:col-end-6`}>
          <h3 className={s.h3}>
            <FocusHeading text="The handwriting" />
          </h3>
          <p>
            Your own proposal, in blue ink. It can never pass as the client&rsquo;s words, and it is
            copied as &ldquo;proposed, please confirm&rdquo;.
          </p>
        </div>
        <div
          className={`${s.markSpec} col-span-full lg:col-start-6 lg:col-end-13`}
          aria-hidden="true"
        >
          <span className={s.specHand}>₹20,000</span>
          <span className={s.specHandTag}>Your proposal · not from the client</span>
        </div>
      </li>
    </ol>
  );
}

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
    "Nothing you paste is saved, signed in or not. No message ever goes in a link.",
  ],
];

export function Promises() {
  return (
    <ol className={s.wrap}>
      {PROMISES.map(([big, small], i) => (
        <li key={big} className={`${s.g} ${s.promise}`}>
          <span
            className={`${s.pNum} col-span-full lg:col-start-1 lg:col-end-2`}
            aria-hidden="true"
          >
            {i + 1}
          </span>
          <p className={`${s.pBig} col-span-full lg:col-start-2 lg:col-end-13`}>
            <span className={`${s.wipe} grad-type`}>{big}</span>
            <span className={s.wipeBar} aria-hidden="true" />
          </p>
          <p className={`${s.pSmall} col-span-full lg:col-start-7 lg:col-end-12`}>{small}</p>
        </li>
      ))}
    </ol>
  );
}

export function Plans({ signedIn, freeReviews }: { signedIn: boolean; freeReviews: number }) {
  return (
    <div className={`${s.wrap} ${s.g} ${s.plans}`}>
      <div className={`${s.plan} col-span-full lg:col-start-1 lg:col-end-7`}>
        <h3 className={s.h3}>
          <FocusHeading text="Without an account" />
        </h3>
        <p className={s.planBig}>
          <span className={`${s.planFig} ${s.gt}`}>{freeReviews}</span>
          <span className={s.planUnit}>free reviews</span>
        </p>
        <ul className={s.planList}>
          <li>Open the app and paste. No sign-up, no email.</li>
          <li>All four marks, ranked questions and the reply.</li>
          <li>Nothing you paste is saved.</li>
        </ul>
        <Link href="/app" className={s.btn}>
          {signedIn ? "Open the app" : "Try it free"}
          <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
        </Link>
      </div>
      <div className={`${s.plan} ${s.planRight} col-span-full lg:col-start-7 lg:col-end-13`}>
        <h3 className={s.h3}>
          <FocusHeading text="Signed in with Google, free" />
        </h3>
        <p className={s.planBig}>
          <span className={`${s.planFig} ${s.gt}`}>Unlimited</span>
          <span className={s.planUnit}>reviews</span>
        </p>
        <ul className={s.planList}>
          <li>Your own panel and settings.</li>
          <li>
            Your account is your name and email in a signed cookie. There is no user database.
          </li>
          <li>Messages are still never saved.</li>
        </ul>
        {signedIn ? (
          <Link href="/panel" className={s.btnLine}>
            Open your panel
            <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        ) : (
          <GoogleButton
            size="lg"
            label="Sign in with Google"
            className={`${s.btnGoogle} rounded-none!`}
          />
        )}
      </div>
    </div>
  );
}

export function Privacy({ message }: { message: string }) {
  return (
    <div className={`${s.wrap} ${s.g} ${s.privacy}`}>
      <figure className={`${s.redactFig} col-span-full lg:col-start-1 lg:col-end-8`}>
        <figcaption className={s.cap}>Example, written by us</figcaption>
        <div className={s.redact}>
          <p className={s.redactMsg}>{message}</p>
          <span className={s.redactBar} aria-hidden="true">
            <span>Not saved.</span>
          </span>
        </div>
      </figure>
      <div className={`${s.privText} col-span-full lg:col-start-9 lg:col-end-13`}>
        <p className={s.privLead}>Nothing you paste is saved, signed in or not.</p>
        <p>
          BriefReady reviews the message and shows you the result. It doesn&rsquo;t keep a copy.
        </p>
        <p className={s.urlLine} aria-hidden="true">
          <span className={s.urlBad}>/app?message=Hi bhai, need a&hellip;</span>
          <span className={s.urlGood}>/app</span>
        </p>
        <p>No message ever goes in a link, so it can&rsquo;t end up in your browser history.</p>
        <Link href="/privacy" className={s.textLink}>
          Read the privacy page
          <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function Closing({ signedIn, freeReviews }: { signedIn: boolean; freeReviews: number }) {
  return (
    <section className={`${s.wrap} ${s.closing}`} aria-labelledby="v2-close">
      <h2 id="v2-close" className={s.closeH}>
        <span className="sr-only">New client message? Paste it first.</span>
        <span className={`${s.closeLn} ${s.closeA}`}>
          <FocusLetters text="New client" />
        </span>
        <span className={`${s.closeLn} ${s.closeB}`}>
          <FocusLetters text="message?" />
        </span>
        <span className={`${s.closeLn} ${s.closeC}`}>
          <FocusLetters text="Paste it" />{" "}
          <span className={s.serifWord}>
            <FocusLetters text="first." />
          </span>
        </span>
      </h2>
      <div className={`${s.g} ${s.closeFoot}`}>
        <div className={`${s.ctaRow} col-span-full lg:col-start-1 lg:col-end-8`}>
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
        <p className={`${s.small} col-span-full lg:col-start-8 lg:col-end-13`}>
          {signedIn
            ? "You\u2019re signed in: unlimited reviews, and nothing you paste is saved."
            : `${freeReviews} free reviews without an account. Then sign in with Google for unlimited reviews, still free.`}
        </p>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className={`${s.wrap} ${s.g} ${s.footer}`}>
      <div className="col-span-full lg:col-start-1 lg:col-end-5">
        <Wordmark />
      </div>
      <nav
        aria-label="Footer"
        className={`${s.footNav} col-span-full lg:col-start-5 lg:col-end-10`}
      >
        <Link href="/how-it-works">How it works</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/login">Sign in</Link>
        <Link href="/app">Open the app</Link>
      </nav>
      <p className={`${s.footNote} col-span-full lg:col-start-10 lg:col-end-13`}>
        Built by Team Parakh for CodeCrafters India 2026.
      </p>
      <FadeWordmark drift={false} className={`${s.signoff} col-span-full`} />
    </footer>
  );
}
