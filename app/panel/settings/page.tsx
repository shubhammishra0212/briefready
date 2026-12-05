import type { Metadata } from "next";
import { PanelTop } from "@/components/panel/PanelNav";
import { SettingsForm } from "@/components/panel/SettingsForm";

export const metadata: Metadata = { title: "Settings · BriefReady" };

export default function Settings() {
  return (
    <>
      <PanelTop title="Settings" />
      <main className="mx-auto max-w-[760px] px-4 pt-10 pb-16 sm:px-8 sm:pt-14">
        <h1 className="display text-[36px] sm:text-[42px]">Settings</h1>
        <p className="mt-3 text-[17px] text-muted">
          Saved in this browser only. They never contain any message text.
        </p>
        <div className="mt-8">
          <SettingsForm />
        </div>
      </main>
    </>
  );
}
