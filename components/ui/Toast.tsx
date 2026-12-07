"use client";
/*
 * One toast at a time, bottom of the screen, above the copy bar.
 * Undo toasts stay 6 seconds. Announced politely to screen readers.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

type ToastMsg = { id: number; text: string; undo?: () => void };
type Ctx = { show: (text: string, undo?: () => void) => void; root: boolean };

const ToastContext = createContext<Ctx>({ show: () => {}, root: false });
export const useToast = () => useContext(ToastContext);

/** Nested providers defer to the outer one, so only one toast shows at a time. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const outer = useContext(ToastContext);
  return outer.root ? <>{children}</> : <ToastRoot>{children}</ToastRoot>;
}

function ToastRoot({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState<ToastMsg | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((text: string, undo?: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    setMsg({ id: Date.now(), text, undo });
    timer.current = setTimeout(() => setMsg(null), 6000);
  }, []);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  const value = useMemo(() => ({ show, root: true }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4"
      >
        {msg ? (
          <div
            key={msg.id}
            className="fade-in pointer-events-auto flex max-w-xl items-center gap-4 rounded-md bg-ink px-4 py-2 text-[15px] text-white"
          >
            <span>{msg.text}</span>
            {msg.undo ? (
              <button
                type="button"
                className="min-h-11 rounded px-2 font-semibold underline underline-offset-4"
                onClick={() => {
                  msg.undo?.();
                  setMsg(null);
                }}
              >
                Undo
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}
