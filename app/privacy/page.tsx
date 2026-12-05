import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Privacy · BriefReady" };

export default function Privacy() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[720px] space-y-8 px-4 pt-10 pb-8 text-[17px] leading-relaxed sm:px-6">
        <h1 className="text-[30px] font-semibold tracking-tight">Privacy</h1>

        <section className="space-y-2">
          <h2 className="text-[20px]">Your client&rsquo;s message stays in your browser</h2>
          <p>
            The review is built by code running in your browser. The message you paste is not sent
            to our server, is not saved, and is not put in the page address. Refreshing the page or
            pressing &ldquo;Start over&rdquo; clears it.
          </p>
          <p>
            The optional AI step is switched off on this site. Nothing is sent to any AI service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-[20px]">What we store</h2>
          <p>
            Nothing. There are no accounts, no database, no analytics and no tracking cookies. One
            setting (Plain view on or off) is kept in your own browser&rsquo;s storage so it&rsquo;s
            remembered next time. It never contains any message text.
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
            outside scripts) and shows all text as plain text, never as code. The source is open, so
            anyone can check this.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
