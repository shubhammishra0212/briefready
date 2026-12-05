import Link from "next/link";

export function SiteHeader({ aiSwitch }: { aiSwitch?: React.ReactNode }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 items-baseline gap-3 rounded"
          title="Nothing assumed, everything cited."
        >
          <span className="text-[19px] font-semibold tracking-tight">BriefReady</span>
          <span className="hidden text-[14px] text-muted md:inline">
            Nothing assumed, everything cited.
          </span>
        </Link>
        <nav aria-label="Main" className="ml-auto flex items-center gap-0.5 text-[15px] sm:gap-1">
          <Link
            href="/"
            className="flex min-h-11 items-center rounded-md px-3 font-semibold whitespace-nowrap hover:bg-paper"
          >
            New brief
          </Link>
          <Link
            href="/privacy"
            className="flex min-h-11 items-center rounded-md px-3 whitespace-nowrap hover:bg-paper"
          >
            Privacy
          </Link>
          {aiSwitch}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-[14px] text-muted sm:px-6">
        <span>BriefReady never writes a fact the client didn&rsquo;t say.</span>
        <nav aria-label="Footer" className="flex gap-4 sm:ml-auto">
          <Link href="/how-it-works" className="underline-offset-4 hover:text-ink hover:underline">
            How it works
          </Link>
          <Link href="/privacy" className="underline-offset-4 hover:text-ink hover:underline">
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
