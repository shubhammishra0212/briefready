import type { Metadata } from "next";
import { BlackBar, Badge, Clipping, HandInk } from "@/components/marks/Marks";
import { AiSettingProvider, AiSwitch } from "@/components/ai/AiSetting";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { isAiAvailable } from "@/lib/server/ai-available";

export const metadata: Metadata = { title: "How it works · BriefReady" };

export default function HowItWorks() {
  return (
    <AiSettingProvider available={isAiAvailable()}>
      <SiteHeader aiSwitch={<AiSwitch />} />
      <main className="mx-auto max-w-[720px] space-y-10 px-4 pt-10 pb-8 text-[17px] leading-relaxed sm:px-6">
        <div className="space-y-2">
          <h1 className="text-[30px] font-semibold tracking-tight">How it works</h1>
          <p className="text-muted">
            BriefReady never writes a fact the client didn&rsquo;t say. Everything in the brief is
            cited.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-[20px]">The four marks</h2>
          <dl className="space-y-5">
            <div className="grid gap-2 sm:grid-cols-[200px_1fr]">
              <dt>
                <Clipping text="5 pages" />
              </dt>
              <dd>
                <strong>A clipping.</strong> The client said it. Code found these exact words in
                their message. In the message, a faint dashed outline shows where it was cut from.
              </dd>
            </div>
            <div className="grid gap-2 sm:grid-cols-[200px_1fr]">
              <dt>
                <BlackBar />
              </dt>
              <dd>
                <strong>A black bar.</strong> Nobody said it yet. It stays black until the client
                answers.
              </dd>
            </div>
            <div className="grid gap-2 sm:grid-cols-[200px_1fr]">
              <dt>
                <span className="src-vague font-serif" tabIndex={0} title="Vague — ask the client">
                  modern
                </span>
              </dt>
              <dd>
                <strong>A blurred word.</strong> The client wrote something vague. It sharpens when
                you hover or focus it, and it becomes a question.
              </dd>
            </div>
            <div className="grid gap-2 sm:grid-cols-[200px_1fr]">
              <dt>
                <HandInk text="₹20,000" tag="Your proposal" />
              </dt>
              <dd>
                <strong>Handwriting.</strong> You wrote it. It can never pass as the client&rsquo;s
                words, and it is copied as &ldquo;proposed, please confirm&rdquo;.
              </dd>
            </div>
          </dl>
        </section>

        <section className="space-y-3">
          <h2 className="text-[20px]">What happens when you press &ldquo;Review message&rdquo;</h2>
          <ol className="list-decimal space-y-2 pl-6">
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
              Code, not AI, decides each label: <Badge label="confirmed" />{" "}
              <Badge label="unclear" /> <Badge label="missing" />
            </li>
            <li>
              Up to five questions are ranked by how much each gap blocks the work, and can be
              threaded into the client&rsquo;s own message.
            </li>
            <li>
              When you copy, every line still shown as the client&rsquo;s is checked once more.
            </li>
          </ol>
        </section>

        <section className="space-y-3">
          <h2 className="text-[20px]">Limits</h2>
          <ul className="list-disc space-y-1 pl-6">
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
        </section>
      </main>
      <SiteFooter />
    </AiSettingProvider>
  );
}
