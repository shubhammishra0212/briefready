/*
 * The later chapters of the thread: the four marks, the three promises,
 * free vs signed in, privacy and the closing composer. Server components;
 * arrivals are handled by <Arrive>, whose state drives the CSS.
 */
import { ArrowUp, Braces, EyeOff, Lock, Quote } from "lucide-react";
import Link from "next/link";
import type { DemoData } from "@/components/home/demoData";
import { BlackBar, Clipping, HandInk } from "@/components/marks/Marks";
import { GoogleButton } from "@/components/site/GoogleButton";
import { FREE_REVIEWS } from "@/lib/trial";
import { Arrive } from "./Arrive";
import { Bubble, Card, Chapter, SystemLine } from "./Thread";
import s from "./v3.module.css";

/** A few words either side of a quote in the example message. */
function around(message: string, quote: string, pad = 26) {
  const at = message.indexOf(quote);
  const a = Math.max(0, message.lastIndexOf(" ", Math.max(0, at - pad)) + 1);
  let b = message.indexOf(" ", at + quote.length + pad);
  if (b < 0) b = message.length;
  return {
    before: (a > 0 ? "…" : "") + message.slice(a, at),
    after: message.slice(at + quote.length, b) + (b < message.length ? "…" : ""),
  };
}

export function MarksChapter({ data }: { data: DemoData }) {
  const clip = "5 pages";
  const c = around(data.message, clip);
  const vague = "modern";
  const v = around(data.message, vague, 14);
  return (
    <Chapter
      id="marks"
      labelledBy="v3-marks"
      side={
        <>
          <h2 id="v3-marks" className={`${s.h2} grad-type`}>
            Four marks. <em>Nothing to decode.</em>
          </h2>
          <p className={s.lead}>
            Every line in a review wears one of these, and each one says what it means in words.
          </p>
          <p className={s.sideNote}>Example lines from the message written by us.</p>
        </>
      }
    >
      <div className={s.beat}>
        <Arrive who="br">
          <Bubble who="br" name wide>
            <h3 className={s.markName}>A clipping</h3>
            <p>The client said it. Code found these exact words in their message.</p>
            <Card className={s.markStage}>
              <p className={s.markSrc}>
                {c.before}
                <span className={s.markSrcClip}>{clip}</span>
                {c.after}
              </p>
              <span className={s.markLift}>
                <Clipping text={clip} />
              </span>
            </Card>
          </Bubble>
        </Arrive>
        <Arrive who="br" delay={80}>
          <Bubble who="br" wide>
            <h3 className={s.markName}>A black bar</h3>
            <p>Nobody said it yet. It stays black until the client answers.</p>
            <Card className={s.markStage}>
              <span className={s.markRow}>
                <span className={s.rowTitle}>Budget</span>
                <span className={s.markWipe}>
                  <BlackBar />
                </span>
              </span>
            </Card>
          </Bubble>
        </Arrive>
        <Arrive who="br" delay={80}>
          <Bubble who="br" wide>
            <h3 className={s.markName}>A blurred word</h3>
            <p>
              The client wrote something vague. It sharpens when you point at it or focus it, and it
              becomes a question.
            </p>
            <Card className={s.markStage}>
              <p className={s.markSrc}>
                {v.before}
                <span className={s.markBlur} tabIndex={0} title="Vague: ask the client">
                  {vague}
                </span>
                {v.after}
              </p>
            </Card>
          </Bubble>
        </Arrive>
        <Arrive who="you" delay={80}>
          <Bubble who="you" name wide>
            <h3 className={s.markNameYou}>Handwriting</h3>
            <p>
              You wrote it. It can never pass as the client&rsquo;s words, and it is copied as
              &ldquo;proposed, please confirm&rdquo;.
            </p>
            <span className={s.handDraw}>
              <HandInk text="₹20,000" tag="Your proposal" />
            </span>
          </Bubble>
        </Arrive>
      </div>
    </Chapter>
  );
}

const PROMISES = [
  {
    icon: Quote,
    title: "Never writes a fact the client didn’t say.",
    body: "Every Confirmed line is a clipping, checked against the message you pasted. If the exact words aren’t there, it isn’t shown as theirs.",
  },
  {
    icon: Braces,
    title: "Never lets AI decide what’s confirmed.",
    body: "Fixed rules in code set every label. Switch AI off and the review still works.",
  },
  {
    icon: EyeOff,
    title: "Never keeps your client’s message.",
    body: "It is read, reviewed and dropped. Signed in or not.",
  },
];

export function PromisesChapter() {
  return (
    <Chapter
      id="promises"
      labelledBy="v3-promises"
      side={
        <>
          <h2 id="v3-promises" className={`${s.h2} grad-type`}>
            Three promises, <em>kept in code.</em>
          </h2>
          <p className={s.lead}>
            Not settings you can forget to turn on. They are how BriefReady is built.
          </p>
        </>
      }
    >
      <ol className={s.beat}>
        {PROMISES.map((p, i) => (
          <li key={p.title}>
            <Arrive who="system" typing={false} delay={i * 60}>
              <div className={s.promise}>
                <span className={s.promiseIcon} aria-hidden="true">
                  <p.icon size={18} strokeWidth={2.2} />
                </span>
                <div>
                  <h3 className={s.promiseTitle}>{p.title}</h3>
                  <p className={s.promiseBody}>{p.body}</p>
                </div>
                <span className={s.promiseN} aria-hidden="true">
                  {i + 1}
                </span>
              </div>
            </Arrive>
          </li>
        ))}
      </ol>
    </Chapter>
  );
}

