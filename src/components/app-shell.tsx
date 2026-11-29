"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api-client";
import { ROLE_LABELS, isReviewer, type Role, type SessionView } from "@/lib/roles";
import { InviteBanner } from "./moderators";
import type { YearOfStudy } from "@/data/types";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  /** Null for staff who aren't scholars. */
  year: YearOfStudy | null;
  /** The role that applies in this session ("scholar" in the scholar view). */
  role: Role;
  /** The account's actual role. */
  accountRole: Role;
  /** Which sign-in page was used. */
  view: SessionView;
};

type Badges = { unreadUpdates: number; pendingReviews: number; pendingInvites: number };

const UserContext = createContext<CurrentUser | null>(null);
const BadgesContext = createContext<() => void>(() => {});

export function useCurrentUser(): CurrentUser {
  const user = use(UserContext);
  if (!user) throw new Error("useCurrentUser must be used inside AppShell");
  return user;
}

/** Call after something changes the nav counts (e.g. reading updates, reviewing). */
export function useRefreshBadges() {
  return use(BadgesContext);
}

export function AppShell({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [badges, setBadges] = useState<Badges>({ unreadUpdates: 0, pendingReviews: 0, pendingInvites: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    api<{ user: CurrentUser }>("/api/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => {});
  }, []);

  const refreshBadges = useCallback(() => {
    api<Badges>("/api/badges")
      .then(setBadges)
      .catch(() => {});
  }, []);

  // Refresh counts on every page change.
  useEffect(refreshBadges, [pathname, refreshBadges]);

  /**
   * Signs out and goes to a sign-in page (the current view's by default).
   * Uses a full page load rather than client navigation, because Next keeps
   * visited pages' state in the tab: the old sign-in form would come back stuck
   * on "Signing in…", and the previous user's pages would stay in memory.
   */
  const signOut = useCallback(
    async (to?: SessionView) => {
      await api("/api/auth/logout", { method: "POST" }).catch(() => {});
      window.location.replace((to ?? user?.view) === "moderator" ? "/login/moderator" : "/login");
    },
    [user?.view],
  );

  const reviewer = user ? isReviewer(user.role) : false;
  const moderatorView = user?.view === "moderator";
  // Accounts that can use both sign-in pages get a shortcut to the other one.
  const switchTo: SessionView | null = !user
    ? null
    : user.view === "scholar" && isReviewer(user.accountRole)
      ? "moderator"
      : user.view === "moderator" && user.year !== null
        ? "scholar"
        : null;
  const nav: { href: string; label: string; count?: number }[] = [
    { href: "/", label: "Guide" },
    { href: "/ask", label: "Ask TAISP Bot" },
    { href: "/community", label: "Community" },
    { href: "/contribute", label: "Contribute" },
    { href: "/updates", label: "Updates", count: badges.unreadUpdates },
    ...(reviewer
      ? [
          { href: "/review", label: "Review", count: badges.pendingReviews },
          { href: "/moderators", label: "Moderators" },
          { href: "/admin/audit", label: "Audit log" },
        ]
      : []),
  ];

  const roleLine = user ? [user.year ? `Year ${user.year}` : null, user.role !== "scholar" ? ROLE_LABELS[user.role] : null].filter(Boolean).join(" · ") : "";
  const switchLabel = switchTo === "moderator" ? "Switch to moderator view" : "Switch to scholar view";

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className={`${moderatorView ? "bg-slate-900" : "bg-taisp-blue"} text-white shadow-md`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex shrink-0 items-center gap-2 font-extrabold tracking-tight">
            <span className="rounded bg-taisp-gold px-2 py-0.5 text-taisp-blue-dark">TAISP</span>
            <span className="hidden sm:inline">Interactive Guide</span>
            {moderatorView && <span className="rounded border border-taisp-gold px-1.5 py-0.5 text-xs font-semibold text-taisp-gold">Moderator view</span>}
          </Link>

          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            {user && (
              <span className="text-right text-sm leading-tight">
                <span className="block font-semibold">{user.name}</span>
                <span className="block text-xs text-white/70">{roleLine}</span>
              </span>
            )}
            {switchTo && (
              <button
                onClick={() => signOut(switchTo)}
                className="rounded-md border border-taisp-gold/70 px-3 py-1.5 text-sm font-semibold text-taisp-gold hover:bg-white/10"
                title="Signs you out first"
              >
                {switchLabel}
              </button>
            )}
            <button onClick={() => signOut()} className="rounded-md border border-white/40 px-3 py-1.5 text-sm hover:bg-white/10">
              Sign out
            </button>
          </div>

          <button
            className="relative rounded-md border border-white/40 px-3 py-1.5 text-sm lg:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
          >
            Menu
            {badges.unreadUpdates + badges.pendingReviews + badges.pendingInvites > 0 && (
              <span className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full bg-taisp-gold" aria-label="New items" />
            )}
          </button>
        </div>

        {/* Desktop nav on its own row, so it never pushes the account buttons off the bar. */}
        <nav className="mx-auto hidden max-w-6xl flex-wrap items-center gap-1 px-4 pb-2 lg:flex" aria-label="Main">
          {nav.map((item) => (
            <NavLink key={item.href} href={item.href} active={pathname === item.href} count={item.count}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {menuOpen && (
          <nav className="border-t border-white/20 px-4 pb-3 lg:hidden" aria-label="Main">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center justify-between rounded px-2 py-2 ${pathname === item.href ? "bg-white/15 font-semibold" : ""}`}
              >
                {item.label}
                <CountBadge count={item.count} />
              </Link>
            ))}
            {switchTo && (
              <button onClick={() => signOut(switchTo)} className="block w-full rounded px-2 py-2 text-left">
                {switchLabel}
              </button>
            )}
            <button onClick={() => signOut()} className="block w-full rounded px-2 py-2 text-left">
              Sign out{user ? ` (${user.name})` : ""}
            </button>
          </nav>
        )}
      </header>

      {user && <InviteBanner pending={badges.pendingInvites} view={user.view} onChange={refreshBadges} onSwitchToModerator={() => signOut("moderator")} />}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {user ? (
          <UserContext value={user}>
            <BadgesContext value={refreshBadges}>{children}</BadgesContext>
          </UserContext>
        ) : (
          <p className="text-slate-500">Loading…</p>
        )}
      </main>

      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        Content from the TAISP Welcome Information Pack 2026 and TAISP contributors · Prototype with mock data
      </footer>
    </div>
  );
}

function CountBadge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-taisp-gold px-1.5 text-xs font-bold text-taisp-blue-dark">
      {count > 99 ? "99+" : count}
    </span>
  );
}

function NavLink({ href, active, count, children }: { href: string; active: boolean; count?: number; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`flex items-center rounded-md px-3 py-1.5 text-sm font-medium transition ${
        active ? "bg-white text-taisp-blue" : "text-white/90 hover:bg-white/10"
      }`}
    >
      {children}
      <CountBadge count={count} />
    </Link>
  );
}
