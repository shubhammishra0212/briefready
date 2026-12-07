import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { DriveAccount } from "@/components/clients/DriveAccount";
import { Avatar } from "@/components/panel/PanelNav";
import { buttonClass } from "@/components/ui/Button";
import { GoogleG } from "@/components/site/GoogleButton";
import { getSession, SESSION_DAYS } from "@/lib/server/session";

export const metadata: Metadata = { title: "Account · BriefReady" };

export default async function Account() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <>
      <main className="mx-auto max-w-[760px] px-4 pt-10 pb-16 sm:px-8 sm:pt-14">
        <h1 className="display text-[36px] sm:text-[42px]">Account</h1>

        <div className="mt-8 rounded-xl border border-line bg-surface">
          <div className="flex items-center gap-4 px-5 py-6 sm:px-6">
            <Avatar name={session.name} size={56} />
            <div className="min-w-0">
              <p className="truncate text-[20px] font-semibold">{session.name}</p>
              <p className="truncate text-[15px] text-muted">{session.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 border-t border-line px-5 py-4 text-[15px] sm:px-6">
            <GoogleG size={16} />
            Signed in with Google
          </div>
        </div>

        <h2 className="mt-12 font-serif text-[24px] font-medium">Saved clients</h2>
        <div className="mt-4">
          <DriveAccount />
        </div>

        <h2 className="mt-12 font-serif text-[24px] font-medium">What we keep about you</h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 text-[17px] leading-relaxed text-ink/85 marker:text-muted">
          <li>
            Your name and email address, in a signed cookie in this browser, for up to{" "}
            {SESSION_DAYS} days.
          </li>
          <li>Nothing on our server: there is no user database.</li>
          <li>None of the messages you review, ever.</li>
          <li>
            If you connect Google Drive: a key to BriefReady&rsquo;s own folder in your Drive,
            encrypted in a cookie in this browser. Your saved clients are in your Drive, not with
            us.
          </li>
        </ul>
        <p className="mt-4 text-[15px] text-muted">
          Signing out deletes both cookies. Details on the{" "}
          <Link href="/privacy" className="font-semibold text-ink underline underline-offset-4">
            privacy page
          </Link>
          .
        </p>

        <form action="/api/auth/signout" method="post" className="mt-10">
          <button type="submit" className={buttonClass("secondary", "md")}>
            <LogOut size={18} aria-hidden="true" />
            Sign out
          </button>
        </form>
      </main>
    </>
  );
}
