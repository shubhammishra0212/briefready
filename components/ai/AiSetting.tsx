"use client";
/*
 * The "Use AI to find more" setting, shared by the header switch, the line
 * under the paste box and the "See what's sent" view.
 *
 * Only the on/off setting is saved (localStorage). The draft text lives in
 * memory so "See what's sent" can show the exact redacted copy.
 * When this site has no AI set up, the switch says so and nothing is sent.
 */
import { Info, X } from "lucide-react";
import { Dialog, Popover, Switch } from "radix-ui";
import { createContext, useContext, useId, useState, useSyncExternalStore } from "react";
import { redact, type RedactKind } from "@/engine/redact";
import { IconButton } from "../ui/Button";

const KEY = "briefready:ai";
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const readStored = () => {
  try {
    return window.localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
};

type Ctx = {
  available: boolean;
  on: boolean;
  setOn: (v: boolean) => void;
  draft: string;
  setDraft: (t: string) => void;
  showSent: () => void;
};
const AiContext = createContext<Ctx>({
  available: false,
  on: false,
  setOn: () => {},
  draft: "",
  setDraft: () => {},
  showSent: () => {},
});
export const useAi = () => useContext(AiContext);

export function AiSettingProvider({
  available,
  children,
}: {
  available: boolean;
  children: React.ReactNode;
}) {
  const stored = useSyncExternalStore(subscribe, readStored, () => true);
  const [draft, setDraft] = useState("");
  const [sentOpen, setSentOpen] = useState(false);
  const setOn = (v: boolean) => {
    try {
      window.localStorage.setItem(KEY, v ? "1" : "0");
    } catch {
      // a setting only; ignore storage errors
    }
    listeners.forEach((l) => l());
  };
  return (
    <AiContext.Provider
      value={{
        available,
        on: available && stored,
        setOn,
        draft,
        setDraft,
        showSent: () => setSentOpen(true),
      }}
    >
      {children}
      <SeeWhatsSent open={sentOpen} onOpenChange={setSentOpen} text={draft} />
    </AiContext.Provider>
  );
}

/** Header control. */
export function AiSwitch() {
  const { available, on, setOn, showSent } = useAi();
  const id = useId();
  if (!available) {
    return (
      <Popover.Root>
        <Popover.Trigger className="flex min-h-11 items-center gap-1.5 rounded-md px-3 text-[15px] text-muted hover:bg-paper hover:text-ink">
          AI off
          <Info size={16} aria-hidden="true" />
        </Popover.Trigger>
        <InfoContent>
          AI isn&rsquo;t set up on this site, so everything runs on fixed rules in your browser.
          Nothing is sent anywhere.
        </InfoContent>
      </Popover.Root>
    );
  }
  return (
    <div className="flex min-h-11 items-center gap-2 pl-2">
      <label htmlFor={id} className="text-[15px] whitespace-nowrap">
        <span className="sm:hidden" aria-hidden="true">
          AI
        </span>
        <span className="sr-only sm:not-sr-only">Use AI to find more</span>
      </label>
      <Switch.Root
        id={id}
        aria-label="Use AI to find more"
        checked={on}
        onCheckedChange={setOn}
        className="relative h-6 w-11 shrink-0 rounded-full bg-line transition-colors data-[state=checked]:bg-ink"
      >
        <Switch.Thumb className="block size-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[22px]" />
      </Switch.Root>
      <span className="w-7 text-[14px] font-semibold" aria-hidden="true">
        {on ? "On" : "Off"}
      </span>
      <Popover.Root>
        <Popover.Trigger
          aria-label="What AI sends"
          className="inline-flex size-11 items-center justify-center rounded-md text-muted hover:bg-paper hover:text-ink"
        >
          <Info size={16} aria-hidden="true" />
        </Popover.Trigger>
        <InfoContent>
          Sends a version with phones, emails, links, handles and ID numbers removed.{" "}
          <button
            type="button"
            onClick={showSent}
            className="font-semibold underline underline-offset-4"
          >
            See exactly what is sent
          </button>
        </InfoContent>
      </Popover.Root>
    </div>
  );
}

/** One line under the paste box. */
export function AiNote() {
  const { available, on, showSent } = useAi();
  if (!available) return <>Runs in your browser. Nothing is sent or saved.</>;
  if (!on) return <>AI: off · runs in your browser, nothing is sent</>;
  return (
    <>
      AI: on · sends a redacted copy ·{" "}
      <button
        type="button"
        onClick={showSent}
        className="min-h-11 font-semibold text-ink underline underline-offset-4"
      >
        See what&rsquo;s sent
      </button>
    </>
  );
}

function InfoContent({ children }: { children: React.ReactNode }) {
  return (
    <Popover.Portal>
      <Popover.Content
        side="bottom"
        align="end"
        sideOffset={4}
        collisionPadding={16}
        className="fade-in z-50 max-w-72 rounded-md border border-line bg-surface px-3 py-2 text-[15px] text-ink shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
      >
        {children}
      </Popover.Content>
    </Popover.Portal>
  );
}

const KIND_WORDS: Record<RedactKind, [string, string]> = {
  PHONE: ["phone number", "phone numbers"],
  EMAIL: ["email address", "email addresses"],
  URL: ["link", "links"],
  UPI: ["UPI ID", "UPI IDs"],
  ID: ["ID or account number", "ID or account numbers"],
  HANDLE: ["social handle", "social handles"],
};

function SeeWhatsSent({
  open,
  onOpenChange,
  text,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  text: string;
}) {
  const r = redact(text);
  const counts = new Map<RedactKind, Set<string>>();
  for (const x of r.redactions) counts.set(x.kind, (counts.get(x.kind) ?? new Set()).add(x.token));
  const removed = [...counts].map(([k, s]) => `${s.size} ${KIND_WORDS[k][s.size === 1 ? 0 : 1]}`);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30" />
        <Dialog.Content className="fade-in fixed top-1/2 left-1/2 z-50 max-h-[85dvh] w-[min(640px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-lg bg-surface p-5">
          <div className="flex items-start justify-between gap-2">
            <Dialog.Title className="text-[19px] font-semibold">
              What is sent to the AI
            </Dialog.Title>
            <Dialog.Close asChild>
              <IconButton label="Close">
                <X size={20} />
              </IconButton>
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-1 text-[15px] text-muted">
            Only this text. Not the date, not your edits, nothing else. It isn&rsquo;t stored or
            logged by BriefReady.
          </Dialog.Description>
          {text.trim() ? (
            <>
              <p className="mt-4 text-[15px] font-semibold">
                {removed.length
                  ? `Removed first: ${removed.join(", ")}.`
                  : "Nothing needed removing."}
              </p>
              <pre className="mt-2 rounded-md bg-paper p-3 font-serif text-[16px] leading-relaxed whitespace-pre-wrap">
                {r.text}
              </pre>
            </>
          ) : (
            <p className="mt-4 text-[15px]">
              Paste a message first. This shows exactly what would be sent.
            </p>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
