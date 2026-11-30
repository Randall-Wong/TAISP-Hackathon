"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { MODULE_PARTS, moduleSectionId, rows } from "@/lib/module-sections";
import { useCurrentUser } from "./app-shell";
import { DiffView } from "./diff-view";
import { api } from "@/lib/api-client";
import {
  FIELD_SCHEMAS,
  MAX_HEADING_LENGTH,
  MAX_NOTE_LENGTH,
  computeDiff,
  type FieldChange,
  type Fields,
  type SectionKind,
  type SectionView,
} from "@/lib/content-schema";
import { YEARS, type YearOfStudy } from "@/data/types";

const NEW_SECTION = "__new";

type Mode = "add" | "edit";

type OwnContribution = {
  id: string;
  action: Mode;
  year: YearOfStudy;
  sectionHeading: string;
  newSection: boolean;
  itemLabel: string;
  changes: FieldChange[];
  status: "pending" | "approved" | "rejected";
  reviewNote: string;
  createdAt: string;
  reviewedAt: string | null;
};

const dateFormat = new Intl.DateTimeFormat("en-SG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-taisp-blue focus:outline-none focus:ring-2 focus:ring-taisp-blue/20";

function emptyFields(kind: SectionKind): Fields {
  return Object.fromEntries(FIELD_SCHEMAS[kind].map((f) => [f.name, ""]));
}

export function Contribute() {
  const user = useCurrentUser();
  const params = useSearchParams();
  const semester = params.get("semester") ?? "";
  const moduleId = params.get("module") ?? "";
  const linkedYear = Number(semester[1]) as YearOfStudy;
  const linked = Boolean(moduleId && YEARS.includes(linkedYear));
  const [mode, setMode] = useState<Mode>(linked ? "edit" : "add");
  const [year, setYear] = useState<YearOfStudy>(linked ? linkedYear : user.year ?? 1);
  const [sectionsByYear, setSectionsByYear] = useState<Partial<Record<YearOfStudy, SectionView[]>>>({});
  const [sectionId, setSectionId] = useState(linked ? moduleSectionId(semester, moduleId) : "");
  const [newHeading, setNewHeading] = useState("");
  const [itemId, setItemId] = useState("");
  const [fields, setFields] = useState<Fields>({});
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [mine, setMine] = useState<OwnContribution[] | null>(null);

  const sections = sectionsByYear[year];

  useEffect(() => {
    if (sectionsByYear[year]) return;
    api<{ sections: SectionView[] }>(`/api/contributions/sections?year=${year}`)
      .then((d) => setSectionsByYear((s) => ({ ...s, [year]: d.sections })))
      .catch((e: Error) => setError(e.message));
  }, [year, sectionsByYear]);

  const loadMine = useCallback(() => {
    api<{ contributions: OwnContribution[] }>("/api/contributions")
      .then((d) => setMine(d.contributions))
      .catch(() => {});
  }, []);
  useEffect(loadMine, [loadMine]);

  const section = sections?.find((s) => s.id === sectionId);
  const item = section?.items.find((i) => i.id === itemId);
  const kind: SectionKind | null = sectionId === NEW_SECTION ? "custom" : (section?.kind ?? null);
  const formReady = kind !== null && (mode === "add" || item !== undefined);

  // Existing checklist groups, offered as suggestions.
  const categories = section?.kind === "checklist" ? [...new Set(section.items.map((i) => i.fields.category))] : [];

  const preview = formReady && kind ? computeDiff(kind, mode === "edit" ? item!.fields : null, trimmed(fields)) : [];

  function reset(nextMode = mode) {
    setSectionId("");
    setNewHeading("");
    setItemId("");
    setFields({});
    setNote("");
    setError(null);
    setMode(nextMode);
  }

  function chooseSection(id: string) {
    setSectionId(id);
    setItemId("");
    setError(null);
    const nextKind = id === NEW_SECTION ? "custom" : sections?.find((s) => s.id === id)?.kind;
    setFields(mode === "add" && nextKind ? emptyFields(nextKind) : {});
  }

  function chooseItem(id: string) {
    setItemId(id);
    setError(null);
    const chosen = section?.items.find((i) => i.id === id);
    setFields(chosen ? { ...chosen.fields } : {});
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      await api("/api/contributions", {
        method: "POST",
        body: {
          action: mode,
          year,
          sectionId: sectionId === NEW_SECTION ? null : sectionId,
          newSectionHeading: sectionId === NEW_SECTION ? newHeading : null,
          itemId: mode === "edit" ? itemId : null,
          fields,
          baseline: kind === "modulePage" ? item?.fields : undefined,
          note,
        },
      });
      setSuccess("Thanks! Your change has been sent to the TAISP moderators and Office for review. You'll see it under Updates once it's approved.");
      reset();
      loadMine();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't submit your change.");
    } finally {
      setBusy(false);
    }
  }

  const modulePages = sections?.filter((s) => s.kind === "modulePage") ?? [];
  const selectingModule = mode === "edit" && (sectionId === "modules" || section?.kind === "modulePage");
  const sectionChoices = sections?.filter((s) => s.kind !== "modulePage" && (mode !== "edit" || s.items.length > 0));
  const plannedIds = new Set(modulePages.map((s) => s.id.split(":")[2]));
  const unplanned = sections?.find((s) => s.id === "modules")?.items.filter((i) => !plannedIds.has(i.id)) ?? [];
  const visibleFields = kind ? FIELD_SCHEMAS[kind].filter((def) =>
    kind !== "modulePage" || MODULE_PARTS.find((part) => part.id === itemId)?.fields.includes(def.name)
  ) : [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-taisp-blue">Contribute</h1>
        <p className="text-sm text-slate-600">
          Help keep the guide up to date. Every change is reviewed by the TAISP moderators and TAISP Office before it goes live.
          Reviewers can see that you submitted it; once approved, the change is shown to everyone without your name.
        </p>
      </div>

      {success && (
        <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {success}
        </p>
      )}

      <form onSubmit={submit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1" role="radiogroup" aria-label="What do you want to do?">
          {(["add", "edit"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => reset(m)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${mode === m ? "bg-white text-taisp-blue shadow" : "text-slate-600"}`}
            >
              {m === "add" ? "Add new information" : "Change existing information"}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
          <div>
            <label htmlFor="c-year" className="mb-1 block text-sm font-semibold">
              Year
            </label>
            <select
              id="c-year"
              value={year}
              onChange={(e) => {
                setYear(Number(e.target.value) as YearOfStudy);
                reset();
              }}
              className={inputClass}
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  Year {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="c-section" className="mb-1 block text-sm font-semibold">
              Section
            </label>
            <select id="c-section" value={selectingModule ? "modules" : sectionId} onChange={(e) => chooseSection(e.target.value)} className={inputClass} disabled={!sections}>
              <option value="">{sections ? "Choose a section…" : "Loading…"}</option>
              {sectionChoices?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.heading} ({s.items.length})
                </option>
              ))}
              {mode === "add" && <option value={NEW_SECTION}>+ Create a new section</option>}
            </select>
            {mode === "edit" && sectionChoices?.length === 0 && (
              <p className="mt-1 text-sm text-slate-500">Year {year} has nothing to change yet. Try adding information instead.</p>
            )}
          </div>
        </div>

        {sectionId === NEW_SECTION && (
          <div>
            <label htmlFor="c-heading" className="mb-1 block text-sm font-semibold">
              New section heading
            </label>
            <input
              id="c-heading"
              value={newHeading}
              onChange={(e) => setNewHeading(e.target.value)}
              maxLength={MAX_HEADING_LENGTH}
              required
              placeholder="e.g. Food on campus"
              className={inputClass}
            />
          </div>
        )}

        {selectingModule && (
          <div>
            <label htmlFor="c-module" className="mb-1 block text-sm font-semibold">Module and semester</label>
            <select id="c-module" className={inputClass} value={section?.kind === "modulePage" ? sectionId : itemId} onChange={(e) => {
              if (e.target.value.startsWith("module:")) chooseSection(e.target.value);
              else {
                setSectionId("modules");
                setItemId(e.target.value);
                setFields(unplanned.find((i) => i.id === e.target.value)?.fields ?? {});
              }
            }}>
              <option value="">Choose a module…</option>
              {modulePages.map((s) => <option key={s.id} value={s.id}>{s.heading}</option>)}
              {unplanned.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
            </select>
          </div>
        )}

        {mode === "edit" && section && (!selectingModule || section.kind === "modulePage") && (
          <div>
            <label htmlFor="c-item" className="mb-1 block text-sm font-semibold">
              {kind === "modulePage" ? "Which part of the module page?" : "Item to change"}
            </label>
            <select id="c-item" value={itemId} onChange={(e) => chooseItem(e.target.value)} className={inputClass}>
              <option value="">Choose an item…</option>
              {section.items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.label}
                </option>
              ))}
            </select>
            {section.kind === "faqs" && <p className="mt-1 text-xs text-slate-500">FAQs can appear in more than one year; your change applies everywhere it appears.</p>}
          </div>
        )}

        {formReady && kind && (
          <fieldset className="space-y-4 border-t border-slate-200 pt-4">
            <legend className="sr-only">Details</legend>
            {visibleFields.map((def) => {
              const id = `c-f-${def.name}`;
              const value = fields[def.name] ?? "";
              const set = (v: string) => setFields((f) => ({ ...f, [def.name]: v }));
              if (kind === "modulePage" && (def.name === "components" || def.name === "links")) {
                const headings = def.name === "links" ? ["Link text", "URL"] : ["Component", "Weight (%)", "Details"];
                const entries = rows(value);
                const save = (next: string[][]) => set(next.map((row) => row.join("\t")).join("\n"));
                return (
                  <fieldset key={def.name} className="space-y-2">
                    <legend className="font-semibold">{def.label}</legend>
                    {entries.map((row, index) => (
                      <div key={index} className="grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
                        {headings.map((label, column) => (
                          <label key={label} className="text-sm">{label}
                            <input className={inputClass} value={row[column] ?? ""} required={column === 0 || def.name === "links"}
                              type={label === "URL" ? "url" : label === "Weight (%)" ? "number" : "text"} min={0} max={100} step="any"
                              onChange={(e) => {
                                const updated = [...row];
                                updated[column] = e.target.value.replaceAll("\t", " ");
                                save(entries.map((entry, i) => i === index ? updated : entry));
                              }} />
                          </label>
                        ))}
                        <button type="button" className="text-left text-sm underline" onClick={() => save(entries.filter((_, i) => i !== index))}>Remove row {index + 1}</button>
                      </div>
                    ))}
                    <button type="button" className="text-sm font-semibold text-taisp-blue underline" onClick={() => save([...entries, headings.map(() => "")])}>
                      {def.name === "links" ? "Add resource link" : "Add assessment component"}
                    </button>
                  </fieldset>
                );
              }
              return (
                <div key={def.name}>
                  <label htmlFor={id} className="mb-1 block text-sm font-semibold">
                    {def.label}
                    {!def.required && <span className="font-normal text-slate-500"> (optional)</span>}
                  </label>
                  {def.type === "textarea" || def.type === "list" ? (
                    <textarea id={id} value={value} onChange={(e) => set(e.target.value)} maxLength={def.max} required={def.required} rows={def.type === "list" ? 3 : 4} className={inputClass} />
                  ) : (
                    <input
                      id={id}
                      type={def.type === "url" ? "url" : "text"}
                      value={value}
                      onChange={(e) => set(e.target.value)}
                      maxLength={def.max}
                      required={def.required}
                      list={def.name === "category" && categories.length ? "c-categories" : undefined}
                      className={inputClass}
                    />
                  )}
                  {def.help && <p className="mt-1 text-xs text-slate-500">{def.help}</p>}
                </div>
              );
            })}
            {categories.length > 0 && (
              <datalist id="c-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            )}

            <div>
              <label htmlFor="c-note" className="mb-1 block text-sm font-semibold">
                Note for reviewers <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <textarea
                id="c-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={MAX_NOTE_LENGTH}
                rows={2}
                placeholder="Why this change? Where did the information come from?"
                className={inputClass}
              />
            </div>

            <div>
              <h2 className="mb-2 text-sm font-semibold">Preview of your change</h2>
              <DiffView changes={preview} isNew={mode === "add"} />
            </div>
          </fieldset>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || !formReady || (mode === "edit" && preview.length === 0)}
          className="w-full rounded-lg bg-taisp-blue px-4 py-2.5 font-semibold text-white hover:bg-taisp-blue-dark disabled:opacity-50"
        >
          {busy ? "Submitting…" : "Submit for review"}
        </button>
      </form>

      <section>
        <h2 className="mb-3 text-lg font-bold text-taisp-blue">My submissions</h2>
        {!mine && <p className="text-sm text-slate-500">Loading…</p>}
        {mine?.length === 0 && <p className="rounded-xl bg-white p-4 text-sm text-slate-600 ring-1 ring-slate-200">You haven&apos;t submitted anything yet.</p>}
        <ul className="space-y-3">
          {mine?.map((c) => (
            <li key={c.id} className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <StatusBadge status={c.status} />
                <span className="text-slate-500">Submitted {dateFormat.format(new Date(c.createdAt))}</span>
              </div>
              <p className="mt-1 font-semibold">
                {c.action === "add" ? "Add" : "Change"}: {c.itemLabel}
              </p>
              <p className="text-sm text-slate-600">
                Year {c.year} › {c.sectionHeading}
                {c.newSection && " (new section)"}
              </p>
              {c.reviewNote && <p className="mt-2 rounded bg-slate-50 px-3 py-2 text-sm">Reviewer note: {c.reviewNote}</p>}
              <details className="mt-2">
                <summary className="cursor-pointer text-sm font-medium text-taisp-blue">Show changes</summary>
                <div className="mt-2">
                  <DiffView changes={c.changes} isNew={c.action === "add"} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function StatusBadge({ status }: { status: "pending" | "approved" | "rejected" }) {
  const styles = {
    pending: "bg-amber-100 text-amber-800",
    approved: "bg-emerald-100 text-emerald-800",
    rejected: "bg-red-100 text-red-800",
  };
  const labels = { pending: "Awaiting review", approved: "Approved", rejected: "Not approved" };
  return <span className={`rounded px-2 py-0.5 font-semibold ${styles[status]}`}>{labels[status]}</span>;
}

function trimmed(fields: Fields): Fields {
  return Object.fromEntries(
    Object.entries(fields).map(([k, v]) => [
      k,
      v
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .join("\n"),
    ]),
  );
}
