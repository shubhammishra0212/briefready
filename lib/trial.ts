/*
 * Free reviews without an account. Only a number is kept, in this browser's
 * localStorage ("briefready:free-reviews"); never any text. It is a soft
 * limit: the server's own rate limits are what protect the AI step.
 */
export const FREE_REVIEWS = 3;
const KEY = "briefready:free-reviews";
const listeners = new Set<() => void>();

export function subscribeTrial(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => e.key === KEY && fn();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function freeUsed(): number {
  try {
    const n = Number(window.localStorage.getItem(KEY) ?? "0");
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

export function countFreeReview() {
  try {
    window.localStorage.setItem(KEY, String(freeUsed() + 1));
  } catch {
    // storage blocked: the count simply doesn't persist
  }
  listeners.forEach((l) => l());
}
