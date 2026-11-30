import type { FieldChange } from "@/lib/content-schema";

/** Field-by-field before/after. For new items only the new values are shown. */
export function DiffView({ changes, isNew }: { changes: FieldChange[]; isNew: boolean }) {
  if (changes.length === 0) return <p className="text-sm text-slate-500">No changes.</p>;

  return (
    <dl className="divide-y divide-slate-100 rounded-xl text-sm ring-1 ring-slate-200">
      {changes.map((c) => (
        <div key={c.field} className="grid gap-1 p-3 sm:grid-cols-[9rem_1fr] sm:gap-3">
          <dt className="font-semibold text-slate-600">{c.label}</dt>
          <dd className="space-y-1">
            {!isNew && (
              <p className="whitespace-pre-line rounded bg-red-50 px-2 py-1 text-red-800">
                <span className="sr-only">Before: </span>
                <span aria-hidden className="mr-1 font-mono font-bold">−</span>
                {c.before ? <del>{c.before}</del> : <em className="text-red-400">(empty)</em>}
              </p>
            )}
            <p className="whitespace-pre-line rounded bg-emerald-50 px-2 py-1 text-emerald-900">
              <span className="sr-only">{isNew ? "Value: " : "After: "}</span>
              <span aria-hidden className="mr-1 font-mono font-bold">+</span>
              {c.after ? <ins className="no-underline">{c.after}</ins> : <em className="text-emerald-500">(removed)</em>}
            </p>
          </dd>
        </div>
      ))}
    </dl>
  );
}
