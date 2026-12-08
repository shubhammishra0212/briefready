import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AiSettingProvider, AiSwitch } from "@/components/ai/AiSetting";
import { BriefApp } from "@/components/BriefApp";
import { Wordmark } from "@/components/site/Wordmark";
import { TrialMeter } from "@/components/trial/Trial";
import { buttonClass } from "@/components/ui/Button";
import { isAiAvailable } from "@/lib/server/ai-available";
import { getSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "Review a message · BriefReady" };

/** The tool for visitors without an account. Signed-in users use their panel. */
export default async function TryIt() {
  if (await getSession()) redirect("/panel");
  return (
    <AiSettingProvider available={isAiAvailable()}>
      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex h-[64px] max-w-[1240px] items-center gap-3 px-4 sm:px-6">
          <Wordmark />
          <div className="ml-auto flex items-center gap-1 sm:gap-3">
            <span className="hidden md:flex">
              <TrialMeter />
            </span>
            <AiSwitch />
            <Link href="/check" className={buttonClass("ghost", "md", "max-sm:hidden")}>
              Check a brief
            </Link>
            <Link href="/login" className={buttonClass("primary", "md", "ml-1")}>
              Sign in
            </Link>
          </div>
        </div>
        <div className="border-t border-line px-4 py-2 md:hidden">
          <TrialMeter />
        </div>
      </header>
      <BriefApp trial />
    </AiSettingProvider>
  );
}
