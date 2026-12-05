import { AiSettingProvider, AiSwitch } from "@/components/ai/AiSetting";
import { BriefApp } from "@/components/BriefApp";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { isAiAvailable } from "@/lib/server/ai-available";

export default function Home() {
  return (
    <AiSettingProvider available={isAiAvailable()}>
      <SiteHeader aiSwitch={<AiSwitch />} />
      <BriefApp />
      <SiteFooter />
    </AiSettingProvider>
  );
}
