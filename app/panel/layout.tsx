import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AiSettingProvider } from "@/components/ai/AiSetting";
import { ClientsProvider } from "@/components/clients/ClientsProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { PanelNav } from "@/components/panel/PanelNav";
import { isAiAvailable } from "@/lib/server/ai-available";
import { getSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "Your panel · BriefReady" };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <AiSettingProvider available={isAiAvailable()}>
      <ToastProvider>
        <ClientsProvider>
          <div className="min-h-dvh lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:[--panel-offset:264px]">
            <PanelNav name={session.name} email={session.email} />
            <div className="min-w-0">{children}</div>
          </div>
        </ClientsProvider>
      </ToastProvider>
    </AiSettingProvider>
  );
}
