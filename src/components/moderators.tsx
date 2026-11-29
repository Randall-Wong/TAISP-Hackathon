"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useCurrentUser } from "./app-shell";
import { api } from "@/lib/api-client";
import { ROLE_LABELS, isReviewer, type Role, type SessionView } from "@/lib/roles";
import type { YearOfStudy } from "@/data/types";

type Person = { id: string; name: string; email: string; year: YearOfStudy | null; role: Role };

type Invite = {
  id: string;
  email: string;
  status: "pending" | "accepted" | "declined" | "revoked";
  createdAt: string;
  respondedAt: string | null;
  invitee: Person | null;
  invitedBy: Person | null;
};

const dateFormat = new Intl.DateTimeFormat("en-SG", { dateStyle: "medium" });

const STATUS_STYLES: Record<Invite["status"], string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-emerald-100 text-emerald-800",
  declined: "bg-slate-200 text-slate-700",
  revoked: "bg-slate-200 text-slate-700",
};

const STATUS_LABELS: Record<Invite["status"], string> = {
  pending: "Pending",
  accepted: "Accepted",
  declined: "Declined",
  revoked: "Withdrawn",
};

/** Moderator view: who the moderators are, and inviting more. */
export function Moderators() {
  const user = useCurrentUser();
  const allowed = isReviewer(user.role);
  const [moderators, setModerators] = useState<Person[] | null>(null);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(() => {
    api<{ moderators: Person[]; invites: Invite[] }>("/api/moderators")
      .then((d) => {
        setModerators(d.moderators);
        setInvites(d.invites);
      })
      .catch((e: Error) => setLoadError(e.message));
  }, []);

  useEffect(() => {
    if (allowed) load();
  }, [allowed, load]);

  if (!allowed) {
    return <p className="rounded-lg bg-white p-6 text-slate-600 ring-1 ring-slate-200">Sign in with the moderator sign-in to manage moderators.</p>;
  }

  async function invite(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await api("/api/moderators/invites", { method: "POST", body: { email } });
      setMessage({ ok: true, text: `Invitation sent to ${email.trim()}. They'll see it next time they open the app.` });
      setEmail("");
      load();
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : "Couldn't send the invitation." });
    } finally {
      setBusy(false);
    }
  }

  async function revoke(id: string) {
    setMessage(null);
    try {
      await api(`/api/moderators/invites/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : "Couldn't withdraw the invitation." });
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-taisp-blue">Moderators</h1>
        <p className="text-sm text-slate-600">Moderators review contributions and can see the audit log. Invite TAISP scholars to help.</p>
      </div>

      <form onSubmit={invite} className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-bold">Invite a moderator</h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="invite-email" className="sr-only">
            NTU email
          </label>
          <input
            id="invite-email"
            type="email"
            required
            placeholder="name@e.ntu.edu.sg"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:border-taisp-blue focus:outline-none focus:ring-2 focus:ring-taisp-blue/20"
          />
          <button type="submit" disabled={busy} className="rounded-lg bg-taisp-blue px-4 py-2 font-semibold text-white hover:bg-taisp-blue-dark disabled:opacity-60">
            {busy ? "Sending…" : "Send invitation"}
          </button>
        </div>
        <p className="text-xs text-slate-500">
          They need a TAISP account with that email. They accept the invitation in the app, then use the moderator sign-in with their usual password.
        </p>
        {message && (
          <p role="status" className={`rounded-lg px-3 py-2 text-sm ${message.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>
            {message.text}
          </p>
        )}
      </form>

      {loadError && <p className="rounded-lg bg-red-50 p-4 text-red-700">{loadError}</p>}
      {!moderators && !loadError && <p className="text-slate-500">Loading…</p>}

      {moderators && (
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-3 font-bold">Current moderators ({moderators.length})</h2>
          <ul className="divide-y divide-slate-100">
            {moderators.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span>
                  <span className="font-semibold">{m.name}</span>
                  {m.id === user.id && <span className="text-slate-500"> (you)</span>}
                  <span className="block text-slate-500">{m.email}</span>
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold">
                  {ROLE_LABELS[m.role]}
                  {m.year ? ` · Year ${m.year}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {moderators && (
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-3 font-bold">Invitations</h2>
          {invites.length === 0 ? (
            <p className="text-sm text-slate-500">No invitations yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {invites.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span>
                    <span className="font-semibold">{i.invitee?.name ?? i.email}</span>
                    <span className="block text-slate-500">
                      {i.email} · invited by {i.invitedBy?.name ?? "unknown"} on {dateFormat.format(new Date(i.createdAt))}
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[i.status]}`}>{STATUS_LABELS[i.status]}</span>
                    {i.status === "pending" && (
                      <button onClick={() => revoke(i.id)} className="text-xs font-semibold text-red-700 underline underline-offset-2">
                        Withdraw
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

type MyInvite = { id: string; createdAt: string; invitedBy: string };

type InviteBannerProps = {
  /** Pending invitations for this account, from the nav badges. */
  pending: number;
  view: SessionView;
  onChange: () => void;
  onSwitchToModerator: () => void;
};

/** Shown to an invited account in either view until they answer. */
export function InviteBanner({ pending, view, onChange, onSwitchToModerator }: InviteBannerProps) {
  const [invite, setInvite] = useState<MyInvite | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (pending === 0) return;
    api<{ invites: MyInvite[] }>("/api/invites")
      .then((d) => setInvite(d.invites[0] ?? null))
      .catch(() => {});
  }, [pending]);

  async function respond(decision: "accept" | "decline") {
    if (!invite) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/api/invites/${invite.id}`, { method: "POST", body: { decision } });
      if (decision === "accept") setAccepted(true);
      else setInvite(null);
      onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save your answer.");
    } finally {
      setBusy(false);
    }
  }

  if (!invite && !accepted) return null;

  return (
    <div className="border-b border-taisp-gold bg-taisp-gold-soft">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
        {accepted ? (
          <>
            <p>
              <span className="font-semibold">You&apos;re now a TAISP moderator.</span>{" "}
              {view === "scholar" ? "Use the moderator sign-in (same email and password) to review contributions." : "Sign in again to use your new access."}
            </p>
            <button onClick={onSwitchToModerator} className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white">
              Go to moderator sign-in
            </button>
          </>
        ) : (
          invite && (
            <>
              <p>
                <span className="font-semibold">{invite.invitedBy} invited you to be a TAISP moderator.</span> Moderators review contributions to the guide
                and can see who posted what, to deal with abuse.
              </p>
              <span className="flex gap-2">
                <button
                  onClick={() => respond("accept")}
                  disabled={busy}
                  className="rounded-lg bg-taisp-blue px-3 py-1.5 font-semibold text-white disabled:opacity-60"
                >
                  Accept
                </button>
                <button onClick={() => respond("decline")} disabled={busy} className="rounded-lg bg-white px-3 py-1.5 font-semibold ring-1 ring-slate-300 disabled:opacity-60">
                  Decline
                </button>
              </span>
            </>
          )
        )}
        {error && <p className="w-full text-red-700">{error}</p>}
      </div>
    </div>
  );
}
