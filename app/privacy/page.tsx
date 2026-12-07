import type { Metadata } from "next";
import { PageHead, Section } from "@/components/site/Article";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { isAiAvailable } from "@/lib/server/ai-available";
import { SESSION_DAYS } from "@/lib/server/session";

export const metadata: Metadata = { title: "Privacy · BriefReady" };

export default function Privacy() {
  const aiAvailable = isAiAvailable();
  return (
    <>
      <SiteHeader />
      <main className="pb-8">
        <PageHead
          title="Privacy"
          lead="Your client’s message is never saved. This page says exactly what does leave your browser, and what we keep."
        />

        <Section title="Your client’s message">
          <p>
            The review is built by code running in your browser. The message you paste is not sent
            to our server, is not saved, and is not put in the page address. Refreshing the page or
            pressing &ldquo;Start over&rdquo; clears it. This is the same whether or not you are
            signed in.
          </p>
          {aiAvailable ? (
            <>
              <p>
                If you switch on &ldquo;Use AI to find more&rdquo;, one copy of the message is sent
                to our server and on to Anthropic&rsquo;s Claude, with phone numbers, emails, links,
                social handles, UPI IDs, PAN/GST numbers and card or account numbers removed first.
                &ldquo;See what&rsquo;s sent&rdquo; shows that exact copy before you send it. Our
                server doesn&rsquo;t store or log it; it logs only whether the request worked, how
                long it took and how many suggestions came back.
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
        </Section>

        <Section title="Your account">
          <p>
            Signing in is optional and uses Google. We ask Google only for your account ID, your
            name and your email address. We don&rsquo;t get your password or access to your Gmail,
            Drive or contacts.
          </p>
          <p>
            There is no user database. Your name and email are kept only in a signed cookie in your
            browser for up to {SESSION_DAYS} days. Signing out deletes it. Google knows that you
            signed in to BriefReady, as with any &ldquo;Sign in with Google&rdquo;.
          </p>
        </Section>

        <Section title="What is kept in your browser">
          <ul className="list-disc space-y-2 pl-6 marker:text-muted">
            <li>Two settings: Plain view, and the AI switch (on or off).</li>
            <li>How many free reviews you have used, as a number.</li>
            <li>When signed in, the sign-in cookie described above.</li>
          </ul>
          <p>
            None of these ever contain message text. There are no analytics and no tracking cookies.
          </p>
        </Section>

        <Section title="Hosting">
          <p>
            The site is hosted on Vercel. Like any website, the host handles ordinary page requests
            (for example, your IP address and the page you opened). Those requests don&rsquo;t
            include the text you paste.
          </p>
        </Section>

        <Section title="Security">
          <p>
            The site sends strict security headers (including a Content-Security-Policy that blocks
            outside scripts) and shows all text as plain text, never as code. The sign-in cookie
            can&rsquo;t be read by scripts on the page. Anyone can check the headers in their
            browser&rsquo;s developer tools.
          </p>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
