"use client";
import { Switch } from "radix-ui";
import { useId, useSyncExternalStore } from "react";
import { useAi } from "../ai/AiSetting";

const PLAIN_KEY = "briefready:plain-view";
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => (listeners.add(fn), () => listeners.delete(fn));
const readPlain = () => {
  try {
    return window.localStorage.getItem(PLAIN_KEY) === "1";
  } catch {
    return false;
  }
};

export function SettingsForm() {
  const ai = useAi();
  const plain = useSyncExternalStore(subscribe, readPlain, () => false);
  const setPlain = (v: boolean) => {
    try {
      window.localStorage.setItem(PLAIN_KEY, v ? "1" : "0");
    } catch {
      // a setting only
    }
    listeners.forEach((l) => l());
  };

  return (
    <div className="divide-y divide-line rounded-xl border border-line bg-surface">
      <Setting
        title="Use AI to find more"
        text={
          ai.available
            ? "Sends a copy of the message with phone numbers, emails, links, handles and ID or account numbers removed. Code still decides every label, and every quote is checked."
            : "AI isn’t set up on this site, so everything runs on fixed rules in your browser and nothing is sent anywhere."
        }
        checked={ai.on}
        disabled={!ai.available}
        onChange={ai.setOn}
      />
      <Setting
        title="Plain view"
        text="No paper effects: no blurred words, no handwriting font, and quotes in the normal font. Easier to read for some people."
        checked={plain}
        onChange={setPlain}
      />
    </div>
  );
}

function Setting({
  title,
  text,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  text: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-6 px-5 py-5 sm:px-6">
      <div className="flex-1">
        <label htmlFor={id} className="text-[17px] font-semibold">
          {title}
        </label>
        <p className="mt-1 text-[15px] leading-relaxed text-muted" id={`${id}-d`}>
          {text}
        </p>
      </div>
      <div className="flex min-h-11 items-center gap-2">
        <span className="w-8 text-right text-[14px] font-semibold" aria-hidden="true">
          {checked ? "On" : "Off"}
        </span>
        <Switch.Root
          id={id}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onChange}
          aria-describedby={`${id}-d`}
          className="relative h-6 w-11 shrink-0 rounded-full bg-line-strong transition-colors disabled:opacity-50 data-[state=checked]:bg-ink"
        >
          <Switch.Thumb className="block size-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[22px]" />
        </Switch.Root>
      </div>
    </div>
  );
}
