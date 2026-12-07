"use client";
/*
 * "Save to client" on a new review: keep this message in a client's chat in
 * the user's Google Drive, new client or existing. Undoable from the toast.
 */
import { ArrowRight, Check, FolderPlus, LoaderCircle, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useEffect, useId, useState } from "react";
import { store } from "@/lib/clients/store";
import { addMessage, cleanName, newClient, type ClientData } from "@/lib/clients/thread";
import { Button } from "../ui/Button";
import { useToast } from "../ui/Toast";
import { useClients } from "./ClientsProvider";
import { DriveExplainer, dateWords } from "./DriveNote";

/** Survives the trip to Google and back in this tab only; read once, then deleted. */
export const PENDING_KEY = "briefready:pending-save";

export function SaveToClient({
  text,
  receivedOn,
  defaultOpen = false,
}: {
  text: string;
  receivedOn: string;
  defaultOpen?: boolean;
}) {
  const { status, clients, connect, refresh, touch } = useClients();
  const toast = useToast();
  const [open, setOpen] = useState(defaultOpen);
  const [choice, setChoice] = useState<string>("new");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState<{ id: string; name: string } | null>(null);
  const ids = { name: useId(), list: useId() };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (defaultOpen) setOpen(true);
  }, [defaultOpen]);

  const goConnect = () => {
    try {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify({ text, receivedOn }));
    } catch {
      // private mode: they'll paste again after connecting
    }
    connect("/panel");
  };

  const canSave = choice === "new" ? cleanName(name).length > 0 : true;

  const save = async () => {
    if (!canSave || busy) return;
    setBusy(true);
    setFailed(false);
    const msg = { text, receivedOn };
    try {
      if (choice === "new") {
        const data = newClient(name, msg);
        const id = await store.create(data);
        touch(id, data);
        setSaved({ id, name: data.name });
        toast.show(`Saved to ${data.name}.`, async () => {
          await store.remove(id).catch(() => {});
          touch(id, null);
          setSaved(null);
        });
      } else {
        const before = await store.get(choice);
        if (!before) throw new Error("gone");
        const after: ClientData = addMessage(before, msg);
        await store.update(choice, after);
        touch(choice, after);
        setSaved({ id: choice, name: after.name });
        toast.show(`Added to ${after.name}’s chat.`, async () => {
          await store.update(choice, before).catch(() => {});
          touch(choice, before);
          setSaved(null);
        });
      }
      setOpen(false);
    } catch {
      setFailed(true);
      void refresh();
    } finally {
      setBusy(false);
    }
  };

  if (saved) {
    return (
      <p className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-line bg-surface px-4 py-3 text-[15px]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-ok">
          <Check size={17} strokeWidth={2.5} aria-hidden="true" />
          Saved
        </span>
        <span className="min-w-0 flex-1">to {saved.name}, in your Google Drive.</span>
        <Link
          href={`/panel/c/${saved.id}`}
          className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4"
        >
          Open their chat
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </p>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Dialog.Trigger asChild>
          <Button variant="secondary">
            <FolderPlus size={18} aria-hidden="true" />
            Save to client
          </Button>
        </Dialog.Trigger>
        <span className="text-[15px] text-muted">Keep this chat, and add their reply later.</span>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30" />
        <Dialog.Content className="fade-in fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[min(94vw,480px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-xl bg-surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-[20px] font-semibold">Save to client</Dialog.Title>
            <Dialog.Close
              className="-mt-2 -mr-2 inline-flex size-11 items-center justify-center rounded-md text-muted hover:text-ink"
              aria-label="Close"
            >
              <X size={20} />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Choose a client to keep this message with, or add a new one.
          </Dialog.Description>

          <div className="mt-4">
            {status === "loading" ? (
              <p className="inline-flex items-center gap-2 text-[15px] text-muted">
                <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                Opening your Google Drive…
              </p>
            ) : status === "off" ? (
              <DriveExplainer onConnect={goConnect} />
            ) : status === "error" ? (
              <div className="space-y-3">
                <p className="text-[15px]">
                  Google Drive didn&rsquo;t answer. Your review is still here.
                </p>
                <Button onClick={() => void refresh()}>Try again</Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void save();
                }}
                className="space-y-4"
              >
                <fieldset>
                  <legend id={ids.list} className="text-[15px] font-semibold">
                    Which client?
                  </legend>
                  <div className="mt-2 max-h-[46dvh] space-y-1 overflow-auto">
                    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-3 hover:bg-paper has-checked:bg-paper">
                      <input
                        type="radio"
                        name="client"
                        value="new"
                        checked={choice === "new"}
                        onChange={() => setChoice("new")}
                        className="size-4 accent-[var(--ink)]"
                      />
                      <span className="font-semibold">New client</span>
                    </label>
                    {choice === "new" ? (
                      <div className="px-3 pb-2">
                        <label htmlFor={ids.name} className="sr-only">
                          Client name
                        </label>
                        <input
                          id={ids.name}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          maxLength={80}
                          autoFocus
                          autoComplete="off"
                          placeholder="Client name, e.g. Riya’s Bakery"
                          className="min-h-12 w-full rounded-lg border border-line-strong bg-bg px-3 text-[16px]"
                        />
                      </div>
                    ) : null}
                    {clients.map((c) => (
                      <label
                        key={c.id}
                        className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-3 hover:bg-paper has-checked:bg-paper"
                      >
                        <input
                          type="radio"
                          name="client"
                          value={c.id}
                          checked={choice === c.id}
                          onChange={() => setChoice(c.id)}
                          className="size-4 accent-[var(--ink)]"
                        />
                        <span className="min-w-0 flex-1 truncate">{c.name}</span>
                        <span className="shrink-0 text-[14px] text-muted">
                          {c.count} {c.count === 1 ? "message" : "messages"}
                          {dateWords(c.updatedAt) ? ` · ${dateWords(c.updatedAt)}` : ""}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                {failed ? (
                  <p role="alert" className="text-[15px] text-danger">
                    Couldn&rsquo;t save to Google Drive. Nothing changed; try again.
                  </p>
                ) : null}
                <div className="flex justify-end gap-2">
                  <Dialog.Close asChild>
                    <Button variant="secondary">Cancel</Button>
                  </Dialog.Close>
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={!canSave || busy}
                    aria-busy={busy}
                  >
                    {busy ? (
                      <>
                        <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                        Saving…
                      </>
                    ) : (
                      "Save"
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
