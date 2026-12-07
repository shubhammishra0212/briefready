"use client";
/*
 * One client's chat: every message they sent, read together as one brief.
 * "Add their reply" pastes the next message; answered questions turn
 * Confirmed and only what's still missing is asked. Saved to the user's own
 * Google Drive after each change; every change can be undone.
 */
import { ArrowLeft, LoaderCircle, MessagesSquare, Reply, Trash2, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useCallback, useEffect, useState } from "react";
import type { Review } from "@/engine/types";
import { DriveNotConnected, store } from "@/lib/clients/store";
import { addMessage, combine, type ClientData } from "@/lib/clients/thread";
import { useAi } from "../ai/AiSetting";
import { buildReview } from "../BriefApp";
import { PasteScreen } from "../paste/PasteScreen";
import { ReviewScreen } from "../review/ReviewScreen";
import { Button } from "../ui/Button";
import { useToast } from "../ui/Toast";
import { useClients } from "./ClientsProvider";
import { DriveExplainer, dateWords } from "./DriveNote";

type Load = "loading" | "ready" | "missing" | "off" | "error";
const PLAIN_KEY = "briefready:plain-view";

export function ClientThread({ id }: { id: string }) {
  const { connect, touch } = useClients();
  const toast = useToast();
  const ai = useAi();
  const [load, setLoad] = useState<Load>("loading");
  const [data, setData] = useState<ClientData | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [mode, setMode] = useState<"review" | "reply">("review");
  const [reply, setReply] = useState("");
  const [replyOn, setReplyOn] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [plain, setPlain] = useState(false);

  const rebuild = useCallback(
    async (d: ClientData) => {
      const c = combine(d.messages);
      setReview(await buildReview(c.text, c.receivedOn, ai.on));
    },
    [ai.on],
  );

  useEffect(() => {
    let live = true;
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlain(localStorage.getItem(PLAIN_KEY) === "1");
    } catch {
      // a setting only
    }
    (async () => {
      try {
        const d = await store.get(id);
        if (!live) return;
        if (!d) return setLoad("missing");
        setData(d);
        await rebuild(d);
        if (live) setLoad("ready");
      } catch (e) {
        if (live) setLoad(e instanceof DriveNotConnected ? "off" : "error");
      }
    })();
    return () => {
      live = false;
    };
    // load once per client
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /** Write to Drive, then show it; on failure nothing changes on screen. */
  const commit = async (next: ClientData, message: string, undoTo: ClientData) => {
    await store.update(id, next);
    setData(next);
    touch(id, next);
    await rebuild(next);
    toast.show(message, async () => {
      await store.update(id, undoTo).catch(() => {});
      setData(undoTo);
      touch(id, undoTo);
      await rebuild(undoTo);
    });
  };

  const addReply = async () => {
    if (!data || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      // Read the newest copy first, in case another tab changed it.
      const latest = (await store.get(id)) ?? data;
      const next = addMessage(latest, { text: reply.trim(), receivedOn: replyOn });
      await commit(
        next,
        `Reply added. The brief now reads all ${next.messages.length} messages.`,
        latest,
      );
      setReply("");
      setReplyOn("");
      setMode("review");
      window.scrollTo({ top: 0 });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const removeMessage = async (msgId: string) => {
    if (!data) return;
    const next = { ...data, messages: data.messages.filter((m) => m.id !== msgId) };
    try {
      await commit(next, "Message removed from this chat.", data);
    } catch {
      toast.show("Couldn’t save to Google Drive. Nothing changed.");
    }
  };

  if (load !== "ready" || !data || !review) {
    return (
      <main className="mx-auto max-w-[760px] px-4 pt-10 pb-16 sm:px-8 sm:pt-14">
        <BackLink />
        <div className="mt-6">
          {load === "loading" ? (
            <p className="inline-flex items-center gap-2 text-[16px] text-muted">
              <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
              Opening this client from your Google Drive…
            </p>
          ) : load === "off" ? (
            <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
              <DriveExplainer onConnect={() => connect(`/panel/c/${id}`)} />
            </div>
          ) : load === "missing" ? (
            <p className="text-[17px]">
              This client isn&rsquo;t in your Google Drive any more. It may have been deleted.
            </p>
          ) : (
            <div role="alert" className="space-y-3">
              <p className="text-[17px]">
                Google Drive didn&rsquo;t answer. Check your connection.
              </p>
              <Button onClick={() => window.location.reload()}>Try again</Button>
            </div>
          )}
        </div>
      </main>
    );
  }

  const combined = combine(data.messages);
  const count = data.messages.length;

  if (mode === "reply") {
    return (
      <>
        {failed ? (
          <p
            role="alert"
            className="mx-auto mt-6 max-w-[760px] rounded-md border border-danger px-4 py-3 text-[15px]"
          >
            Couldn&rsquo;t save to Google Drive. Your reply is still here; try again.
          </p>
        ) : null}
        <PasteScreen
          title="Paste their reply"
          label="Their reply"
          lede={`From ${data.name}. It joins their chat, and the brief is rebuilt from all their messages.`}
          text={reply}
          receivedOn={replyOn}
          onText={setReply}
          onReceivedOn={setReplyOn}
          onReview={() => void addReply()}
          onCancel={() => setMode("review")}
          busy={busy}
          aiNote="Saved to your Google Drive. We never keep a copy."
        />
      </>
    );
  }

  const top = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3">
        <div className="min-w-0">
          <BackLink />
          <p className="truncate text-[20px] font-semibold">{data.name}</p>
          <p className="text-[14px] text-muted">
            {count} {count === 1 ? "message" : "messages"} read together
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <MessagesDialog data={data} onRemove={removeMessage} />
          <Button variant="primary" onClick={() => setMode("reply")}>
            <Reply size={18} aria-hidden="true" />
            Add their reply
          </Button>
        </div>
      </div>
      {combined.left > 0 ? (
        <p
          role="status"
          className="rounded-lg border border-line-strong bg-surface px-4 py-2 text-[15px]"
        >
          Only the newest {combined.used} messages fit in one review (8,000 characters). The{" "}
          {combined.left} oldest {combined.left === 1 ? "is" : "are"} left out of the brief.
        </p>
      ) : null}
    </div>
  );

  return (
    <ReviewScreen
      key={`${count}:${review.original.length}:${review.meta.receivedOn ?? ""}`}
      review={review}
      plain={plain}
      onPlain={(v) => {
        setPlain(v);
        try {
          localStorage.setItem(PLAIN_KEY, v ? "1" : "0");
        } catch {
          // a setting only
        }
      }}
      top={top}
    />
  );
}

function BackLink() {
  return (
    <Link
      href="/panel/clients"
      className="inline-flex min-h-9 items-center gap-1.5 text-[14px] text-muted hover:text-ink"
    >
      <ArrowLeft size={16} aria-hidden="true" />
      All clients
    </Link>
  );
}

function MessagesDialog({ data, onRemove }: { data: ClientData; onRemove: (id: string) => void }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="secondary">
          <MessagesSquare size={18} aria-hidden="true" />
          Messages
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30" />
        <Dialog.Content className="fade-in fixed top-1/2 left-1/2 z-50 max-h-[88dvh] w-[min(94vw,620px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-xl bg-surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-[20px] font-semibold">
              Messages from {data.name}
            </Dialog.Title>
            <Dialog.Close
              className="-mt-2 -mr-2 inline-flex size-11 items-center justify-center rounded-md text-muted hover:text-ink"
              aria-label="Close"
            >
              <X size={20} />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-1 text-[15px] text-muted">
            Oldest first. The brief reads them all together.
          </Dialog.Description>
          <ol className="mt-4 space-y-3">
            {data.messages.map((m, i) => (
              <li key={m.id} className="rounded-lg border border-line bg-bg p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[14px] font-semibold">
                    {i === 0 ? "First message" : `Reply ${i}`}
                    <span className="font-normal text-muted">
                      {" · "}
                      {m.receivedOn
                        ? `got ${dateWords(m.receivedOn)}`
                        : `added ${dateWords(m.addedAt)}`}
                    </span>
                  </span>
                  {data.messages.length > 1 ? (
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        onClick={() => onRemove(m.id)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-[14px] text-muted hover:bg-paper hover:text-danger"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        Remove
                      </button>
                    </Dialog.Close>
                  ) : null}
                </div>
                <p className="mt-2 font-chat text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                  {m.text}
                </p>
              </li>
            ))}
          </ol>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
