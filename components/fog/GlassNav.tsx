"use client";
/*
 * A floating glass pill, centred at the top (design.md §4, Nav). It firms up
 * once you scroll past 80px. On a phone: the name, "Try it free" and a Menu
 * button that opens a full-height glass sheet (a modal <dialog>, so focus
 * stays inside and Escape closes it).
 */
import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/site/Wordmark";
import s from "./nav.module.css";

const LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#privacy", label: "Privacy" },
  { href: "#pricing", label: "Pricing" },
];

export function GlassNav({ signedIn }: { signedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", on, { passive: true });
    const first = requestAnimationFrame(on);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", on);
    };
  }, []);

  const account = signedIn
    ? { href: "/panel", label: "Your panel" }
    : { href: "/login", label: "Sign in" };
  const cta = signedIn
    ? { href: "/panel", label: "Open panel" }
    : { href: "/app", label: "Try it free" };

  return (
    <header className={s.bar} data-scrolled={scrolled ? "" : undefined}>
      <div className={s.pill}>
        <Wordmark className={s.mark} />
        <nav aria-label="Main" className={s.links}>
          {LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className={s.end}>
          <Link href={account.href} className={s.signin}>
            {account.label}
          </Link>
          <Link href={cta.href} className={s.cta}>
            {cta.label}
            <ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className={s.menuBtn}
            aria-haspopup="dialog"
            onClick={() => sheet.current?.showModal()}
          >
            <Menu size={20} strokeWidth={2.25} aria-hidden="true" />
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>

      <dialog
        ref={sheet}
        className={s.sheet}
        aria-label="Menu"
        onClick={(e) => {
          // A click on the backdrop (the dialog itself, not its content) closes it.
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className={s.sheetInner}>
          <div className={s.sheetTop}>
            <Wordmark />
            <button type="button" className={s.menuBtn} onClick={() => sheet.current?.close()}>
              <X size={20} strokeWidth={2.25} aria-hidden="true" />
              <span className="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Menu" className={s.sheetLinks}>
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={() => sheet.current?.close()}>
                {l.label}
              </a>
            ))}
            <Link href={account.href}>{account.label}</Link>
          </nav>
          <Link href={cta.href} className={`${s.cta} ${s.sheetCta}`}>
            {cta.label}
            <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        </div>
      </dialog>
    </header>
  );
}
