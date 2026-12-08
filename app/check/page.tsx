import type { Metadata } from "next";
import Link from "next/link";
import { RedPen } from "@/components/check/RedPen";
import { Wordmark } from "@/components/site/Wordmark";
import { buttonClass } from "@/components/ui/Button";
import { getSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "Check a brief · BriefReady" };

/** Red Pen: check any brief against the client's own words. No account needed. */
export default async function Check() {
  const signedIn = Boolean(await getSession());
  return (
    <>
      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex h-[64px] max-w-[1240px] items-center gap-3 px-4 sm:px-6">
          <Wordmark />
          <div className="ml-auto flex items-center gap-2">
            <Link href={signedIn ? "/panel" : "/app"} className={buttonClass("ghost", "md")}>
              Review a message
            </Link>
            {signedIn ? null : (
              <Link href="/login" className={buttonClass("primary", "md")}>
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      <RedPen />
    </>
  );
}
