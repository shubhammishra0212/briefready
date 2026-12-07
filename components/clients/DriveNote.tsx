"use client";
/* One explanation of where saved clients live, used wherever we offer to connect. */
import { HardDrive } from "lucide-react";
import { Button } from "../ui/Button";

export function DriveExplainer({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="space-y-4">
      <p className="text-[16px] leading-relaxed">
        Saved clients go to a private BriefReady folder in <strong>your own Google Drive</strong>.
        Only this app can open that folder; it doesn&rsquo;t appear in your Drive and BriefReady
        can&rsquo;t see your other files.
      </p>
      <p className="text-[15px] leading-relaxed text-muted">
        Your browser talks to Google directly: we never keep or see your clients&rsquo; messages.
        You can delete everything or disconnect from your Account page at any time.
      </p>
      <Button variant="primary" onClick={onConnect}>
        <HardDrive size={18} aria-hidden="true" />
        Connect Google Drive
      </Button>
    </div>
  );
}

export function dateWords(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
