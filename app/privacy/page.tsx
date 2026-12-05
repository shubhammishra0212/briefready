import type { Metadata } from "next";
import { AiSettingProvider, AiSwitch } from "@/components/ai/AiSetting";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { isAiAvailable } from "@/lib/server/ai-available";

export const metadata: Metadata = { title: "Privacy · BriefReady" };

export default function Privacy() {
  const aiAvailable = isAiAvailable();
  return (
    <AiSettingProvider available={isAiAvailable()}>
      <SiteHeader aiSwitch={<AiSwitch />} />
      <main className="mx-auto max-w-[720px] space-y-8 px-4 pt-10 pb-8 text-[17px] leading-relaxed sm:px-6">
        <h1 className="text-[30px] font-semibold tracking-tight">Privacy</h1>

        <section className="space-y-2">
          <h2 className="text-[20px]">Your client&rsquo;s message stays in your browser</h2>
          <p>
            The review is built by code running in your browser. The message you paste is not sent
            to our server, is not saved, and is not put in the page address. Refreshing the page or
            pressing &ldquo;Start over&rdquo; clears it.
          </p>
          {aiAvailable ? (
            <>
              <p>
                If you switch on &ldquo;Use AI to find more&rdquo;, one copy of the message is sent
                to our server and on to Anthropic&rsquo;s Claude, with phone numbers, emails, links,
                UPI IDs and PAN/GST numbers removed first. &ldquo;See what&rsquo;s sent&rdquo; shows
                that exact copy before you send it. Our server doesn&rsquo;t store or log it; it
                logs only whether the request worked, how long it took and how many suggestions came
                back.
              </p>
              <p>
                The AI can only suggest the client&rsquo;s exact words. Your browser checks each one
                against the original message, and code (not the AI) decides every label.
              </p>
              <p>
                To limit use, a one-way scrambled form of your IP address and the date is counted
                for up to a day in Upstash Redis. It can&rsquo;t be turned back into your IP address
                and contains nothing from the message.
              </p>
            </>
          ) : (
            <p>
              The optional AI step isn&rsquo;t set up on this site, so nothing is sent to any AI
              service.
            </p>
          )}
        </section>

        <section className="space-y-2">
          <h2 className="text-[20px]">What we store</h2>
          <p>
            Nothing. There are no accounts, no database, no analytics and no tracking cookies. Two
            settings (Plain view and the AI switch, on or off) are kept in your own browser&rsquo;s
            storage so they&rsquo;re remembered next time. They never contain any message text.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-[20px]">Hosting</h2>
          <p>
            The site is hosted on Vercel. Like any website, the host handles ordinary page requests
            (for example, your IP address and the page you opened). Those requests don&rsquo;t
            include the text you paste.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-[20px]">Security</h2>
          <p>
            The site sends strict security headers (including a Content-Security-Policy that blocks
            outside scripts) and shows all text as plain text, never as code. Anyone can check the
            headers in their browser&rsquo;s developer tools.
          </p>
        </section>
      </main>
      <SiteFooter />
    </AiSettingProvider>
  );
}
