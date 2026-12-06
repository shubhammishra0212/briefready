import Link from "next/link";

/** The name, set in the serif. The small cut mark echoes a clipping. */
export function Wordmark({ href = "/", className = "" }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center gap-2 rounded-md text-ink ${className}`}
      aria-label="BriefReady home"
    >
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="shrink-0">
        <rect x="1" y="1" width="20" height="20" rx="4" fill="currentColor" />
        <path
          d="M6 8h10M6 11.5h6"
          style={{ stroke: "var(--bg)" }}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect x="5" y="14.5" width="8" height="2.5" rx="1" style={{ fill: "var(--bg)" }} />
      </svg>
      <span className="font-serif text-[21px] leading-none font-semibold tracking-[-0.01em]">
        BriefReady
      </span>
    </Link>
  );
}
