"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api-client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api("/api/auth/login", { method: "POST", body: { email, password } });
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  return (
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
          placeholder="name@e.ntu.edu.sg"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-taisp-blue focus:outline-none focus:ring-2 focus:ring-taisp-blue/20"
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
          className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-taisp-blue focus:outline-none focus:ring-2 focus:ring-taisp-blue/20"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-lg bg-taisp-blue px-4 py-2.5 font-semibold text-white hover:bg-taisp-blue-dark disabled:opacity-60"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>

      <div className="rounded-lg bg-taisp-gold-soft px-3 py-2 text-xs leading-relaxed text-slate-700">
        <p className="font-semibold">Prototype: demo accounts only</p>
        <p>Don&apos;t enter your real NTU password. Try:</p>
        <ul className="mt-1 font-mono">
          <li>alex.tan@e.ntu.edu.sg (Year 1)</li>
          <li>priya.raman@e.ntu.edu.sg (Year 3)</li>
          <li>taisp.committee@e.ntu.edu.sg (Moderator)</li>
        </ul>
        <p className="mt-1">
          Password: <span className="font-mono">taisp-demo-2026</span>
        </p>
      </div>
    </form>
  );
}
