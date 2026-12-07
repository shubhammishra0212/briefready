import type { Metadata } from "next";
import Link from "next/link";
import { Badge, BlackBar, Clipping, HandInk } from "@/components/marks/Marks";
import { PageHead, Section } from "@/components/site/Article";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { buttonClass } from "@/components/ui/Button";
import { FREE_REVIEWS } from "@/lib/trial";

export const metadata: Metadata = { title: "How it works · BriefReady" };

export default function HowItWorks() {
  return (
    <>
      <SiteHeader />
      <main className="pb-8">
        <PageHead
          title="How it works"
          lead="BriefReady never writes a fact the client didn’t say. Here is exactly what happens between pasting a message and copying your reply."
        />

        <Section title="The four marks">
          <dl className="divide-y divide-line border-y border-line">
            <MarkRow mark={<Clipping text="5 pages" />} name="A clipping">
              The client said it. Code found these exact words in their message. In the message, a
              faint dashed outline shows where it was cut from.
            </MarkRow>
            <MarkRow mark={<BlackBar />} name="A black bar">
              Nobody said it yet. It stays black until the client answers.
            </MarkRow>
            <MarkRow
              mark={
                <span
                  className="src-vague font-serif text-[18px]"
                  tabIndex={0}
                  title="Vague: ask the client"
                >
                  modern
                </span>
              }
              name="A blurred word"
            >
              The client wrote something vague. It sharpens when you hover or focus it, and it
              becomes a question.
            </MarkRow>
            <MarkRow mark={<HandInk text="₹20,000" tag="Your proposal" />} name="Handwriting">
              You wrote it. It can never pass as the client&rsquo;s words, and it is copied as
              &ldquo;proposed, please confirm&rdquo;.
            </MarkRow>
          </dl>
        </Section>

        <Section title="What happens when you press “Review message”" id="rules">
          <ol className="list-decimal space-y-3 pl-6 marker:font-semibold marker:text-muted">
            <li>
              The message is tidied for matching (letter case, spacing, special characters) without
              losing track of where each word was.
            </li>
            <li>
              Fixed rules look for what to make, how many, dates, money, features, who supplies
              content and who approves, plus vague words in English and Hinglish. Anything the
              client hedged (&ldquo;maybe a blog&rdquo;) is marked Unclear, not Confirmed.
            </li>
            <li>
              Every quote is checked against your original message. If the exact words aren&rsquo;t
              there, it isn&rsquo;t shown as something the client said.
            </li>
            <li>
              Code, not AI, decides each label:
              <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                <Badge label="confirmed" /> <Badge label="unclear" /> <Badge label="missing" />
              </span>
            </li>
            <li>
              Up to five questions are ranked by how much each gap blocks the work, and can be
              threaded into the client&rsquo;s own message.
            </li>
            <li>
              When you copy, every line still shown as the client&rsquo;s is checked once more.
            </li>
          </ol>
        </Section>

        <Section title="Accounts and free reviews">
          <p>
            You can review {FREE_REVIEWS} messages on a browser without an account. After that, sign
            in with Google to keep going; it&rsquo;s free. The first sign-in creates your account.
          </p>
          <p>
            Signing in gives you your own panel and settings. It doesn&rsquo;t mean we keep your
            messages: we never do, signed in or not. You can choose to save a client&rsquo;s chat in
            your own Google Drive, and add their replies to it.
          </p>
        </Section>

        <Section title="Limits">
          <ul className="list-disc space-y-2 pl-6 marker:text-muted">
            <li>English and Roman-script Hinglish (some Devanagari words) only.</li>
            <li>
              It can raise some false alarms, and it can miss things the rules don&rsquo;t know yet.
            </li>
            <li>It can&rsquo;t see your earlier chats with the client.</li>
            <li>
              A verified quote proves the words are in the message, not that they were read the way
              the client meant.
            </li>
            <li>It isn&rsquo;t legal advice.</li>
          </ul>
          <div className="pt-4">
            <Link href="/app" className={buttonClass("primary", "md")}>
              Try it on a message
            </Link>
          </div>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}

function MarkRow({
  mark,
  name,
  children,
}: {
  mark: React.ReactNode;
  name: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-3 py-6 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-6">
      <dt className="flex items-start">{mark}</dt>
      <dd>
        <strong className="block font-semibold">{name}</strong>
        <span className="text-muted">{children}</span>
      </dd>
    </div>
  );
}
