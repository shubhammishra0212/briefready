"use client";
import { FilePlus2, LogOut, PenLine, SlidersHorizontal, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClients } from "../clients/ClientsProvider";
import { Wordmark } from "../site/Wordmark";

const ITEMS = [
  { href: "/panel", label: "New review", short: "New", icon: FilePlus2 },
  { href: "/panel/clients", label: "Clients", short: "Clients", icon: UsersRound },
  { href: "/panel/check", label: "Check a brief", short: "Check", icon: PenLine },
  { href: "/panel/settings", label: "Settings", short: "Settings", icon: SlidersHorizontal },
  { href: "/panel/account", label: "Account", short: "Account", icon: UserRound },
];

export function initials(name: string) {
  const parts = name
    .replace(/@.*/, "")
    .split(/[\s._-]+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-ink font-serif font-semibold text-white"
    >
      {initials(name)}
    </span>
  );
}

export function SignOutButton({ className = "" }: { className?: string }) {
  return (
    <form action="/api/auth/signout" method="post">
      <button
        type="submit"
        className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] text-muted hover:bg-paper hover:text-ink ${className}`}
      >
        <LogOut size={18} aria-hidden="true" />
        Sign out
      </button>
    </form>
  );
}

const isActive = (path: string, href: string) =>
  path === href || (href === "/panel/clients" && path.startsWith("/panel/c/"));

/** The newest clients under "Clients" in the sidebar, so switching is one click. */
function RecentClients({ path }: { path: string }) {
  const { status, clients } = useClients();
  if (status !== "on" || clients.length === 0) return null;
  return (
    <ul
      aria-label="Recent clients"
      className="mt-1 mb-2 ml-[22px] space-y-0.5 border-l border-line pl-3"
    >
      {clients.slice(0, 8).map((c) => {
        const href = `/panel/c/${c.id}`;
        const active = path === href;
        return (
          <li key={c.id}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-10 items-center rounded-md px-2 text-[14px] ${
                active
                  ? "bg-paper font-semibold text-ink"
                  : "text-muted hover:bg-paper hover:text-ink"
              }`}
            >
              <span className="truncate">{c.name}</span>
            </Link>
          </li>
        );
      })}
      {clients.length > 8 ? (
        <li>
          <Link
            href="/panel/clients"
            className="flex min-h-10 items-center px-2 text-[14px] text-muted underline underline-offset-4 hover:text-ink"
          >
            All {clients.length} clients
          </Link>
        </li>
      ) : null}
    </ul>
  );
}

export function PanelNav({ name, email }: { name: string; email: string }) {
  const path = usePathname();
  return (
    <>
      {/* Desktop: sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface px-4 py-4 lg:flex">
        <div className="px-2">
          <Wordmark href="/" />
        </div>
        <nav aria-label="Panel" className="mt-8 space-y-1">
          {ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(path, href);
            return (
              <div key={href}>
                <Link
                  href={href}
                  aria-current={path === href ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] ${
                    active
                      ? "bg-paper font-semibold text-ink"
                      : "text-muted hover:bg-paper hover:text-ink"
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </Link>
                {href === "/panel/clients" ? <RecentClients path={path} /> : null}
              </div>
            );
          })}
        </nav>
        <div className="mt-auto space-y-2 border-t border-line pt-4">
          <Link
            href="/panel/account"
            className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-paper"
          >
            <Avatar name={name} />
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold">{name}</span>
              <span className="block truncate text-[14px] text-muted">{email}</span>
            </span>
          </Link>
          <SignOutButton />
        </div>
      </aside>

      {/* Phone and tablet: top bar + tabs */}
      <header className="border-b border-line bg-surface lg:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Wordmark href="/" />
          <Link
            href="/panel/account"
            aria-label={`Account: ${name}`}
            className="flex size-11 items-center justify-center rounded-full"
          >
            <Avatar name={name} size={34} />
          </Link>
        </div>
        <nav aria-label="Panel" className="grid grid-cols-4 gap-1 px-2 pb-2">
          {ITEMS.map(({ href, label, short, icon: Icon }) => {
            const active = isActive(path, href);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={path === href ? "page" : undefined}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-[13px] whitespace-nowrap ${
                  active ? "bg-paper font-semibold text-ink" : "text-muted"
                }`}
              >
                <Icon size={18} aria-hidden="true" />
                {short}
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}

/** Title bar at the top of each panel page. */
export function PanelTop({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="hidden h-16 items-center justify-between border-b border-line bg-surface px-8 lg:flex">
      <p className="text-[15px] font-semibold">{title}</p>
      <div className="flex items-center">{children}</div>
    </div>
  );
}
