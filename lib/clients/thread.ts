/*
 * A saved client: a name and the messages they sent, oldest first. The brief
 * is never stored; it is rebuilt from all their messages together, so when a
 * reply answers a question, that item turns Confirmed.
 */
import { z } from "zod";
import { MAX_CHARS } from "@/engine/analyse";

export const MAX_MESSAGES = 50;
export const MAX_NAME = 80;
/** Between messages in the combined text: a blank line, like separate paragraphs. */
export const JOIN = "\n\n";

const day = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]);

export const MessageSchema = z.object({
  id: z.string().regex(/^[a-z0-9]{8,32}$/),
  text: z.string().min(1).max(MAX_CHARS),
  receivedOn: day,
  addedAt: z.string().max(40),
});
export type ClientMessage = z.infer<typeof MessageSchema>;

export const ClientSchema = z.object({
  v: z.literal(1),
  name: z.string().trim().min(1).max(MAX_NAME),
  createdAt: z.string().max(40),
  messages: z.array(MessageSchema).max(MAX_MESSAGES),
});
export type ClientData = z.infer<typeof ClientSchema>;

/** Lowercase letters and digits; safe in a URL path and a file name. */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => (b % 36).toString(36)).join("");
}

export function cleanName(name: string): string {
  return name.replace(/\s+/g, " ").trim().slice(0, MAX_NAME);
}

export function newClient(name: string, first: Omit<ClientMessage, "id" | "addedAt">): ClientData {
  const now = new Date().toISOString();
  return {
    v: 1,
    name: cleanName(name),
    createdAt: now,
    messages: [{ id: newId(), addedAt: now, ...first }],
  };
}

export function addMessage(c: ClientData, m: Omit<ClientMessage, "id" | "addedAt">): ClientData {
  const msg = { id: newId(), addedAt: new Date().toISOString(), ...m };
  return { ...c, messages: [...c.messages, msg].slice(-MAX_MESSAGES) };
}

/**
 * The text the brief is built from: every message, oldest first, as long as
 * it fits the reviewer's limit. If it doesn't, the oldest are left out and
 * `left` says how many. Relative dates ("next Friday") are read against the
 * first included message that has a received date.
 */
export function combine(messages: ClientMessage[]): {
  text: string;
  receivedOn: string;
  used: number;
  left: number;
} {
  const kept: ClientMessage[] = [];
  let size = 0;
  for (let i = messages.length - 1; i >= 0; i--) {
    const t = messages[i].text.trim();
    const add = t.length + (kept.length ? JOIN.length : 0);
    if (size + add > MAX_CHARS) break;
    kept.unshift({ ...messages[i], text: t });
    size += add;
  }
  return {
    text: kept.map((m) => m.text).join(JOIN),
    receivedOn: kept.find((m) => m.receivedOn)?.receivedOn ?? "",
    used: kept.length,
    left: messages.length - kept.length,
  };
}

/** Parse a file from Drive. Anything that isn't a valid client is ignored. */
export function parseClient(raw: unknown): ClientData | null {
  const r = ClientSchema.safeParse(raw);
  return r.success ? r.data : null;
}

/** Drive appProperties allow 124 bytes per key + value; keep names well inside. */
export function shortForIndex(name: string, maxBytes = 96): string {
  const enc = new TextEncoder();
  let out = "";
  for (const ch of name) {
    if (enc.encode(out + ch).length > maxBytes) return `${out}…`;
    out += ch;
  }
  return out;
}
