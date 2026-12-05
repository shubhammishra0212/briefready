import Link from "next/link";
import { getSession } from "@/lib/server/session";
import { StickyHeader } from "./home/StickyHeader";
import { Wordmark } from "./site/Wordmark";
import { buttonClass } from "./ui/Button";

const navLink =
  "hidden min-h-11 items-center rounded-md px-3 text-[15px] text-muted whitespace-nowrap hover:text-ink sm:flex";

/** Header for the public pages. Shows "Open your panel" when signed in. */
export async function SiteHeader() {
  const session = await getSession();
  return (
    <StickyHeader>
      <div className="mx-auto flex h-[68px] max-w-[1200px] items-center gap-2 px-5 sm:px-8">
        <Wordmark />
        <nav aria-label="Main" className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link href="/how-it-works" className={navLink}>
            How it works
          </Link>
          <Link href="/privacy" className={navLink}>
            Privacy
          </Link>
          {session ? (
            <Link href="/panel" className={buttonClass("primary", "md", "ml-2")}>
              Open your panel
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="flex min-h-11 items-center rounded-md px-3 text-[15px] font-semibold whitespace-nowrap hover:bg-paper"
              >
                Sign in
              </Link>
              <Link href="/app" className={buttonClass("primary", "md")}>
                Try it free
              </Link>
            </>
          )}
        </nav>
      </div>
    </StickyHeader>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1fr_auto_auto] md:gap-16">
        <div className="max-w-[340px] space-y-3">
          <Wordmark />
          <p className="text-[15px] text-muted">
            Turns a client&rsquo;s message into a brief where every fact is a quote, and every gap
            is a question.
          </p>
        </div>
        <nav aria-label="Product" className="space-y-1 text-[15px]">
          <p className="pb-1 font-semibold">Product</p>
          <FooterLink href="/app">Try it free</FooterLink>
          <FooterLink href="/how-it-works">How it works</FooterLink>
          <FooterLink href="/login">Sign in</FooterLink>
        </nav>
        <nav aria-label="Trust" className="space-y-1 text-[15px]">
          <p className="pb-1 font-semibold">Trust</p>
          <FooterLink href="/privacy">Privacy</FooterLink>
          <FooterLink href="/how-it-works#rules">The rules we follow</FooterLink>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[1200px] px-5 py-5 text-[14px] text-muted sm:px-8">
          BriefReady never writes a fact the client didn&rsquo;t say. Built by Team Parakh for
          CodeCrafters India 2026.
        </p>
      </div>
    </footer>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex min-h-9 items-center text-muted underline-offset-4 hover:text-ink hover:underline"
    >
      {children}
    </Link>
  );
}
