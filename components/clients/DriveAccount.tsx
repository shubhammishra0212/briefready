"use client";
/* Account page: is Google Drive connected, and the two ways to take it back. */
import { CircleCheck, CircleMinus, HardDrive, LoaderCircle, Trash2, Unplug } from "lucide-react";
import { AlertDialog } from "radix-ui";
import { useState } from "react";
import { store } from "@/lib/clients/store";
import { Button } from "../ui/Button";
import { useToast } from "../ui/Toast";
import { useClients } from "./ClientsProvider";

export function DriveAccount() {
  const { status, clients, connect, disconnect, refresh } = useClients();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const deleteAll = async () => {
    setBusy(true);
    let left = 0;
    for (const c of clients) {
      await store.remove(c.id).catch(() => {
        left += 1;
      });
    }
    await refresh();
    setBusy(false);
    toast.show(
      left
        ? `${left} couldn’t be deleted. Try again.`
        : "All saved clients deleted from your Google Drive.",
    );
  };

  return (
    <div className="rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-5 sm:px-6">
        <HardDrive size={20} aria-hidden="true" />
        <span className="text-[17px] font-semibold">Google Drive</span>
        {status === "loading" ? (
          <span className="inline-flex items-center gap-1.5 text-[15px] text-muted">
            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
            Checking
          </span>
        ) : status === "on" ? (
          <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-ok">
            <CircleCheck size={16} aria-hidden="true" />
            Connected · {clients.length} {clients.length === 1 ? "client" : "clients"} saved
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[15px] text-muted">
            <CircleMinus size={16} aria-hidden="true" />
            Not connected
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line px-5 py-4 sm:px-6">
        {status === "on" ? (
          <>
            <AlertDialog.Root>
              <AlertDialog.Trigger asChild>
                <Button variant="secondary" disabled={busy || clients.length === 0}>
                  <Trash2 size={17} aria-hidden="true" />
                  {busy ? "Deleting…" : "Delete all saved clients"}
                </Button>
              </AlertDialog.Trigger>
              <AlertDialog.Portal>
                <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/30" />
                <AlertDialog.Content className="fade-in fixed top-1/2 left-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 -translate-y-1/2 rounded-md bg-surface p-5">
                  <AlertDialog.Title className="text-[19px] font-semibold">
                    Delete all {clients.length} saved clients?
                  </AlertDialog.Title>
                  <AlertDialog.Description className="mt-2 text-[15px] text-muted">
                    Every client and their messages are deleted from your Google Drive. This
                    can&rsquo;t be undone.
                  </AlertDialog.Description>
                  <div className="mt-5 flex justify-end gap-2">
                    <AlertDialog.Cancel asChild>
                      <Button variant="secondary">Keep them</Button>
                    </AlertDialog.Cancel>
                    <AlertDialog.Action asChild>
                      <Button variant="primary" onClick={() => void deleteAll()}>
                        Delete all
                      </Button>
                    </AlertDialog.Action>
                  </div>
                </AlertDialog.Content>
              </AlertDialog.Portal>
            </AlertDialog.Root>
            <Button
              variant="secondary"
              onClick={() =>
                void disconnect().then(() =>
                  toast.show(
                    "Disconnected. Your saved clients stay in your Drive until you delete them.",
                  ),
                )
              }
            >
              <Unplug size={17} aria-hidden="true" />
              Disconnect
            </Button>
          </>
        ) : status === "off" ? (
          <Button variant="secondary" onClick={() => connect("/panel/account")}>
            <HardDrive size={17} aria-hidden="true" />
            Connect Google Drive
          </Button>
        ) : null}
      </div>
    </div>
  );
}
