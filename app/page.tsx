import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Badge, BlackBar, Clipping, HandInk } from "@/components/marks/Marks";
import { GoogleButton } from "@/components/site/GoogleButton";
import { exampleReview, ProductFrame } from "@/components/site/ProductFrame";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { buttonClass } from "@/components/ui/Button";
import { replyInTheirWords } from "@/engine/render/reply";
import { FREE_REVIEWS } from "@/lib/trial";
import { getSession } from "@/lib/server/session";

const wrap = "mx-auto max-w-[1200px] px-5 sm:px-8";
const h2 = "display text-[32px] sm:text-[44px]";

export default async function Home() {
  const session = await getSession();
  const review = exampleReview();
  const vagueQ = review.questions.find((q) => q.decisionId === "style");
  const reply = replyInTheirWords(
    review.original,
    review.questions.filter((q) => q.anchor !== undefined).slice(0, 2),
  );

  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section
          className={`${wrap} grid items-center gap-12 pt-14 pb-20 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,580px)] lg:gap-16 lg:pt-24 lg:pb-28`}
        >
          <div className="max-w-[560px]">
            <h1 className="display text-[44px] sm:text-[64px]">
              Know what your client actually asked for.
            </h1>
            <p className="mt-6 text-[18px] leading-relaxed text-muted sm:text-[19px]">
              Paste a client&rsquo;s WhatsApp message or email. BriefReady shows what they said,
              word for word, what they left vague, and what to ask before you quote a price.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              {session ? (
                <Link href="/panel" className={buttonClass("primary", "lg")}>
                  Open your panel
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link href="/app" className={buttonClass("primary", "lg")}>
                    Try it free
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <GoogleButton size="lg" label="Sign in with Google" />
                </>
              )}
            </div>
            {!session ? (
              <p className="mt-4 text-[15px] text-muted">
                {FREE_REVIEWS} free reviews without an account. Nothing you paste is saved.
              </p>
            ) : null}
          </div>
          <ProductFrame />
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-6 border-t border-line">
          <div
            className={`${wrap} grid gap-12 py-20 sm:py-28 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-20`}
          >
            <div className="lg:sticky lg:top-10 lg:self-start">
              <h2 className={h2}>From a messy message to a brief you can trust.</h2>
              <p className="mt-5 text-[17px] leading-relaxed text-muted">
                Four steps, about a minute. Nothing to install and nothing to learn first.
              </p>
            </div>
            <ol className="divide-y divide-line border-y border-line">
              <Step n="01" title="Paste the message">
                <p>
                  Copy the client&rsquo;s message from WhatsApp, email or anywhere else. English,
                  Hinglish and emoji are fine. Add the date you got it, and &ldquo;kal&rdquo; or
                  &ldquo;next Friday&rdquo; become real dates.
                </p>
              </Step>
              <Step n="02" title="See what they actually said">
                <p>
                  Every fact in the brief is cut from their message: the exact words, outlined where
                  they appear. If the client never said it, a black bar says so.
                </p>
                <Example>
                  <Row label="Pages">
                    <Clipping text="5 pages" />
                    <Badge label="confirmed" />
                  </Row>
                  <Row label="Budget">
                    <BlackBar />
                    <Badge label="missing" />
                  </Row>
                </Example>
              </Step>
              <Step n="03" title="Ask about the gaps">
                <p>
                  Vague words like &ldquo;modern&rdquo; or &ldquo;jaldi&rdquo;, and anything they
                  hedged (&ldquo;maybe a blog&rdquo;), become plain questions, most important first.
                  Where something is missing you can write your own proposal. It stays in your
                  handwriting, so it can never pass as the client&rsquo;s words.
                </p>
                <Example>
                  {vagueQ ? (
                    <p className="font-serif text-[17px] leading-snug">{vagueQ.text}</p>
                  ) : null}
                  <Row label="Budget">
                    <HandInk text="₹20,000" tag="Your proposal · not from the client" />
                  </Row>
                </Example>
              </Step>
              <Step n="04" title="Copy the reply">
                <p>
                  Copy a reply that puts each question right after the word that raised it, in the
                  client&rsquo;s own message. Or copy a numbered list, or the checklist for your
                  notes. Every change can be undone.
                </p>
                <Example>
                  <p className="font-serif text-[16px] leading-relaxed whitespace-pre-wrap">
                    {splitReply(reply.text, reply.inserted).map((part, i) =>
                      part.inserted ? (
                        <span key={i} className="font-semibold text-cobalt">
                          {part.text}
                        </span>
                      ) : (
                        <span key={i}>{part.text}</span>
                      ),
                    )}
                  </p>
                </Example>
              </Step>
            </ol>
          </div>
        </section>

        {/* The marks */}
        <section className="border-t border-line bg-surface">
          <div className={`${wrap} py-20 sm:py-28`}>
            <div className="max-w-[640px]">
              <h2 className={h2}>Four marks. You already know how to read them.</h2>
              <p className="mt-5 text-[17px] leading-relaxed text-muted">
                Each one says in words what it means, so there is no legend to learn.
              </p>
            </div>
            <dl className="mt-12 grid gap-x-12 border-t border-line md:grid-cols-2">
              <Mark name="A clipping" mark={<Clipping text="5 pages" />}>
                The client said it. Code found these exact words in their message.
              </Mark>
              <Mark name="A black bar" mark={<BlackBar />}>
                Nobody said it yet. It stays black until the client answers.
              </Mark>
              <Mark
                name="A blurred word"
                mark={<span className="src-vague font-serif text-[18px]">modern</span>}
              >
                Vague. It sharpens when you point at it, and it turns into a question.
              </Mark>
              <Mark name="Handwriting" mark={<HandInk text="₹20,000" tag="Your proposal" />}>
                You wrote it. It is copied as &ldquo;proposed, please confirm&rdquo;.
              </Mark>
            </dl>
          </div>
        </section>

        {/* Rules */}
        <section className="border-t border-line">
          <div className={`${wrap} py-20 sm:py-28`}>
            <h2 className={`${h2} max-w-[640px]`}>Three things BriefReady will never do.</h2>
            <div className="mt-12 divide-y divide-line border-y border-line">
              <Rule title="Write a fact the client didn’t say.">
                Everything marked Confirmed is a quote, checked character by character against the
                message you pasted. If the words aren&rsquo;t there, it isn&rsquo;t shown as
                something the client said.
              </Rule>
              <Rule title="Let AI decide what’s confirmed.">
                Labels come from fixed rules in code. When AI is switched on it can only suggest
                quotes, and code checks every one. It works fully without AI.
              </Rule>
              <Rule title="Keep your client’s message.">
                The message is read in your browser and forgotten when you leave. There is no
                database of messages, and a message never goes into a link.
              </Rule>
            </div>
          </div>
        </section>

        {/* Access */}
        <section className="border-t border-line bg-surface">
          <div className={`${wrap} py-20 sm:py-28`}>
            <h2 className={`${h2} max-w-[640px]`}>Free to try. Free with an account.</h2>
            <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-12">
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
          <div
            className={`${wrap} grid gap-10 py-20 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20`}
          >
            <h2 className={`${h2} text-white`}>Your client&rsquo;s words stay with you.</h2>
            <div className="space-y-5 text-[17px] leading-relaxed text-white/80">
              <ul className="space-y-3">
                <li>Nothing you paste is saved, not on our server and not in your browser.</li>
                <li>Before any AI step, phone numbers, emails, links and UPI IDs are taken out.</li>
                <li>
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
        <section className={`${wrap} py-20 text-left sm:py-28`}>
          <h2 className={`${h2} max-w-[720px]`}>
            Paste your next client message before you reply to it.
          </h2>
          <div className="mt-8">
            <Link href={session ? "/panel" : "/app"} className={buttonClass("primary", "lg")}>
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

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-3 py-9 sm:grid-cols-[72px_minmax(0,1fr)] sm:gap-6">
      <span
        className="font-serif text-[20px] font-semibold text-muted tabular-nums"
        aria-hidden="true"
      >
        {n}
      </span>
      <div className="space-y-4 text-[17px] leading-relaxed text-muted">
        <h3 className="text-[22px] font-semibold text-ink">{title}</h3>
        {children}
      </div>
    </li>
  );
}

function Example({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-3 rounded-lg border border-line bg-surface px-4 py-3 text-ink">
      {children}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="w-16 text-[14px] font-semibold text-muted">{label}</span>
      {children}
    </div>
  );
}

function Mark({
  name,
  mark,
  children,
}: {
  name: string;
  mark: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-3 border-b border-line py-7 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6">
      <dt className="flex items-start">{mark}</dt>
      <dd className="text-[17px] leading-relaxed text-muted">
        <strong className="block font-semibold text-ink">{name}</strong>
        {children}
      </dd>
    </div>
  );
}

function Rule({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-3 py-9 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
      <h3 className="font-serif text-[24px] leading-snug font-medium sm:text-[28px]">{title}</h3>
      <p className="text-[17px] leading-relaxed text-muted">{children}</p>
    </div>
  );
}

function Plan({ title, text, action }: { title: string; text: string; action: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 border-t-2 border-ink pt-6">
      <h3 className="text-[22px] font-semibold">{title}</h3>
      <p className="max-w-[460px] flex-1 text-[17px] leading-relaxed text-muted">{text}</p>
      <div>{action}</div>
    </div>
  );
}
