"use client";
/* All saved clients: open one, rename it, or delete it (undoable). */
import { ArrowRight, FilePlus2, LoaderCircle, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { store } from "@/lib/clients/store";
import { cleanName, type ClientData } from "@/lib/clients/thread";
import { Button, buttonClass } from "../ui/Button";
import { useToast } from "../ui/Toast";
import { useClients } from "./ClientsProvider";
import { DriveExplainer, dateWords } from "./DriveNote";

export function ClientList() {
  const { status, clients, connect, refresh, touch } = useClients();
  const toast = useToast();
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  const rename = async (id: string) => {
    const name = cleanName(draft);
    if (!name) return;
    setBusyId(id);
    setFailed(null);
    try {
      const before = await store.get(id);
      if (!before) throw new Error("gone");
      const after: ClientData = { ...before, name };
      await store.update(id, after);
      touch(id, after);
      setRenaming(null);
      toast.show(`Renamed to ${name}.`, async () => {
        await store.update(id, before).catch(() => {});
        touch(id, before);
      });
    } catch {
      setFailed("Couldn’t rename in Google Drive. Nothing changed.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string, name: string) => {
    setBusyId(id);
    setFailed(null);
    try {
      // Drive can't trash files in an app's folder, so keep a copy to undo with.
      const before = await store.get(id);
      await store.remove(id);
      touch(id, null);
      toast.show(
        `Deleted ${name}.`,
        before
          ? async () => {
              const newId = await store.create(before).catch(() => null);
              if (newId) touch(newId, before);
            }
          : undefined,
      );
    } catch {
      setFailed("Couldn’t delete from Google Drive. Nothing changed.");
      void refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="mx-auto max-w-[760px] px-4 pt-10 pb-16 sm:px-8 sm:pt-14">
      <h1 className="display text-[36px] sm:text-[42px]">Clients</h1>
      <p className="mt-3 text-[16px] text-muted">
        Each client keeps their messages together. Add their reply and the brief is rebuilt from
        everything they&rsquo;ve said.
      </p>

      <div className="mt-8">
        {status === "loading" ? (
          <p className="inline-flex items-center gap-2 text-[16px] text-muted">
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
            Opening your Google Drive…
          </p>
        ) : status === "off" ? (
          <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
            <DriveExplainer onConnect={() => connect("/panel/clients")} />
          </div>
        ) : status === "error" ? (
          <div role="alert" className="space-y-3 rounded-xl border border-danger p-5">
            <p className="text-[16px]">Google Drive didn&rsquo;t answer. Check your connection.</p>
            <Button onClick={() => void refresh()}>Try again</Button>
          </div>
        ) : clients.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-6">
            <p className="text-[17px] font-semibold">No clients yet</p>
            <p className="mt-1 text-[15px] text-muted">
              Review a client&rsquo;s message, then choose <strong>Save to client</strong>.
            </p>
            <Link href="/panel" className={`${buttonClass("primary")} mt-4`}>
              <FilePlus2 size={18} aria-hidden="true" />
              New review
            </Link>
          </div>
        ) : (
          <>
            {failed ? (
              <p role="alert" className="mb-3 text-[15px] text-danger">
                {failed}
              </p>
            ) : null}
            <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
              {clients.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 sm:px-5"
                >
                  {renaming === c.id ? (
                    <form
                      className="flex w-full flex-wrap items-center gap-2 py-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void rename(c.id);
                      }}
                    >
                      <label htmlFor={`rn-${c.id}`} className="sr-only">
                        New name for {c.name}
                      </label>
                      <input
                        id={`rn-${c.id}`}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        maxLength={80}
                        autoFocus
                        className="min-h-11 min-w-0 flex-1 rounded-lg border border-line-strong bg-bg px-3 text-[16px]"
                      />
                      <Button variant="secondary" type="button" onClick={() => setRenaming(null)}>
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        type="submit"
                        disabled={busyId === c.id || !cleanName(draft)}
                      >
                        Save
                      </Button>
                    </form>
                  ) : (
                    <>
                      <Link
                        href={`/panel/c/${c.id}`}
                        className="group flex min-h-14 min-w-0 flex-1 items-center gap-3"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[17px] font-semibold group-hover:underline group-hover:underline-offset-4">
                            {c.name}
                          </span>
                          <span className="block text-[14px] text-muted">
                            {c.count} {c.count === 1 ? "message" : "messages"}
                            {dateWords(c.updatedAt) ? ` · updated ${dateWords(c.updatedAt)}` : ""}
                          </span>
                        </span>
                        <ArrowRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
                      </Link>
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setRenaming(c.id);
                            setDraft(c.name);
                          }}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-[14px] text-muted hover:bg-paper hover:text-ink"
                        >
                          <Pencil size={16} aria-hidden="true" />
                          Rename
                        </button>
                        <button
                          type="button"
                          disabled={busyId === c.id}
                          onClick={() => void remove(c.id, c.name)}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-[14px] text-muted hover:bg-paper hover:text-danger"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[14px] text-muted">
              Saved in a private BriefReady folder in your Google Drive.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
