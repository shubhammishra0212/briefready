import type { Metadata } from "next";
import Link from "next/link";
import { demoData } from "@/components/home/demoData";
import {
  AccountChapter,
  ClosingChapter,
  MarksChapter,
  PrivacyChapter,
  PromisesChapter,
} from "@/components/v3/Beats";
import { Hero } from "@/components/v3/Hero";
import { HowThread } from "@/components/v3/HowThread";
import { FadeWordmark } from "@/components/v/FadeWordmark";
import { Glyph } from "@/components/v3/Thread";
import s from "@/components/v3/v3.module.css";
import { getSession } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "BriefReady — The Conversation (variant 3)",
};

export default async function ConversationHome() {
  const session = await getSession();
  const data = demoData();
  const signedIn = Boolean(session);
  const start = signedIn ? "/panel" : "/app";

  return (
    <div className={s.page}>
      <header className={s.top}>
        <div className={s.topInner}>
          <Link href="/" className={s.brand} aria-label="BriefReady home">
            <Glyph size={22} />
            <span>BriefReady</span>
          </Link>
          <nav aria-label="Main" className={s.nav}>
            <Link href="/how-it-works" className={s.navLink}>
              How it works
            </Link>
            <Link href="/privacy" className={s.navLink}>
              Privacy
            </Link>
            <Link href={signedIn ? "/panel" : "/login"} className={s.navLink}>
              {signedIn ? "Panel" : "Sign in"}
            </Link>
            <Link href={start} className={s.navCta}>
              {signedIn ? "Open panel" : "Try it free"}
            </Link>
          </nav>
        </div>
      </header>

      <main className={s.main}>
        <Hero data={data} start={start} signedIn={signedIn} />
        <HowThread data={data} />
        <MarksChapter data={data} />
        <PromisesChapter />
        <AccountChapter signedIn={signedIn} />
        <PrivacyChapter data={data} />
        <ClosingChapter start={start} signedIn={signedIn} />
      </main>

      <footer className={s.footer}>
        {/* The thread signs off: the wordmark as the conversation's signature. */}
        <FadeWordmark drift={false} className={s.signoff} />
        <div className={s.footInner}>
          <Link href="/" className={s.brand} aria-label="BriefReady home">
            <Glyph size={20} />
            <span>BriefReady</span>
          </Link>
          <nav aria-label="Footer" className={s.footNav}>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/login">Sign in</Link>
            <Link href="/app">Open the app</Link>
          </nav>
          <p className={s.footNote}>Built by Team Parakh for CodeCrafters India 2026.</p>
        </div>
      </footer>
    </div>
  );
}
