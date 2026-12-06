/**
 * LateLoop-style giant wordmark: heavy, tight sans, solid at the top and fading
 * to nothing. Decorative only (the page's h1 carries the meaning). Place it in a
 * `relative` hero; it sits behind the content.
 */
export function FadeWordmark({
  text = "BriefReady",
  drift = true,
  size,
  className = "",
}: {
  text?: string;
  /** Sink slightly as the page scrolls (scroll-linked, CSS only). */
  drift?: boolean;
  /** CSS font-size, e.g. "min(17vw, 150px)" to fit a narrower column. */
  size?: string;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
      <div className={drift ? "fade-wordmark-drift" : undefined}>
        <span className="fade-wordmark" style={size ? { fontSize: size } : undefined}>
          {text}
        </span>
      </div>
    </div>
  );
}
