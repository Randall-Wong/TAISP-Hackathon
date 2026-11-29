"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api-client";
import type { SessionView } from "@/lib/roles";

const DEMO_ACCOUNTS: Record<SessionView, string[]> = {
  scholar: ["alex.tan@e.ntu.edu.sg (Year 1)", "sam.lee@e.ntu.edu.sg (Year 2)", "priya.raman@e.ntu.edu.sg (Year 3)", "taisp.committee@e.ntu.edu.sg (Year 4, also a moderator)"],
  moderator: ["taisp.committee@e.ntu.edu.sg (Moderator)", "taisp.office@ntu.edu.sg (TAISP Office)"],
};

export function LoginForm({ view }: { view: SessionView }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const moderator = view === "moderator";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api("/api/auth/login", { method: "POST", body: { email, password, view } });
      router.replace(moderator ? "/review" : "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  const inputClass = `w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 ${
    moderator ? "focus:border-taisp-gold focus:ring-taisp-gold/30" : "focus:border-taisp-blue focus:ring-taisp-blue/20"
  }`;

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-xl">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-semibold">
            NTU email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            required
            placeholder={moderator ? "name@ntu.edu.sg" : "name@e.ntu.edu.sg"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-semibold">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
          {moderator && <p className="mt-1 text-xs text-slate-500">Same email and password as your scholar account, if you have one.</p>}
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className={`w-full rounded-lg px-4 py-2.5 font-semibold disabled:opacity-60 ${
            moderator ? "bg-taisp-gold text-slate-900 hover:brightness-95" : "bg-taisp-blue text-white hover:bg-taisp-blue-dark"
          }`}
        >
          {busy ? "Signing in…" : moderator ? "Sign in as moderator" : "Sign in"}
        </button>

        <div className="rounded-lg bg-taisp-gold-soft px-3 py-2 text-xs leading-relaxed text-slate-700">
          <p className="font-semibold">Prototype: demo accounts only</p>
          <p>Don&apos;t enter your real NTU password. Try:</p>
          <ul className="mt-1 font-mono">
            {DEMO_ACCOUNTS[view].map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <p className="mt-1">
            Password: <span className="font-mono">taisp-demo-2026</span>
          </p>
        </div>
      </form>

      <p className="text-center text-sm text-white/80">
        {moderator ? (
          <>
            Not a moderator?{" "}
            <Link href="/login" className="font-semibold text-taisp-gold underline underline-offset-2">
              Scholar sign-in
            </Link>
          </>
        ) : (
          <>
            Moderator or TAISP Office?{" "}
            <Link href="/login/moderator" className="font-semibold text-taisp-gold underline underline-offset-2">
              Moderator sign-in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
