import { AiSwitch } from "@/components/ai/AiSetting";
import { BriefApp } from "@/components/BriefApp";
import { PanelTop } from "@/components/panel/PanelNav";

export default function PanelHome() {
  return (
    <>
      <PanelTop title="New review">
        <AiSwitch />
      </PanelTop>
      <BriefApp panel />
    </>
  );
}
