"use client";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useSyncExternalStore } from "react";
import { FREE_REVIEWS, freeUsed, subscribeTrial } from "@/lib/trial";
import { GoogleButton } from "../site/GoogleButton";
import { Button, IconButton } from "../ui/Button";

export function useFreeUsed() {
  return useSyncExternalStore(subscribeTrial, freeUsed, () => 0);
}

/** "2 of 3 free reviews left", shown in the /app header. */
export function TrialMeter() {
  const used = Math.min(useFreeUsed(), FREE_REVIEWS);
  const left = FREE_REVIEWS - used;
  return (
    <span
      className="flex items-center gap-2 text-[14px] font-semibold whitespace-nowrap"
      aria-live="polite"
    >
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: FREE_REVIEWS }, (_, i) => (
          <span
            key={i}
            className={`h-2 w-4 rounded-full ${i < left ? "bg-ink" : "bg-line-strong"}`}
          />
        ))}
      </span>
      <span>
        {left === 0 ? "No free reviews left" : `${left} free review${left === 1 ? "" : "s"} left`}
      </span>
    </span>
  );
}

/** Shown when a visitor presses "Review message" after the free reviews are used. */
export function SignInGate({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
        <Dialog.Content className="fade-in fixed top-1/2 left-1/2 z-50 w-[min(480px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="display text-[28px] sm:text-[32px]">
              You&rsquo;ve used your {FREE_REVIEWS} free reviews
            </Dialog.Title>
            <Dialog.Close asChild>
              <IconButton label="Close" className="-mt-1 -mr-2">
                <X size={20} />
              </IconButton>
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-3 text-[16px] leading-relaxed text-muted">
            Sign in with Google to keep going. It&rsquo;s free, there&rsquo;s no password to create,
            and we receive only your name and email address.
          </Dialog.Description>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Your message isn&rsquo;t saved, so copy it first if you want to paste it again after
            signing in.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row-reverse sm:justify-start">
            <GoogleButton label="Continue with Google" className="border-ink" />
            <Dialog.Close asChild>
              <Button variant="ghost">Not now</Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
