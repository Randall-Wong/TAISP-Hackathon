"use client";

import { useCallback, useEffect, useState } from "react";
import { useCurrentUser, useRefreshBadges } from "./app-shell";
import { StatusBadge } from "./contribute";
import { DiffView } from "./diff-view";
import { api } from "@/lib/api-client";
import type { FieldChange } from "@/lib/content-schema";
import { ROLE_LABELS, isReviewer, type Role } from "@/lib/roles";
import type { YearOfStudy } from "@/data/types";

type Person = { id: string; name: string; email: string; year: YearOfStudy | null; role: Role } | null;

type ReviewItem = {
  id: string;
  action: "add" | "edit";
  year: YearOfStudy;
  sectionHeading: string;
  newSection: boolean;
  itemLabel: string;
  note: string;
  status: "pending" | "approved" | "rejected";
  reviewNote: string;
  createdAt: string;
  reviewedAt: string | null;
  submitter: Person;
  reviewer: Person;
  changes: FieldChange[];
  stale: boolean;
  missing: boolean;
  ownSubmission: boolean;
};

const dateFormat = new Intl.DateTimeFormat("en-SG", { dateStyle: "medium", timeStyle: "short" });

function personLine(p: Person) {
  if (!p) return "Unknown user";
  const extra = [p.year ? `Year ${p.year}` : null, p.role !== "scholar" ? ROLE_LABELS[p.role] : null].filter(Boolean).join(", ");
  return `${p.name} (${p.email})${extra ? ` · ${extra}` : ""}`;
}

export function ReviewQueue() {
  const user = useCurrentUser();
  const refreshBadges = useRefreshBadges();
  const [items, setItems] = useState<ReviewItem[] | null>(null);
  const [tab, setTab] = useState<"pending" | "reviewed">("pending");
  const [error, setError] = useState<string | null>(null);
  const allowed = isReviewer(user.role);

  const load = useCallback(() => {
    api<{ contributions: ReviewItem[] }>("/api/review/contributions")
      .then((d) => setItems(d.contributions))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if (allowed) load();
  }, [allowed, load]);

  if (!allowed) {
    return <p className="rounded-lg bg-white p-6 text-slate-600 ring-1 ring-slate-200">Only moderators and the TAISP Office can review contributions.</p>;
  }

  const pending = items?.filter((i) => i.status === "pending") ?? [];
  const reviewed = items?.filter((i) => i.status !== "pending") ?? [];
  const shown = tab === "pending" ? pending : reviewed;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-taisp-blue">Review contributions</h1>
        <p className="text-sm text-slate-600">
          Approved changes go live for everyone and appear in Updates without the contributor&apos;s name. Contributor identities are for review and abuse
          prevention only. You can&apos;t review your own contributions.
        </p>
      </div>

      <div className="flex gap-2" role="tablist">
        {(["pending", "reviewed"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${tab === t ? "bg-taisp-blue text-white" : "bg-white text-taisp-blue ring-1 ring-slate-200"}`}
          >
            {t === "pending" ? `Pending (${pending.length})` : `Reviewed (${reviewed.length})`}
          </button>
        ))}
      </div>

      {error && <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
      {!items && !error && <p className="text-slate-500">Loading…</p>}
      {items && shown.length === 0 && (
        <p className="rounded-xl bg-white p-6 text-center text-slate-600 ring-1 ring-slate-200">
          {tab === "pending" ? "Nothing waiting for review." : "Nothing reviewed yet."}
        </p>
      )}

      <ul className="space-y-4">
        {shown.map((item) => (
          <ReviewCard
            key={item.id}
            item={item}
            onDone={() => {
              load();
              refreshBadges();
            }}
          />
        ))}
      </ul>
    </div>
  );
}

function ReviewCard({ item, onDone }: { item: ReviewItem; onDone: () => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function decide(decision: "approve" | "reject") {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/review/contributions/${item.id}`, { method: "POST", body: { decision, note } });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save your decision.");
      setBusy(false);
    }
  }

  return (
    <li className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
        <StatusBadge status={item.status} />
        <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold">{item.newSection ? "New section" : item.action === "add" ? "Add" : "Edit"}</span>
        <span className="text-slate-500">Submitted {dateFormat.format(new Date(item.createdAt))}</span>
      </div>
      <p className="font-semibold">{item.itemLabel}</p>
      <p className="text-sm text-slate-600">
        Year {item.year} › {item.sectionHeading}
      </p>

      <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
        <p>
          <span className="font-semibold">Submitted by:</span> {personLine(item.submitter)}
        </p>
        {item.note && (
          <p className="mt-1">
            <span className="font-semibold">Their note:</span> {item.note}
          </p>
        )}
      </div>

      {item.stale && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          This item has changed since the contribution was submitted. The comparison below is against the current version; approving will replace it.
        </p>
      )}
      {item.missing && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">The item no longer exists, so this change can&apos;t be approved. Reject it instead.</p>
      )}

      <div className="mt-3">
        <h3 className="mb-2 text-sm font-semibold">{item.status === "pending" ? "Changes vs. the live guide" : "Changes"}</h3>
        <DiffView changes={item.changes} isNew={item.action === "add"} />
      </div>

      {item.status === "pending" && item.ownSubmission ? (
        <p className="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">
          You submitted this, so you can&apos;t approve or reject it. Another moderator or the TAISP Office has to review it.
        </p>
      ) : item.status === "pending" ? (
        <div className="mt-4 space-y-2">
          <label htmlFor={`note-${item.id}`} className="block text-sm font-semibold">
            Note to contributor <span className="font-normal text-slate-500">(optional, shown to them)</span>
          </label>
          <textarea
            id={`note-${item.id}`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            rows={2}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-taisp-blue focus:outline-none focus:ring-2 focus:ring-taisp-blue/20"
          />
          {error && <p className="text-sm text-red-700">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => decide("approve")}
              disabled={busy || item.missing}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              Approve and publish
            </button>
            <button onClick={() => decide("reject")} disabled={busy} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-300 disabled:opacity-50">
              Reject
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-600">
          {item.status === "approved" ? "Approved" : "Rejected"} by {personLine(item.reviewer)}
          {item.reviewedAt && ` on ${dateFormat.format(new Date(item.reviewedAt))}`}
          {item.reviewNote && ` · Note: ${item.reviewNote}`}
        </p>
      )}
    </li>
  );
}
