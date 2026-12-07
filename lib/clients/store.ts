/*
 * Saved clients, read and written by the browser straight to BriefReady's own
 * hidden folder in the user's Google Drive (appDataFolder). Our server only
 * hands out a short-lived access token (/api/drive/token); it never sees a
 * client's name or messages.
 *
 * One JSON file per client. The list uses the file's appProperties (name,
 * message count, last update) so opening the panel doesn't download every
 * client's messages.
 *
 * Local development can use a stand-in kept in this browser's localStorage
 * (NEXT_PUBLIC_FAKE_DRIVE=1, development builds only) so the screens can be
 * checked without Google.
 */
import { parseClient, shortForIndex, type ClientData } from "./thread";

export type ClientSummary = { id: string; name: string; count: number; updatedAt: string };
export type Store = {
  /** null: Drive isn't connected (yet). */
  list(): Promise<ClientSummary[] | null>;
  get(id: string): Promise<ClientData | null>;
  create(data: ClientData): Promise<string>;
  update(id: string, data: ClientData): Promise<void>;
  remove(id: string): Promise<void>;
};

export class DriveNotConnected extends Error {}

const API = "https://www.googleapis.com/drive/v3/files";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";

let cached: { token: string; expiresAt: number } | null = null;

/** A Drive access token, or null if the user hasn't connected Drive. */
export async function accessToken(force = false): Promise<string | null> {
  if (!force && cached && cached.expiresAt - Date.now() > 60_000) return cached.token;
  const res = await fetch("/api/drive/token", { method: "POST" });
  if (!res.ok) return null;
  const body = (await res.json()) as {
    connected?: boolean;
    accessToken?: string;
    expiresAt?: number;
  };
  if (!body.connected || !body.accessToken) {
    cached = null;
    return null;
  }
  cached = { token: body.accessToken, expiresAt: body.expiresAt ?? Date.now() + 30 * 60_000 };
  return cached.token;
}

export function forgetToken() {
  cached = null;
}

async function drive(url: string, init: RequestInit = {}): Promise<Response> {
  for (const force of [false, true]) {
    const token = await accessToken(force);
    if (!token) throw new DriveNotConnected();
    const res = await fetch(url, {
      ...init,
      headers: { ...(init.headers ?? {}), Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.status === 401 && !force) continue;
    if (!res.ok && res.status !== 404) throw new Error(`Drive ${res.status}`);
    return res;
  }
  throw new DriveNotConnected();
}

function props(data: ClientData) {
  return {
    n: shortForIndex(data.name),
    c: String(data.messages.length),
    u: new Date().toISOString(),
  };
}

function multipart(meta: object, data: ClientData) {
  const boundary = `briefready${Math.random().toString(36).slice(2)}`;
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(data)}\r\n` +
    `--${boundary}--`;
  return { body, type: `multipart/related; boundary=${boundary}` };
}

export const driveStore: Store = {
  async list() {
    try {
      const out: ClientSummary[] = [];
      let page = "";
      do {
        const q = new URLSearchParams({
          spaces: "appDataFolder",
          fields: "nextPageToken,files(id,appProperties,modifiedTime)",
          pageSize: "1000",
          q: "name contains 'client-'",
        });
        if (page) q.set("pageToken", page);
        const res = await drive(`${API}?${q}`);
        const body = (await res.json()) as {
          nextPageToken?: string;
          files?: { id: string; modifiedTime?: string; appProperties?: Record<string, string> }[];
        };
        for (const f of body.files ?? []) {
          const p = f.appProperties ?? {};
          out.push({
            id: f.id,
            name: p.n || "Untitled client",
            count: Number(p.c) || 0,
            updatedAt: p.u || f.modifiedTime || "",
          });
        }
        page = body.nextPageToken ?? "";
      } while (page);
      return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch (e) {
      if (e instanceof DriveNotConnected) return null;
      throw e;
    }
  },
  async get(id) {
    const res = await drive(`${API}/${encodeURIComponent(id)}?alt=media`);
    if (res.status === 404) return null;
    return parseClient(await res.json().catch(() => null));
  },
  async create(data) {
    const { body, type } = multipart(
      {
        name: `client-${Date.now()}.json`,
        parents: ["appDataFolder"],
        mimeType: "application/json",
        appProperties: props(data),
      },
      data,
    );
    const res = await drive(`${UPLOAD}?uploadType=multipart&fields=id`, {
      method: "POST",
      headers: { "Content-Type": type },
      body,
    });
    return ((await res.json()) as { id: string }).id;
  },
  async update(id, data) {
    const { body, type } = multipart({ appProperties: props(data) }, data);
    const res = await drive(`${UPLOAD}/${encodeURIComponent(id)}?uploadType=multipart&fields=id`, {
      method: "PATCH",
      headers: { "Content-Type": type },
      body,
    });
    if (res.status === 404) throw new Error("This client is no longer in your Drive.");
  },
  async remove(id) {
    await drive(`${API}/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
};

/* ---------- Development stand-in (never in production builds) ---------- */

const FAKE_KEY = "briefready:dev-fake-drive";
type FakeDb = { connected: boolean; files: Record<string, { data: ClientData; u: string }> };
function fakeRead(): FakeDb {
  try {
    return JSON.parse(localStorage.getItem(FAKE_KEY) ?? "") as FakeDb;
  } catch {
    return { connected: false, files: {} };
  }
}
function fakeWrite(db: FakeDb) {
  localStorage.setItem(FAKE_KEY, JSON.stringify(db));
}
export function fakeConnect(on: boolean) {
  fakeWrite({ ...fakeRead(), connected: on });
}

const fakeStore: Store = {
  async list() {
    const db = fakeRead();
    if (!db.connected) return null;
    return Object.entries(db.files)
      .map(([id, f]) => ({ id, name: f.data.name, count: f.data.messages.length, updatedAt: f.u }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async get(id) {
    const f = fakeRead().files[id];
    return f ? parseClient(structuredClone(f.data)) : null;
  },
  async create(data) {
    const db = fakeRead();
    if (!db.connected) throw new DriveNotConnected();
    const id = `fake${Math.random().toString(36).slice(2, 12)}`;
    db.files[id] = { data, u: new Date().toISOString() };
    fakeWrite(db);
    return id;
  },
  async update(id, data) {
    const db = fakeRead();
    if (!db.files[id]) throw new Error("This client is no longer in your Drive.");
    db.files[id] = { data, u: new Date().toISOString() };
    fakeWrite(db);
  },
  async remove(id) {
    const db = fakeRead();
    delete db.files[id];
    fakeWrite(db);
  },
};

export const usingFake =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_FAKE_DRIVE === "1";

export const store: Store = usingFake ? fakeStore : driveStore;
