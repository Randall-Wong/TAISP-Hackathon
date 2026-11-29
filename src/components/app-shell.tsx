"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api-client";
import type { YearOfStudy } from "@/data/types";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  year: YearOfStudy;
  role: "scholar" | "moderator";
};

const UserContext = createContext<CurrentUser | null>(null);

export function useCurrentUser(): CurrentUser {
  const user = use(UserContext);
  if (!user) throw new Error("useCurrentUser must be used inside AppShell");
  return user;
}

export function AppShell({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    api<{ user: CurrentUser }>("/api/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => {});
  }, []);

  async function signOut() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/login");
  }

  const nav = [
    { href: "/", label: "Guide" },
    { href: "/ask", label: "Ask TAISP Bot" },
    { href: "/community", label: "Community" },
    ...(user?.role === "moderator" ? [{ href: "/admin/audit", label: "Audit log" }] : []),
  ];

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="bg-taisp-blue text-white shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
            <span className="rounded bg-taisp-gold px-2 py-0.5 text-taisp-blue-dark">TAISP</span>
            <span className="hidden sm:inline">Interactive Guide</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {nav.map((item) => (
              <NavLink key={item.href} href={item.href} active={pathname === item.href}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {user && (
              <span className="text-right text-sm leading-tight">
                <span className="block font-semibold">{user.name}</span>
                <span className="block text-xs text-white/70">
                  Year {user.year}
                  {user.role === "moderator" ? " · Moderator" : ""}
                </span>
              </span>
            )}
            <button onClick={signOut} className="rounded-md border border-white/40 px-3 py-1.5 text-sm hover:bg-white/10">
              Sign out
            </button>
          </div>

          <button
            className="rounded-md border border-white/40 px-3 py-1.5 text-sm md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
          >
            Menu
          </button>
        </div>

        {menuOpen && (
          <nav className="border-t border-white/20 px-4 pb-3 md:hidden" aria-label="Main">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`block rounded px-2 py-2 ${pathname === item.href ? "bg-white/15 font-semibold" : ""}`}
              >
                {item.label}
              </Link>
            ))}
            <button onClick={signOut} className="mt-1 block w-full rounded px-2 py-2 text-left">
              Sign out{user ? ` (${user.name})` : ""}
            </button>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {user ? <UserContext value={user}>{children}</UserContext> : <p className="text-slate-500">Loading…</p>}
      </main>

      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        Content from the TAISP Welcome Information Pack 2026 · Prototype with mock data
      </footer>
    </div>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
        active ? "bg-white text-taisp-blue" : "text-white/90 hover:bg-white/10"
      }`}
    >
      {children}
    </Link>
  );
}
