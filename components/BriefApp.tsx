"use client";
/*
 * The whole paste → review → copy flow, in memory. The pasted text never goes
 * into the URL and is never stored; refreshing returns to an empty paste box.
 */
import { Component, useEffect, useState } from "react";
import { analyse } from "@/engine/analyse";
import type { Review } from "@/engine/types";
import { askAi } from "@/lib/ai/client";
import { FREE_REVIEWS, freeUsed, countFreeReview } from "@/lib/trial";
import { AiNote, useAi } from "./ai/AiSetting";
import { PasteScreen } from "./paste/PasteScreen";
import { ReviewScreen } from "./review/ReviewScreen";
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

/** `trial`: a visitor without an account gets FREE_REVIEWS reviews, then a sign-in prompt. */
export function BriefApp({ trial = false }: { trial?: boolean }) {
  const [text, setText] = useState("");
  const [receivedOn, setReceivedOn] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [plain, setPlain] = useState(false);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [gate, setGate] = useState(false);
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

  const run = async () => {
    if (busy) return;
    if (trial && freeUsed() >= FREE_REVIEWS) {
      setGate(true);
      return;
    }
    setError(false);
    setBusy(true);
    try {
      const opts = { receivedOn: receivedOn || undefined };
      let result: Review;
      if (ai.on) {
        const answer = await askAi(text);
        result =
          "candidates" in answer
            ? analyse(text, { ...opts, aiCandidates: answer.candidates })
            : analyse(text, { ...opts, fallbackReason: answer.fallback });
      } else {
        result = analyse(text, opts);
      }
      setReview(result);
      if (trial) countFreeReview();
      window.scrollTo({ top: 0 });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  const startOver = () => {
    setReview(null);
    setText("");
    ai.setDraft("");
    setReceivedOn("");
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
          />
        </ReviewBoundary>
      ) : (
        <>
          {error ? <BuildError onRetry={run} /> : null}
          <PasteScreen
            text={text}
            receivedOn={receivedOn}
            onText={onText}
            onReceivedOn={setReceivedOn}
            onReview={run}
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
