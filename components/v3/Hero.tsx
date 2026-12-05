/*
 * The opening of the thread. The client's message arrives first (typing dots,
 * then the bubble), BriefReady joins and answers with the real counts.
 * Timed CSS only moves transform and clip-path, so it is readable without it.
 */
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { DemoData } from "@/components/home/demoData";
import { Badge } from "@/components/marks/Marks";
import { GoogleButton } from "@/components/site/GoogleButton";
import { FREE_REVIEWS } from "@/lib/trial";
import { Bubble, Card, Chapter, Dots, Glyph, SystemLine, cx } from "./Thread";
import s from "./v3.module.css";

export function Hero({
  data,
  start,
  signedIn,
}: {
  data: DemoData;
  start: string;
  signedIn: boolean;
}) {
  const t = (ms: number) => ({ ["--t" as string]: `${ms}ms` });
  return (
    <Chapter
      first
      labelledBy="v3-h1"
      side={
        <div className={s.heroSide}>
          <h1 id="v3-h1" className={s.h1}>
            Read what your client <em>actually</em> said.
          </h1>
          <p className={s.heroLead}>
            Paste a client&rsquo;s WhatsApp or email message, in English or Hinglish. BriefReady
            cuts out their exact words, blurs what&rsquo;s vague, bars what&rsquo;s missing, and
            threads your questions into a reply you can send.
          </p>
          <div className={s.ctas}>
            <Link href={start} className={s.btnPrimary}>
              {signedIn ? "Open your panel" : "Try it free"}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            {!signedIn ? <GoogleButton size="lg" label="Sign in with Google" /> : null}
          </div>
          {!signedIn ? (
            <p className={s.heroNote}>
              {FREE_REVIEWS} free reviews, no account needed. Nothing you paste is saved.
            </p>
          ) : null}
        </div>
      }
    >
      <div className={s.chatHead}>
        <span className={s.avatar} aria-hidden="true">
          C
        </span>
        <span>
          <span className={s.chatName}>Client</span>
          <span className={s.chatSub}>Example, written by us</span>
        </span>
      </div>
      <div className={s.heroThread}>
        <SystemLine className={s.date}>Tuesday, 1 December</SystemLine>

        <div className={cx(s.row_client, s.heroArrive)} style={t(900)}>
          <span className={s.heroDots} style={t(900)}>
            <Dots who="client" />
          </span>
          <div className={s.heroBubble}>
            <Bubble who="client" name>
              <span className={s.clientText}>{data.message}</span>
            </Bubble>
          </div>
        </div>

        <div className={s.heroSys} style={t(1700)}>
          <SystemLine>
            <Glyph size={14} />
            BriefReady joined to read the message
          </SystemLine>
        </div>

        <div className={cx(s.row_br, s.heroArrive)} style={t(2900)}>
          <span className={s.heroDots} style={t(2900)}>
            <Dots who="br" />
          </span>
          <div className={s.heroBubble}>
            <Bubble who="br" name wide>
              <p>Read it. Here&rsquo;s where this message stands:</p>
              <Card className={s.countCard}>
                <ul className={s.counts}>
                  <li className={s.countStamp} style={t(3100)}>
                    <span className={s.countN}>{data.counts.confirmed}</span>
                    <Badge label="confirmed" />
                    <span className={s.countWhat}>in their own words</span>
                  </li>
                  <li className={s.countStamp} style={t(3260)}>
                    <span className={s.countN}>{data.counts.unclear}</span>
                    <Badge label="unclear" />
                    <span className={s.countWhat}>vague or hedged</span>
                  </li>
                  <li className={s.countStamp} style={t(3420)}>
                    <span className={s.countN}>{data.counts.missing}</span>
                    <Badge label="missing" />
                    <span className={s.countWhat}>never said</span>
                  </li>
                </ul>
              </Card>
              <p className={s.scrollHint}>Scroll, and I&rsquo;ll show you each one.</p>
            </Bubble>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
