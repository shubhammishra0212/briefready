"use client";
/*
 * The signed-in user's saved clients, shared by the sidebar and the pages.
 * Loaded from their Google Drive in the browser; see lib/clients/store.ts.
 */
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  fakeConnect,
  forgetToken,
  store,
  usingFake,
  type ClientSummary,
} from "@/lib/clients/store";
import type { ClientData } from "@/lib/clients/thread";
import { useToast } from "../ui/Toast";

export type DriveStatus = "loading" | "off" | "on" | "error";

type Ctx = {
  status: DriveStatus;
  clients: ClientSummary[];
  refresh: () => Promise<void>;
  /** Go to Google to allow Drive, then come back to `next`. */
  connect: (next: string) => void;
  disconnect: () => Promise<void>;
  /** Keep the list in step after a save, without asking Drive again. */
  touch: (id: string, data: ClientData | null) => void;
};

const ClientsContext = createContext<Ctx | null>(null);

export function useClients(): Ctx {
  const c = useContext(ClientsContext);
  if (!c) throw new Error("useClients outside ClientsProvider");
  return c;
}

const DRIVE_WORDS: Record<string, string> = {
  connected: "Google Drive connected. Your clients are saved there.",
  cancelled: "Google Drive wasn’t connected. Nothing changed.",
  failed: "Google Drive couldn’t be connected. Try again.",
  setup: "Saving to Google Drive isn’t set up on this site yet.",
};

export function ClientsProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<DriveStatus>("loading");
  const [clients, setClients] = useState<ClientSummary[]>([]);
  const toast = useToast();
  const params = useSearchParams();
  const path = usePathname();
  const router = useRouter();

  const refresh = useCallback(async () => {
    try {
      const list = await store.list();
      if (list === null) {
        setStatus("off");
        setClients([]);
      } else {
        setClients(list);
        setStatus("on");
      }
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  // Coming back from Google: say what happened once, then tidy the address.
  const driveParam = params.get("drive");
  const told = useRef<string | null>(null);
  useEffect(() => {
    if (!driveParam || told.current === driveParam) return;
    told.current = driveParam;
    const words = DRIVE_WORDS[driveParam];
    if (words) toast.show(words);
    router.replace(path, { scroll: false });
  }, [driveParam, path, router, toast]);

  const connect = useCallback(
    (next: string) => {
      if (usingFake) {
        fakeConnect(true);
        void refresh().then(() => router.replace(`${next}?drive=connected`));
        return;
      }
      // A full page load: Google's consent screen, then our API route, not a Next page.
      window.location.assign(
        new URL(`/api/drive/connect?next=${encodeURIComponent(next)}`, window.location.origin),
      );
    },
    [refresh, router],
  );

  const disconnect = useCallback(async () => {
    if (usingFake) fakeConnect(false);
    else await fetch("/api/drive/disconnect", { method: "POST" });
    forgetToken();
    setClients([]);
    setStatus("off");
  }, []);

  const touch = useCallback((id: string, data: ClientData | null) => {
    setClients((list) => {
      const rest = list.filter((c) => c.id !== id);
      if (!data) return rest;
      return [
        { id, name: data.name, count: data.messages.length, updatedAt: new Date().toISOString() },
        ...rest,
      ];
    });
  }, []);

  return (
    <ClientsContext.Provider value={{ status, clients, refresh, connect, disconnect, touch }}>
      {children}
    </ClientsContext.Provider>
  );
}
