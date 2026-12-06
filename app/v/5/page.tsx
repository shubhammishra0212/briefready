import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { demoData } from "@/components/home/demoData";
import { GoogleButton } from "@/components/site/GoogleButton";
import { Closing } from "@/components/v5/Closing";
import { Explode } from "@/components/v5/Explode";
import { HeroTitle } from "@/components/v5/HeroTitle";
import { HowItWorks } from "@/components/v5/HowItWorks";
import { MarkTiles } from "@/components/v5/MarkTiles";
import { Plans } from "@/components/v5/Plans";
import { Privacy } from "@/components/v5/Privacy";
import { Promises } from "@/components/v5/Promises";
import { SignOff } from "@/components/v5/SignOff";
import s from "@/components/v5/v5.module.css";
import t from "@/components/v5/sections.module.css";
import { getSession } from "@/lib/server/session";
import { FREE_REVIEWS } from "@/lib/trial";

export const metadata: Metadata = {
  title: "BriefReady — take your client’s message apart (variant 5)",
};

/* The mark, inked in the palette: an ink tile with the page colour cut into it. */
function Brand() {
  return (
    <Link href="/" className={s.brand} aria-label="BriefReady home">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <rect x="1" y="1" width="20" height="20" rx="4" className={s.brandTile} />
        <path d="M6 8h10M6 11.5h6" className={s.brandStroke} strokeWidth="2" strokeLinecap="round" />
        <rect x="5" y="14.5" width="8" height="2.5" rx="1" className={s.brandInk} />
      </svg>
      <span className={s.brandName}>BriefReady</span>
    </Link>
  );
}

export default async function Variant5() {
  const session = await getSession();
  const data = demoData();
  const start = session ? "/panel" : "/app";
  const startLabel = session ? "Open your panel" : "Try it free";

  const primary = (
    <Link href={start} className={s.btn}>
      {startLabel}
      <ArrowRight size={18} aria-hidden="true" />
    </Link>
  );

  const copy = (
    <>
      <HeroTitle id="v5-hero" />
      <p className={s.lede}>
        Paste a WhatsApp message or email. BriefReady separates what they said, word for word, from
        what they left vague and what they never said. Then it gives you the questions to send.
      </p>
      <div className={s.btnRow}>
        {primary}
        {!session ? <GoogleButton size="lg" label="Sign in with Google" /> : null}
      </div>
      <p className={s.small}>
        {session
          ? "Signed in. Nothing you paste is saved."
          : `${FREE_REVIEWS} free reviews, no account needed. Nothing you paste is saved.`}
      </p>
    </>
  );

  return (
    <div className={s.root}>
      <header className={`${s.wrap} ${s.header}`}>
        <Brand />
        <nav aria-label="Main" className={s.nav}>
          <Link href="/how-it-works" className={s.navLink}>
            How it works
          </Link>
          <Link href="/privacy" className={s.navLink}>
            Privacy
          </Link>
          {session ? (
            <Link href="/panel" className={s.navCta}>
              Open your panel
            </Link>
          ) : (
            <>
              <Link href="/login" className={s.navSign}>
                Sign in
              </Link>
              <Link href="/app" className={s.navCta}>
                Try it free
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <Explode data={data} copy={copy} />
        <HowItWorks />
        <MarkTiles />
        <Promises />
        <Plans
          rows={[
            ["Reviews", `${FREE_REVIEWS} on this browser`, "Unlimited"],
            [
              "In every review",
              "The brief, the questions, the checklist and the reply",
              "The same, plus your own panel with your settings",
            ],
            ["What we keep about you", "Nothing", "Your name and email, in a signed cookie"],
            ["User database", "None", "None"],
          ]}
          free={
            <Link href="/app" className={s.btn}>
              Try it free
            </Link>
          }
          account={
            session ? (
              <Link href="/panel" className={s.ghostLink}>
                Open your panel
              </Link>
            ) : (
              <span className={s.ghostBtn}>
                <GoogleButton size="lg" label="Sign in with Google" />
              </span>
            )
          }
        />
        <Privacy />
        <Closing
          data={data}
          actions={
            <div className={s.btnRow}>
              {primary}
              {!session ? <GoogleButton size="lg" label="Sign in with Google" /> : null}
            </div>
          }
        />
      </main>

      <footer className={t.footer}>
        <SignOff />
        <div className={`${s.wrap} ${t.footGrid}`}>
          <div>
            <Brand />
            <p className={`${s.small} mt-3 max-w-[340px]`}>
              Turns a client&rsquo;s message into a brief where every fact is a quote, and every gap
              is a question.
            </p>
          </div>
          <nav aria-label="Footer" className={t.footNav}>
            <Link href="/app">Try it free</Link>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/login">Sign in</Link>
          </nav>
        </div>
        <div className={s.wrap}>
          <p className={t.footLine}>Built by Team Parakh for CodeCrafters India 2026.</p>
        </div>
      </footer>
    </div>
  );
}
