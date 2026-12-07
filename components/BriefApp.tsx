"use client";
/*
 * The whole paste → review → copy flow, in memory. The pasted text never goes
 * into the URL and is never stored by us; refreshing returns to an empty paste
 * box. Signed in, the user can choose to save it to a client in their own
 * Google Drive (components/clients).
 */
import { Component, useEffect, useState } from "react";
import { analyse } from "@/engine/analyse";
import type { Review } from "@/engine/types";
import { askAi } from "@/lib/ai/client";
import { FREE_REVIEWS, freeUsed, countFreeReview } from "@/lib/trial";
import { AiNote, useAi } from "./ai/AiSetting";
import { PasteScreen } from "./paste/PasteScreen";
import { ReviewScreen } from "./review/ReviewScreen";
import { PENDING_KEY, SaveToClient } from "./clients/SaveToClient";
import { SignInGate } from "./trial/Trial";
import { ToastProvider } from "./ui/Toast";
import { Button } from "./ui/Button";

const PLAIN_KEY = "briefready:plain-view";

function readSetting(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}
function writeSetting(key: string, v: boolean) {
  try {
    window.localStorage.setItem(key, v ? "1" : "0");
  } catch {
    // settings are a convenience; ignore storage errors
  }
}

/** Rules only, or rules + AI suggestions when the AI step is on and answers. */
export async function buildReview(
  text: string,
  receivedOn: string,
  aiOn: boolean,
): Promise<Review> {
  const opts = { receivedOn: receivedOn || undefined };
  if (!aiOn) return analyse(text, opts);
  const answer = await askAi(text);
  return "candidates" in answer
    ? analyse(text, { ...opts, aiCandidates: answer.candidates })
    : analyse(text, { ...opts, fallbackReason: answer.fallback });
}

/**
 * `trial`: a visitor without an account gets FREE_REVIEWS reviews, then a sign-in prompt.
 * `panel`: signed in; a review can be saved to a client.
 */
export function BriefApp({ trial = false, panel = false }: { trial?: boolean; panel?: boolean }) {
  const [text, setText] = useState("");
  const [receivedOn, setReceivedOn] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [plain, setPlain] = useState(false);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [gate, setGate] = useState(false);
  const [resumeSave, setResumeSave] = useState(false);
  const ai = useAi();

  useEffect(() => {
    // settings only (never content) may persist
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlain(readSetting(PLAIN_KEY));
  }, []);

  const onText = (t: string) => {
    setText(t);
    ai.setDraft(t);
  };

  const run = async (t = text, on = receivedOn) => {
    if (busy) return;
    if (trial && freeUsed() >= FREE_REVIEWS) {
      setGate(true);
      return;
    }
    setError(false);
    setBusy(true);
    try {
      const result = await buildReview(t, on, ai.on);
      setReview(result);
      if (trial) countFreeReview();
      window.scrollTo({ top: 0 });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  // Back from connecting Google Drive mid-save: put the message back, review
  // it again and reopen "Save to client". The copy in this tab is deleted now.
  useEffect(() => {
    if (!panel) return;
    let pending: { text?: unknown; receivedOn?: unknown } | null = null;
    try {
      pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? "null");
      sessionStorage.removeItem(PENDING_KEY);
    } catch {
      pending = null;
    }
    if (!pending || typeof pending.text !== "string" || !pending.text.trim()) return;
    const t = pending.text;
    const d = typeof pending.receivedOn === "string" ? pending.receivedOn : "";
    /* eslint-disable react-hooks/set-state-in-effect */
    setText(t);
    setReceivedOn(d);
    setResumeSave(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    void run(t, d);
    // run once, on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel]);

  const startOver = () => {
    setReview(null);
    setText("");
    ai.setDraft("");
    setReceivedOn("");
    setResumeSave(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <ToastProvider>
      {review ? (
        <ReviewBoundary onBack={() => setReview(null)}>
          <ReviewScreen
            key={review.original + review.meta.receivedOn}
            review={review}
            plain={plain}
            onPlain={(v) => {
              setPlain(v);
              writeSetting(PLAIN_KEY, v);
            }}
            onStartOver={startOver}
            top={
              panel ? (
                <SaveToClient
                  text={review.original}
                  receivedOn={review.meta.receivedOn ?? receivedOn}
                  defaultOpen={resumeSave}
                />
              ) : undefined
            }
          />
        </ReviewBoundary>
      ) : (
        <>
          {error ? <BuildError onRetry={() => void run()} /> : null}
          <PasteScreen
            text={text}
            receivedOn={receivedOn}
            onText={onText}
            onReceivedOn={setReceivedOn}
            onReview={() => void run()}
            busy={busy}
            aiNote={<AiNote />}
          />
        </>
      )}
      {trial ? <SignInGate open={gate} onOpenChange={setGate} /> : null}
    </ToastProvider>
  );
}

function BuildError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="mx-auto mt-6 flex max-w-[760px] flex-wrap items-center gap-3 rounded-md border border-danger px-4 py-3 text-[15px]"
    >
      <span className="flex-1">
        Something broke while building the review. Your text is still here. Try again.
      </span>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}

class ReviewBoundary extends Component<
  { children: React.ReactNode; onBack: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    // no logging: the error could contain the client's text
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="mx-auto mt-10 max-w-[760px] space-y-4 px-4">
        <p className="text-[17px]">
          Something broke while building the review. Your text is still here: go back and try again.
        </p>
        <Button
          variant="primary"
          onClick={() => {
            this.setState({ failed: false });
            this.props.onBack();
          }}
        >
          Back to my message
        </Button>
      </div>
    );
  }
}
