import { CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, BlackBar, Clipping } from "@/components/marks/Marks";
import { GoogleButton, GoogleG } from "@/components/site/GoogleButton";
import { exampleReview, MarkedMessage } from "@/components/site/ProductFrame";
import { Wordmark } from "@/components/site/Wordmark";
import { buttonClass } from "@/components/ui/Button";
import { authConfigured, getSession, safeNext } from "@/lib/server/session";
import { FREE_REVIEWS } from "@/lib/trial";

export const metadata: Metadata = { title: "Sign in · BriefReady" };

const ERRORS: Record<string, string> = {
  cancelled: "Sign-in was cancelled. You can try again whenever you like.",
  failed: "Google sign-in didn’t finish. Please try again.",
  setup: "Google sign-in isn’t switched on for this site yet.",
};

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  if (await getSession()) redirect("/panel");
  const { next, error } = await searchParams;
  const ready = authConfigured();
  const message = error ? (ERRORS[error] ?? ERRORS.failed) : !ready ? ERRORS.setup : null;
  const review = exampleReview();
  const pages = review.items.find((i) => i.decisionId === "quantity");

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-h-dvh flex-col bg-surface px-5 py-5 sm:px-10">
        <Wordmark />
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          <h1 className="display text-[40px] sm:text-[46px]">Sign in to BriefReady</h1>
          <p className="mt-4 text-[17px] leading-relaxed text-muted">
            Use your Google account. The first time you sign in, your BriefReady account is created
            for you. There&rsquo;s no password to make.
          </p>

          {message ? (
            <p
              role={error ? "alert" : undefined}
              className="mt-6 flex gap-2 rounded-lg border border-line-strong bg-bg px-4 py-3 text-[15px]"
            >
              <CircleAlert size={18} className="mt-0.5 shrink-0 text-warn" aria-hidden="true" />
              <span>{message}</span>
            </p>
          ) : null}

          <div className="mt-8">
            {ready ? (
              <GoogleButton
                next={safeNext(next)}
                size="lg"
                label="Continue with Google"
                className="w-full border-ink"
              />
            ) : (
              <button type="button" disabled className={buttonClass("secondary", "lg", "w-full")}>
                <GoogleG />
                Continue with Google
              </button>
            )}
          </div>

          <div className="my-8 flex items-center gap-4 text-[14px] text-muted" aria-hidden="true">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <Link href="/app" className={buttonClass("ghost", "md", "w-full border border-line")}>
            Try it without an account ({FREE_REVIEWS} free reviews)
          </Link>

          <p className="mt-10 text-[14px] leading-relaxed text-muted">
            We receive your name and email address from Google, nothing else. Your messages are
            never saved.{" "}
            <Link href="/privacy" className="font-semibold text-ink underline underline-offset-4">
              Privacy
            </Link>
          </p>
        </main>
      </div>

      <aside className="hidden flex-col justify-between bg-ink px-12 py-12 text-white lg:flex xl:px-16">
        <p className="text-[15px] text-white/60">Nothing assumed, everything cited.</p>
        <div>
          <p className="display max-w-[520px] text-[48px] text-white">
            Every fact is a quote. Every gap is a question.
          </p>
          <div className="mt-10 max-w-[480px] rounded-xl bg-surface p-5 text-ink">
            <p className="text-[14px] font-semibold text-muted">Example message, written by us</p>
            <div className="mt-1">
              <MarkedMessage review={review} />
            </div>
            <div className="mt-4 space-y-2 border-t border-line pt-4">
              {pages?.evidence ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Clipping text={pages.evidence.quote} />
                  <Badge label="confirmed" />
                </div>
              ) : null}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <BlackBar />
                <Badge label="missing" />
              </div>
            </div>
          </div>
        </div>
        <p className="text-[14px] text-white/60">
          Built by Team Parakh for CodeCrafters India 2026.
        </p>
      </aside>
    </div>
  );
}
