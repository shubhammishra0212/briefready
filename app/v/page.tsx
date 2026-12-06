import Link from "next/link";
import { Wordmark } from "@/components/site/Wordmark";
import { FadeWordmark } from "@/components/v/FadeWordmark";

const VARIANTS = [
  {
    n: 1,
    name: "Cutting Table",
    line: "Paper-craft desk. Messages are scraps; scissors cut the client's words out and pin them to a board as you scroll.",
  },
  {
    n: 2,
    name: "Swiss Kinetic",
    line: "Giant moving type on a strict grid. Letters split and slide; the four steps run sideways in a pinned scroll.",
  },
  {
    n: 3,
    name: "The Conversation",
    line: "The whole page is a chat thread. Messages arrive as you scroll, BriefReady marks them up and writes the reply.",
  },
  {
    n: 4,
    name: "Case File",
    line: "An investigation document. Highlighter strokes, redaction bars and footnote citations draw themselves in.",
  },
  {
    n: 5,
    name: "Exploded View",
    line: "Dark and cinematic. The message, the marks and the brief separate into layers in 3D as you scroll.",
  },
];

export default function Variants() {
  return (
    <main className="relative mx-auto max-w-[960px] px-5 py-12 pb-28 sm:px-8 sm:py-20">
      <div className="relative">
        <Wordmark />
        <FadeWordmark size="min(18vw, 172px)" className="mt-10" />
        <h1 className="display grad-type -mt-[3vw] text-[44px] sm:text-[64px]">
          Five home pages. Pick one.
        </h1>
        <p className="mt-4 max-w-[560px] text-[18px] leading-relaxed text-muted">
          Same product, same words where it matters, completely different ideas. Each one moves all
          the way down the page. Use the palette button at the bottom right to try each one in six
          colour palettes.
        </p>
      </div>
      <ol className="relative mt-12 border-t border-line">
        {VARIANTS.map((v) => (
          <li key={v.n} className="border-b border-line">
            <Link
              href={`/v/${v.n}`}
              className="group grid gap-2 py-7 sm:grid-cols-[80px_minmax(0,1fr)_auto] sm:items-baseline sm:gap-8"
            >
              <span className="font-serif text-[28px] text-muted italic">{v.n}</span>
              <span>
                <span className="block font-serif text-[30px] font-medium group-hover:underline group-hover:underline-offset-4">
                  {v.name}
                </span>
                <span className="mt-1 block text-[16px] leading-relaxed text-muted">{v.line}</span>
              </span>
              <span className="text-[15px] font-semibold">Open →</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
