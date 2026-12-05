import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { Badge, BlackBar, Clipping, HandInk } from "@/components/marks/Marks";
import { demoData } from "@/components/home/demoData";
import { HeroDemo } from "@/components/home/HeroDemo";
import { MessageText } from "@/components/home/MessageText";
import { StoryScroll } from "@/components/home/StoryScroll";
import { Ticker, TICKER_TEXT } from "@/components/home/Ticker";
import { GoogleButton } from "@/components/site/GoogleButton";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { buttonClass } from "@/components/ui/Button";
import { getSession } from "@/lib/server/session";
import { FREE_REVIEWS } from "@/lib/trial";

const wrap = "mx-auto max-w-[1200px] px-5 sm:px-8";
const h2 = "display text-[38px] sm:text-[56px]";

export default async function Home() {
  const session = await getSession();
  const data = demoData();
  const start = session ? "/panel" : "/app";

  const sheet =
    "rounded-2xl border border-line-strong bg-surface p-5 shadow-[0_30px_60px_-36px_rgba(23,22,15,0.3)] sm:p-6";
  const frames = [
    // 01 Paste
    <div key="paste" className={sheet} aria-hidden="true">
      <p className="text-[14px] font-semibold text-muted">Your client&rsquo;s message</p>
      <div className="mt-3 rounded-xl border border-ink bg-surface px-4 py-3 font-serif text-[18px] leading-[1.75]">
        {data.message}
        <span className="demo-caret" />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[14px] text-muted">Got it on 1 December 2026</span>
        <span className={buttonClass("primary", "md", "pointer-events-none")}>Review message</span>
      </div>
    </div>,
    // 02 What they said
    <div key="said" className={sheet} aria-hidden="true">
      <p className="font-serif text-[18px] leading-[1.75]">
        <MessageText text={data.message} marks={data.marks} on={(m) => m.kind === "clip"} />
      </p>
      <div className="mt-4 border-t border-line">
        {data.rows
          .filter((r) => r.label === "confirmed")
          .slice(0, 3)
          .map((r) => (
            <div
              key={r.title}
              className="flex items-center justify-between gap-3 border-b border-line py-2.5 last:border-b-0"
            >
              <span className="w-20 shrink-0 text-[14px] font-semibold text-muted">{r.title}</span>
              <span className="min-w-0 flex-1">
                <Clipping text={r.quote!} />
              </span>
              <Badge label="confirmed" />
            </div>
          ))}
      </div>
    </div>,
    // 03 Gaps
    <div key="gaps" className={sheet} aria-hidden="true">
      <p className="font-serif text-[18px] leading-[1.75]">
        <MessageText text={data.message} marks={data.marks} on={(m) => m.kind === "vague"} />
      </p>
      <ol className="mt-4 space-y-2 border-t border-line pt-4">
        {data.questions.slice(0, 3).map((q, i) => (
          <li key={q} className="grid grid-cols-[24px_1fr] font-serif text-[17px] leading-snug">
            <span className="text-muted italic">{i + 1}.</span>
            {q}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4">
        <span className="text-[14px] font-semibold text-muted">Budget</span>
        <HandInk text="₹20,000" tag="Your proposal · not from the client" />
      </div>
    </div>,
    // 04 Reply
    <div key="reply" className={sheet} aria-hidden="true">
      <p className="text-[14px] font-semibold text-muted">Reply, in their own words</p>
      <p className="mt-3 font-serif text-[18px] leading-[1.75] whitespace-pre-wrap">
        {splitReply(data.reply.text, data.reply.inserted).map((p, i) =>
          p.inserted ? (
            <span key={i} className="font-semibold text-cobalt">
              {p.text}
            </span>
          ) : (
            <span key={i}>{p.text}</span>
          ),
        )}
      </p>
      <div className="mt-5 flex justify-end">
        <span className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-[15px] font-semibold text-white">
          <Check size={16} strokeWidth={2.75} />
          Copied.
        </span>
      </div>
    </div>,
  ];

  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section
          className={`${wrap} grid items-center gap-14 pt-12 pb-20 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,580px)] xl:gap-16 lg:pt-20 lg:pb-28`}
        >
          <div>
            <h1 className="display enter text-[50px] sm:text-[76px] lg:text-[62px] xl:text-[84px]">
              Know what your client <em>actually</em> asked for.
            </h1>
            <p
              className="enter mt-7 max-w-[520px] text-[18px] leading-relaxed text-muted sm:text-[20px]"
              style={{ ["--i" as string]: 1 }}
            >
              Paste a client&rsquo;s WhatsApp message or email. See what they said, word for word,
              what they left vague, and what to ask before you quote a price.
            </p>
            <div
              className="enter mt-9 flex flex-col gap-3 sm:flex-row"
              style={{ ["--i" as string]: 2 }}
            >
              <Link href={start} className={buttonClass("primary", "lg")}>
                {session ? "Open your panel" : "Try it free"}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              {!session ? <GoogleButton size="lg" label="Sign in with Google" /> : null}
            </div>
            {!session ? (
              <p className="enter mt-4 text-[15px] text-muted" style={{ ["--i" as string]: 3 }}>
                {FREE_REVIEWS} free reviews, no account needed. Nothing you paste is saved.
              </p>
            ) : null}
          </div>
          <HeroDemo data={data} />
        </section>

        {/* Facts strip */}
        <section aria-label="In short" className="border-y border-line">
          <ul className={`${wrap} grid grid-cols-2 lg:grid-cols-4`}>
            {[
              ["Every fact is a quote", "checked against the message"],
              ["English and Hinglish", "emoji and all"],
              ["Nothing you paste is saved", "signed in or not"],
              ["Works without AI", "rules in code decide"],
            ].map(([a, b], i) => (
              <li
                key={a}
                className={`py-6 text-[15px] lg:py-8 ${i % 2 ? "border-l border-line pl-4 sm:pl-6" : "pr-4"} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-6" : ""}`}
              >
                <span className="block font-semibold">{a}</span>
                <span className="text-muted">{b}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* What clients write */}
        <section className="overflow-hidden bg-ink py-20 text-white sm:py-28">
          <div className={wrap}>
            <h2 className={`${h2} reveal max-w-[760px] text-white`}>
              Clients write like this. <em className="text-white/60">Every time.</em>
            </h2>
          </div>
          <div className="mt-12 sm:mt-16">
            <Ticker />
            <p className="sr-only">Examples of vague phrases: {TICKER_TEXT}.</p>
          </div>
          <div className={`${wrap} mt-12 sm:mt-16`}>
            <p className="reveal max-w-[620px] text-[18px] leading-relaxed text-white/75 sm:text-[20px]">
              Each one is a revision waiting to happen. BriefReady finds them in the message and
              turns every one into a clear question, before you agree to a price or a date.
            </p>
            <p className="mt-3 text-[14px] text-white/55">
              Phrases written by us, for illustration.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20">
          <div className={`${wrap} pt-20 pb-10 sm:pt-28 lg:pb-0`}>
            <h2 className={`${h2} reveal max-w-[760px]`}>
              From a messy message to a brief you can <em>trust</em>.
            </h2>
            <p className="reveal mt-5 max-w-[560px] text-[18px] leading-relaxed text-muted">
              Four steps, about a minute. Nothing to install, nothing to learn first.
            </p>
          </div>
          <div className={`${wrap} pb-20 sm:pb-28`}>
            <StoryScroll
              frames={frames}
              steps={[
                {
                  n: "01",
                  title: "Paste the message",
                  body: (
                    <p>
                      Copy it from WhatsApp, email or anywhere else. English, Hinglish and emoji are
                      fine. Add the date you got it, and &ldquo;kal&rdquo; or &ldquo;next
                      Friday&rdquo; become real dates.
                    </p>
                  ),
                },
                {
                  n: "02",
                  title: "See what they actually said",
                  body: (
                    <p>
                      Every fact in the brief is cut from their message: the exact words, outlined
                      where they appear. If the client never said it, a black bar says so.
                    </p>
                  ),
                },
                {
                  n: "03",
                  title: "Ask about the gaps",
                  body: (
                    <p>
                      Vague words and anything they hedged become plain questions, most important
                      first. Fill in your own proposal where something is missing; it stays in your
                      handwriting, so it can never pass as theirs.
                    </p>
                  ),
                },
                {
                  n: "04",
                  title: "Copy the reply",
                  body: (
                    <p>
                      Each question goes right after the word that raised it, inside the
                      client&rsquo;s own message. Or copy a numbered list, or the checklist for your
                      notes. Every change can be undone.
                    </p>
                  ),
                },
              ]}
            />
          </div>
        </section>

        {/* The marks */}
        <section className="border-t border-line bg-surface">
          <div className={`${wrap} py-20 sm:py-28`}>
            <h2 className={`${h2} reveal max-w-[760px]`}>
              Four marks. You already know how to <em>read</em> them.
            </h2>
            <dl className="mt-14 grid border-t border-line sm:grid-cols-2">
              <Mark
                name="A clipping"
                specimen={
                  <span className="mark-cut inline-block">
                    <Clipping text="5 pages" />
                  </span>
                }
                left
              >
                The client said it. Code found these exact words in their message.
              </Mark>
              <Mark
                name="A black bar"
                specimen={
                  <span className="mark-wipe inline-block">
                    <BlackBar />
                  </span>
                }
              >
                Nobody said it yet. It stays black until the client answers.
              </Mark>
              <Mark
                name="A blurred word"
                specimen={
                  <span className="src-vague mark-blur font-serif text-[30px]">modern</span>
                }
                left
              >
                Vague. It sharpens when you point at it, and it becomes a question.
              </Mark>
              <Mark
                name="Handwriting"
                specimen={
                  <span className="mark-write inline-block">
                    <HandInk text="₹20,000" tag="Your proposal" />
                  </span>
                }
              >
                You wrote it. It is copied as &ldquo;proposed, please confirm&rdquo;.
              </Mark>
            </dl>
          </div>
        </section>

        {/* Rules */}
        <section className="border-t border-line">
          <div className={`${wrap} py-20 sm:py-28`}>
            <h2 className={`${h2} reveal max-w-[760px]`}>
              Three <em>promises</em>.
            </h2>
            <ol className="mt-14 border-t border-line">
              <Rule n="i." title="Never writes a fact the client didn’t say.">
                Everything marked Confirmed is a quote, checked character by character against the
                message you pasted. If the words aren&rsquo;t there, it isn&rsquo;t shown as
                something the client said.
              </Rule>
              <Rule n="ii." title="Never lets AI decide what’s confirmed.">
                Labels come from fixed rules in code. When AI is switched on it can only suggest
                quotes, and code checks every one. It works fully without AI.
              </Rule>
              <Rule n="iii." title="Never keeps your client’s message.">
                The message is read in your browser and forgotten when you leave. There is no
                database of messages, and a message never goes into a link.
              </Rule>
            </ol>
          </div>
        </section>

        {/* Access */}
        <section className="border-t border-line bg-surface">
          <div className={`${wrap} py-20 sm:py-28`}>
            <h2 className={`${h2} reveal max-w-[760px]`}>
              Free to try. <em>Free</em> with an account.
            </h2>
            <div className="mt-14 grid gap-12 md:grid-cols-2">
              <Plan
                title="Without an account"
                text={`${FREE_REVIEWS} reviews on this browser, with everything included: the brief, the questions, the checklist and the reply.`}
                action={
                  <Link href="/app" className={buttonClass("primary", "md")}>
                    Try it free
                  </Link>
                }
              />
              <Plan
                title="With Google sign-in"
                text="Unlimited reviews and your own panel with your settings. Signing in the first time creates your account. We receive your name and email address, nothing else."
                action={
                  session ? (
                    <Link href="/panel" className={buttonClass("secondary", "md")}>
                      Open your panel
                    </Link>
                  ) : (
                    <GoogleButton label="Sign in with Google" />
                  )
                }
              />
            </div>
          </div>
        </section>

        {/* Privacy band */}
        <section className="bg-ink text-white">
          <div className={`${wrap} grid gap-10 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20`}>
            <h2 className={`${h2} reveal text-white`}>
              Your client&rsquo;s words <em className="text-white/60">stay with you.</em>
            </h2>
            <div className="space-y-6 text-[17px] leading-relaxed text-white/80 sm:text-[18px]">
              <ul className="divide-y divide-white/15 border-y border-white/15">
                <li className="py-4">
                  Nothing you paste is saved, not on our server and not in your browser.
                </li>
                <li className="py-4">
                  Before any AI step, phone numbers, emails, links and UPI IDs are taken out.
                </li>
                <li className="py-4">
                  Your account is a signed cookie holding your name and email. There is no user
                  database.
                </li>
              </ul>
              <Link
                href="/privacy"
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-white underline-offset-4 hover:underline"
              >
                Read exactly what happens to your data
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className={`${wrap} py-24 sm:py-36`}>
          <h2 className="display reveal max-w-[980px] text-[44px] sm:text-[80px]">
            Paste your next client message <em>before</em> you reply to it.
          </h2>
          <div className="mt-10">
            <Link href={start} className={buttonClass("primary", "lg")}>
              {session ? "Open your panel" : "Try it free"}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function splitReply(text: string, inserted: { start: number; end: number }[]) {
  const parts: { text: string; inserted: boolean }[] = [];
  let at = 0;
  for (const r of [...inserted].sort((a, b) => a.start - b.start)) {
    if (r.start > at) parts.push({ text: text.slice(at, r.start), inserted: false });
    parts.push({ text: text.slice(r.start, r.end), inserted: true });
    at = r.end;
  }
  if (at < text.length) parts.push({ text: text.slice(at), inserted: false });
  return parts;
}

function Mark({
  name,
  specimen,
  left = false,
  children,
}: {
  name: string;
  specimen: React.ReactNode;
  left?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex flex-col gap-8 border-b border-line py-10 ${left ? "sm:border-r sm:pr-8" : "sm:pl-8"}`}
    >
      <dt className="flex min-h-16 items-center [&_.clip]:text-[22px] [&_.hand]:text-[24px]">
        {specimen}
      </dt>
      <dd className="max-w-[420px] text-[17px] leading-relaxed text-muted">
        <strong className="mb-1 block font-serif text-[26px] font-medium text-ink">{name}</strong>
        {children}
      </dd>
    </div>
  );
}

function Rule({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <li className="reveal grid gap-3 border-b border-line py-10 md:grid-cols-[80px_minmax(0,5fr)_minmax(0,6fr)] md:gap-10">
      <span className="font-serif text-[28px] text-muted italic">{n}</span>
      <h3 className="font-serif text-[28px] leading-snug font-medium sm:text-[34px]">{title}</h3>
      <p className="text-[17px] leading-relaxed text-muted md:pt-2">{children}</p>
    </li>
  );
}

function Plan({ title, text, action }: { title: string; text: string; action: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 border-t-2 border-ink pt-7">
      <h3 className="font-serif text-[30px] font-medium">{title}</h3>
      <p className="max-w-[460px] flex-1 text-[17px] leading-relaxed text-muted">{text}</p>
      <div>{action}</div>
    </div>
  );
}
