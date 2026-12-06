/*
 * Chat primitives for "The Conversation". No hooks, so they work in both
 * server and client components.
 *
 * Three voices: the client (the plain --surface sheet, left), BriefReady (the
 * palette's band, left) and you (a --cobalt wash, right — cobalt is the
 * user's own ink everywhere).
 */
import s from "./v3.module.css";

export type Who = "client" | "br" | "you";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** The small BriefReady glyph used as its avatar in the thread. */
export function Glyph({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden="true" className="shrink-0">
      <rect x="1" y="1" width="20" height="20" rx="5" className={s.glyphTile} />
      <path d="M6 8h10M6 11.5h6" className={s.glyphStroke} strokeWidth="2" strokeLinecap="round" />
      <rect x="5" y="14.5" width="8" height="2.5" rx="1" className={s.glyphFill} />
    </svg>
  );
}

const NAME: Record<Who, string> = { client: "Client", br: "BriefReady", you: "You" };

/** A message bubble. `name` shows the sender above it. */
export function Bubble({
  who,
  children,
  name = false,
  wide = false,
  className,
}: {
  who: Who;
  children: React.ReactNode;
  name?: boolean;
  wide?: boolean;
  className?: string;
}) {
  return (
    <div className={cx(s.bubble, s[who], wide && s.wide, className)}>
      {name ? (
        <span className={s.sender}>
          {who === "br" ? <Glyph size={14} /> : null}
          {NAME[who]}
        </span>
      ) : (
        <span className="sr-only">{NAME[who]}: </span>
      )}
      {children}
    </div>
  );
}

/** A light card attached inside a bubble (the "reply card"). */
export function Card({
  title,
  children,
  className,
}: {
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(s.card, className)}>
      {title ? <p className={s.cardTitle}>{title}</p> : null}
      {children}
    </div>
  );
}

/** A centred system line, the way chat apps announce things. */
export function SystemLine({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <p className={cx(s.system, className)}>{children}</p>;
}

/** Sticky step marker inside the thread (like a chat's date divider). */
export function Pill({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <div className={s.pillWrap} aria-hidden="true">
      <span className={s.pill}>
        <span className={s.pillN}>{n}</span>
        {children}
      </span>
    </div>
  );
}

/** Three dots: someone is typing. Decorative. */
export function Dots({ who }: { who: Who }) {
  return (
    <span className={cx(s.typing, s[`typing_${who}`])} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

/**
 * One chapter of the page: a sticky headline column beside the thread.
 * On phones the headline sits above its part of the thread.
 */
export function Chapter({
  id,
  side,
  children,
  first = false,
  last = false,
  labelledBy,
}: {
  id?: string;
  side: React.ReactNode;
  children: React.ReactNode;
  first?: boolean;
  last?: boolean;
  labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={s.chapter}>
      <div className={s.side}>
        <div className={s.sideSticky}>{side}</div>
      </div>
      <div className={cx(s.strip, first && s.stripFirst, last && s.stripLast)}>{children}</div>
    </section>
  );
}

/** Split text into plain and inserted parts. */
export function splitRanges(text: string, ranges: { start: number; end: number }[]) {
  const out: { text: string; inserted: boolean }[] = [];
  let at = 0;
  for (const r of [...ranges].sort((a, b) => a.start - b.start)) {
    if (r.start > at) out.push({ text: text.slice(at, r.start), inserted: false });
    out.push({ text: text.slice(r.start, r.end), inserted: true });
    at = r.end;
  }
  if (at < text.length) out.push({ text: text.slice(at), inserted: false });
  return out;
}
