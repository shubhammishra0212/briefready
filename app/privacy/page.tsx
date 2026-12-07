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
          lead="We never keep your client’s message. This page says exactly what leaves your browser, where it goes, and what we keep."
        />

        <Section title="Your client’s message">
          <p>
            The review is built by code running in your browser. The message you paste is not sent
            to our server, is not saved by us, and is not put in the page address. Refreshing the
            page or pressing &ldquo;Start over&rdquo; clears it. This is the same whether or not you
            are signed in.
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
            name and your email address. We don&rsquo;t get your password or access to your Gmail or
            contacts. Access to Google Drive is asked for separately, only if you choose to save a
            client (see below).
          </p>
          <p>
            There is no user database. Your name and email are kept only in a signed cookie in your
            browser for up to {SESSION_DAYS} days. Signing out deletes it. Google knows that you
            signed in to BriefReady, as with any &ldquo;Sign in with Google&rdquo;.
          </p>
        </Section>

        <Section title="Saved clients (optional, signed in)">
          <p>
            If you choose <strong>Save to client</strong>, BriefReady asks Google for access to its
            own app folder in your Google Drive. That folder is hidden: it doesn&rsquo;t appear in
            your Drive, and the permission covers only that folder, not your other files.
          </p>
          <p>
            Each client is one file there: the name you gave them and the messages you added, with
            dates. Your browser reads and writes those files directly with Google; they never pass
            through our server and we never keep a copy. The brief is rebuilt from the messages each
            time, so it isn&rsquo;t stored.
          </p>
          <p>
            To let your browser reach Google, our server keeps a Google key for that folder (a
            refresh token) encrypted in a cookie in your browser, and swaps it for a short-lived one
            when you open the panel. It logs only whether that worked.
          </p>
          <p>
            You can delete every saved client, or disconnect Drive, from your Account page.
            Disconnecting tells Google to cancel BriefReady&rsquo;s access. Files you didn&rsquo;t
            delete stay in your Drive; you can remove them in Google Drive under Settings, Manage
            apps, BriefReady, &ldquo;Delete hidden app data&rdquo;.
          </p>
        </Section>

        <Section title="What is kept in your browser">
          <ul className="list-disc space-y-2 pl-6 marker:text-muted">
            <li>Two settings: Plain view, and the AI switch (on or off).</li>
            <li>How many free reviews you have used, as a number.</li>
            <li>When signed in, the sign-in cookie described above.</li>
            <li>If you connect Google Drive, the encrypted Drive cookie described above.</li>
          </ul>
          <p>
            None of these ever contain message text. One exception lasts a few seconds: if you
            connect Drive in the middle of saving, the message waits in this tab&rsquo;s session
            storage while you are at Google, and is deleted the moment you are back. There are no
            analytics and no tracking cookies.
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
