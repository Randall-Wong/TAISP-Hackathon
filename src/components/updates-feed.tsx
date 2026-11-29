"use client";

import { useEffect, useState } from "react";
import { useRefreshBadges } from "./app-shell";
import { DiffView } from "./diff-view";
import { api } from "@/lib/api-client";
import type { FieldChange } from "@/lib/content-schema";
import { YEARS, type YearOfStudy } from "@/data/types";

type Update = {
  id: string;
  action: "added" | "edited";
  year: YearOfStudy;
  sectionHeading: string;
  newSection: boolean;
  itemLabel: string;
  changes: FieldChange[];
  publishedAt: string;
  unread: boolean;
};

const dateFormat = new Intl.DateTimeFormat("en-SG", { dateStyle: "medium", timeStyle: "short" });

export function UpdatesFeed() {
  const refreshBadges = useRefreshBadges();
  const [updates, setUpdates] = useState<Update[] | null>(null);
  const [filter, setFilter] = useState<YearOfStudy | "all">("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ updates: Update[] }>("/api/updates")
      .then((d) => {
        setUpdates(d.updates);
        // Opening this page marks everything as read (the "New" tags stay until you leave).
        return api("/api/updates/seen", { method: "POST" }).then(refreshBadges);
      })
      .catch((e: Error) => setError(e.message));
  }, [refreshBadges]);

  const shown = updates?.filter((u) => filter === "all" || u.year === filter) ?? [];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-taisp-blue">Updates &amp; notifications</h1>
        <p className="text-sm text-slate-600">Every approved change to the guide: what changed and where. Contributors stay anonymous.</p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by year">
        {(["all", ...YEARS] as const).map((y) => (
          <button
            key={y}
            onClick={() => setFilter(y)}
            aria-pressed={filter === y}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filter === y ? "bg-taisp-blue text-white" : "bg-white text-taisp-blue ring-1 ring-slate-200"}`}
          >
            {y === "all" ? "All years" : `Year ${y}`}
          </button>
        ))}
      </div>

      {error && <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
      {!updates && !error && <p className="text-slate-500">Loading updates…</p>}
      {updates && shown.length === 0 && (
        <p className="rounded-xl bg-white p-6 text-center text-slate-600 ring-1 ring-slate-200">No updates yet. Approved changes to the guide will appear here.</p>
      )}

      <ul className="space-y-4">
        {shown.map((u) => (
          <li key={u.id} className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ${u.unread ? "ring-taisp-gold" : "ring-slate-200"}`}>
            <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
              {u.unread && <span className="rounded bg-taisp-gold px-2 py-0.5 font-bold text-taisp-blue-dark">New</span>}
              <span className={`rounded px-2 py-0.5 font-semibold ${u.action === "added" ? "bg-emerald-100 text-emerald-800" : "bg-blue-50 text-taisp-blue"}`}>
                {u.newSection ? "New section" : u.action === "added" ? "Added" : "Edited"}
              </span>
              <time dateTime={u.publishedAt} className="text-slate-500">
                {dateFormat.format(new Date(u.publishedAt))}
              </time>
            </div>
            <p className="font-semibold">{u.itemLabel}</p>
            <p className="mb-3 text-sm text-slate-600">
              Guide › Year {u.year} › {u.sectionHeading}
            </p>
            <DiffView changes={u.changes} isNew={u.action === "added"} />
            <p className="mt-2 text-xs text-slate-500">Contributed by a TAISP member · Approved by TAISP reviewers</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
