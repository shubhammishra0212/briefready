import type { Metadata } from "next";
import { RedPen } from "@/components/check/RedPen";
import { PanelTop } from "@/components/panel/PanelNav";

export const metadata: Metadata = { title: "Check a brief · BriefReady" };

export default function PanelCheck() {
  return (
    <>
      <PanelTop title="Check a brief" />
      <RedPen />
    </>
  );
}
