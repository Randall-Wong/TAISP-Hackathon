"use client";

import { useEffect, useState } from "react";
import { useCurrentUser } from "./app-shell";
import { api } from "@/lib/api-client";

type Entry = {
  id: string;
  action: "question.create" | "answer.create";
  userId: string;
  userEmail: string;
  targetId: string;
  excerpt: string;
  createdAt: string;
};

const dateFormat = new Intl.DateTimeFormat("en-SG", { dateStyle: "medium", timeStyle: "short" });

export function AuditLog() {
  const user = useCurrentUser();
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user.role !== "moderator") return;
    api<{ entries: Entry[] }>("/api/admin/audit-log")
      .then((d) => setEntries(d.entries))
      .catch((e: Error) => setError(e.message));
  }, [user.role]);

  if (user.role !== "moderator") {
    return <p className="rounded-lg bg-white p-6 text-slate-600 ring-1 ring-slate-200">Only moderators can view the audit log.</p>;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-taisp-blue">Community audit log</h1>
        <p className="text-sm text-slate-600">Who asked and answered each anonymous post. Use only to investigate abuse.</p>
      </div>
      {error && <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
      {!entries && !error && <p className="text-slate-500">Loading…</p>}
      {entries && (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Content</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500">{dateFormat.format(new Date(e.createdAt))}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${e.action === "question.create" ? "bg-blue-50 text-taisp-blue" : "bg-taisp-gold-soft text-taisp-blue-dark"}`}>
                      {e.action === "question.create" ? "Asked" : "Answered"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="block">{e.userEmail}</span>
                    <span className="block font-mono text-xs text-slate-400">{e.userId}</span>
                  </td>
                  <td className="min-w-64 px-4 py-3 text-slate-700">{e.excerpt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
