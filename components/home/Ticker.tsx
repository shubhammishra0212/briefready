/*
 * The kind of thing clients write. Phrases written by us for illustration.
 * Each phrase drifts in and out of focus, like the blurred-word mark.
 */
const PHRASES = [
  "make it modern",
  "jaldi chahiye",
  "something premium but simple",
  "budget flexible hai",
  "like Apple’s website",
  "kal tak ho jayega?",
  "just a small change",
  "you know what I mean",
  "maybe a blog also",
  "asap pls",
];

export function Ticker() {
  const row = PHRASES.map((p, i) => (
    <span key={p} className="flex shrink-0 items-center gap-10 pr-10">
      <span
        className="ticker-word font-serif text-[44px] whitespace-nowrap text-white italic sm:text-[72px]"
        style={{ ["--i" as string]: i }}
      >
        &ldquo;{p}&rdquo;
      </span>
      <span className="size-2 rounded-full bg-white/30" />
    </span>
  ));
  return (
    <div className="ticker overflow-hidden" aria-hidden="true">
      <div className="ticker-track flex w-max">
        {row}
        {row}
      </div>
    </div>
  );
}
export const TICKER_TEXT = PHRASES.join(", ");