export function AccountChapter({ signedIn }: { signedIn: boolean }) {
  return (
    <Chapter
      id="free"
      labelledBy="v3-free"
      side={
        <>
          <h2 id="v3-free" className={`${s.h2} grad-type`}>
            {FREE_REVIEWS} free reviews. <em>Then sign in, still free.</em>
          </h2>
          <p className={s.lead}>
            No card, no plan to pick. An account only adds what a browser can&rsquo;t remember for
            you.
          </p>
        </>
      }
    >
      <div className={s.beat}>
        <Arrive who="you">
          <Bubble who="you" name>
            Do I need an account to try it?
          </Bubble>
        </Arrive>
        <Arrive who="br" delay={60}>
          <Bubble who="br" name wide>
            <p>
              No. Your first {FREE_REVIEWS} reviews need nothing. This browser keeps only a count,
              never any text.
            </p>
            <div className={s.meter} aria-hidden="true">
              {Array.from({ length: FREE_REVIEWS }, (_, i) => (
                <span key={i} className={s.meterCell} style={{ ["--i" as string]: i }}>
                  {i + 1}
                </span>
              ))}
              <span className={s.meterLabel}>free reviews, no account</span>
            </div>
          </Bubble>
        </Arrive>
        <Arrive who="you" delay={60}>
          <Bubble who="you">And after that?</Bubble>
        </Arrive>
        <Arrive who="br" delay={60}>
          <Bubble who="br" wide>
            <p>
              Sign in with Google. It&rsquo;s free: unlimited reviews and your own panel. Your
              account is your name and email in a signed cookie. There is no user database.
            </p>
            <Card className={s.compare}>
              <dl className={s.compareGrid}>
                <div>
                  <dt>Without an account</dt>
                  <dd>{FREE_REVIEWS} reviews in this browser</dd>
                </div>
                <div>
                  <dt>Signed in with Google</dt>
                  <dd>Unlimited reviews and a panel. Still free.</dd>
                </div>
              </dl>
            </Card>
            {!signedIn ? (
              <div className={s.bubbleCta}>
                <GoogleButton label="Continue with Google" />
              </div>
            ) : null}
          </Bubble>
        </Arrive>
      </div>
    </Chapter>
  );
}

export function PrivacyChapter({ data }: { data: DemoData }) {
  return (
    <Chapter
      id="privacy"
      labelledBy="v3-privacy"
      side={
        <>
          <h2 id="v3-privacy" className={`${s.h2} grad-type`}>
            Your client&rsquo;s message <em>stays yours.</em>
          </h2>
          <p className={s.lead}>
            Nothing you paste is saved, signed in or not. No message ever goes in a URL.
          </p>
          <Link href="/privacy" className={s.textLink}>
            Read the privacy page
          </Link>
        </>
      }
    >
      <div className={s.beat}>
        <Arrive who="client">
          <Bubble who="client" name className={s.gone}>
            <span className={s.goneOrig} aria-hidden="true">
              {data.message}
            </span>
            <span className={s.goneFinal}>
              <EyeOff size={16} strokeWidth={2.2} aria-hidden="true" />
              Not saved. The review ends, the message is gone.
            </span>
          </Bubble>
        </Arrive>
        <Arrive who="system" typing={false} delay={200}>
          <SystemLine>
            <Lock size={14} strokeWidth={2.4} aria-hidden="true" />
            Nothing pasted is stored, or put in a URL.
          </SystemLine>
        </Arrive>
        <Arrive who="br" delay={120}>
          <Bubble who="br" name>
            If you sign in, your account is just your name and email in a signed cookie. Your
            clients&rsquo; messages are never part of it.
          </Bubble>
        </Arrive>
      </div>
    </Chapter>
  );
}

export function ClosingChapter({ start, signedIn }: { start: string; signedIn: boolean }) {
  return (
    <Chapter
      id="start"
      labelledBy="v3-close"
      last
      side={
        <>
          <h2 id="v3-close" className={`${s.h2Close} grad-type`}>
            The next message is <em>already waiting.</em>
          </h2>
          <p className={s.lead}>Paste it before you quote a price or a date.</p>
        </>
      }
    >
      <div className={s.beat}>
        <Arrive who="br">
          <Bubble who="br" name>
            Send me the next one. I&rsquo;ll show you what they actually said.
          </Bubble>
        </Arrive>
        <Arrive who="system" typing={false} delay={200}>
          <div className={s.ctaWrap}>
            <Link href={start} className={s.ctaComposer}>
              <span className={s.ctaText}>
                {signedIn ? "Open your panel" : "Paste your client’s message"}
              </span>
              <span className={s.ctaSend} aria-hidden="true">
                <ArrowUp size={20} strokeWidth={2.4} />
              </span>
            </Link>
            {!signedIn ? (
              <div className={s.ctaRow}>
                <GoogleButton label="Sign in with Google" />
                <span className={s.ctaNote}>
                  {FREE_REVIEWS} free reviews first. No account needed.
                </span>
              </div>
            ) : null}
          </div>
        </Arrive>
      </div>
    </Chapter>
  );
}
