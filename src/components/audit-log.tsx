"use client";

import { useEffect, useState } from "react";
import { useCurrentUser } from "./app-shell";
import { api } from "@/lib/api-client";
import { isReviewer } from "@/lib/roles";

type Entry = {
  id: string;
  action: keyof typeof ACTIONS;
  userId: string;
  userEmail: string;
  targetId: string;
  excerpt: string;
  createdAt: string;
};

const ACTIONS = {
  "question.create": { label: "Asked", style: "bg-blue-50 text-taisp-blue" },
  "answer.create": { label: "Answered", style: "bg-taisp-gold-soft text-taisp-blue-dark" },
  "contribution.submit": { label: "Contributed", style: "bg-violet-50 text-violet-800" },
  "contribution.approve": { label: "Approved", style: "bg-emerald-100 text-emerald-800" },
  "contribution.reject": { label: "Rejected", style: "bg-red-100 text-red-800" },
  "moderator.invite": { label: "Invited moderator", style: "bg-slate-800 text-white" },
  "moderator.invite.revoke": { label: "Withdrew invite", style: "bg-slate-200 text-slate-800" },
  "moderator.invite.accept": { label: "Became moderator", style: "bg-emerald-100 text-emerald-800" },
  "moderator.invite.decline": { label: "Declined invite", style: "bg-slate-200 text-slate-800" },
};

const dateFormat = new Intl.DateTimeFormat("en-SG", { dateStyle: "medium", timeStyle: "short" });

export function AuditLog() {
  const user = useCurrentUser();
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isReviewer(user.role)) return;
    api<{ entries: Entry[] }>("/api/admin/audit-log")
      .then((d) => setEntries(d.entries))
      .catch((e: Error) => setError(e.message));
  }, [user.role]);

  if (!isReviewer(user.role)) {
    return <p className="rounded-lg bg-white p-6 text-slate-600 ring-1 ring-slate-200">Only moderators and the TAISP Office can view the audit log.</p>;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-taisp-blue">Audit log</h1>
        <p className="text-sm text-slate-600">Who asked, answered, contributed, reviewed and invited moderators. Use only to investigate abuse.</p>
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
                    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${ACTIONS[e.action]?.style ?? "bg-slate-100"}`}>{ACTIONS[e.action]?.label ?? e.action}</span>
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
