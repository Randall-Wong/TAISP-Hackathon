"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCurrentUser } from "./app-shell";
import { api } from "@/lib/api-client";
import { CCDS_FACULTY, CCDS_FACULTY_SOURCE } from "@/data/ccds-faculty";
import { YEARS, type ChecklistItem, type CustomSection, type Faq, type YearGuide, type YearOfStudy } from "@/data/types";
import { TAISP_MAJORS, YEAR1_MODULE_DETAILS, YEAR1_SEMESTERS } from "@/data/year1";

export function Dashboard() {
  const user = useCurrentUser();
  const [year, setYear] = useState<YearOfStudy>(user.year ?? 1);
  // Guides fetched so far, keyed by year, so switching tabs back is instant.
  const [guides, setGuides] = useState<Partial<Record<YearOfStudy, YearGuide>>>({});
  const [errors, setErrors] = useState<Partial<Record<YearOfStudy, string>>>({});
  const guide = guides[year] ?? null;
  const error = errors[year] ?? null;

  useEffect(() => {
    if (guides[year]) return;
    api<{ guide: YearGuide }>(`/api/guide/${year}`)
      .then((d) => setGuides((g) => ({ ...g, [year]: d.guide })))
      .catch((e: Error) => setErrors((x) => ({ ...x, [year]: e.message })));
  }, [year, guides]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-taisp-blue to-taisp-blue-dark p-6 text-white shadow">
        <p className="text-sm text-white/70">Welcome back</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          Hi {user.name.split(" ")[0]}, let this be the <span className="text-taisp-gold">Turing point</span> of your life.
        </h1>
        <p className="mt-2 max-w-2xl text-white/80">
          Pick your year for the essentials. Can&apos;t find something?{" "}
          <Link href="/ask" className="font-semibold text-taisp-gold underline underline-offset-2">
            Ask the TAISP Bot
          </Link>
          .
        </p>
      </section>

      <div role="tablist" aria-label="Year of study" className="flex gap-2 overflow-x-auto">
        {YEARS.map((y) => (
          <button
            key={y}
            role="tab"
            aria-selected={year === y}
            onClick={() => setYear(y)}
            className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition ${
              year === y ? "bg-taisp-blue text-white shadow" : "bg-white text-taisp-blue ring-1 ring-slate-200 hover:ring-taisp-blue"
            }`}
          >
            Year {y}
            {y === user.year && <span className="ml-1.5 text-xs opacity-70">(you)</span>}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {error && <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
        {!guide && !error && <p className="text-slate-500">Loading Year {year}…</p>}
        {guide && !guide.available && <ComingSoon year={guide.year} />}
        {guide && guide.available && <YearContent guide={guide} userId={user.id} />}
      </div>
    </div>
  );
}

function ComingSoon({ year }: { year: YearOfStudy }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center">
      <h2 className="text-xl font-bold">Year {year} guide coming soon</h2>
      <p className="mt-2 text-slate-600">
        Seniors are still writing this section. In the meantime, ask a question and the community can help.
      </p>
      <Link href="/ask" className="mt-4 inline-block rounded-lg bg-taisp-blue px-4 py-2 font-semibold text-white">
        Ask the TAISP Bot
      </Link>
    </div>
  );
}

type AvailableGuide = Extract<YearGuide, { available: true }>;

function YearContent({ guide, userId }: { guide: AvailableGuide; userId: string }) {
  const firstYear = guide.year === 1;
  const has = {
    checklist: guide.checklist.length > 0,
    modules: guide.modules.length > 0,
    tips: guide.tips.length > 0,
    faqs: guide.faqs.length > 0,
    resources: guide.resources.length > 0,
  };
  // Empty built-in sections are hidden; contributed sections come last.
  const sections = [
    has.checklist && { id: "checklist", label: "Checklist" },
    has.modules && { id: "modules", label: "Modules" },
    has.tips && { id: "tips", label: "Senior tips" },
    has.faqs && { id: "faqs", label: "FAQs" },
    has.resources && { id: "resources", label: "Courses & reading" },
    ...guide.customSections.map((s) => ({ id: s.id, label: s.heading })),
  ].filter((s): s is { id: string; label: string } => Boolean(s));

  return (
    <div className="space-y-8">
      <nav aria-label="Sections" className="flex flex-wrap gap-2 text-sm">
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="rounded-md bg-taisp-gold-soft px-3 py-1 font-medium text-taisp-blue-dark hover:bg-taisp-gold/40">
            {s.label}
          </a>
        ))}
        <Link href="/contribute" className="rounded-md px-3 py-1 font-medium text-taisp-blue underline underline-offset-2">
          Something missing or outdated? Contribute
        </Link>
      </nav>

      {has.checklist && (
        <Checklist
          key={`${guide.year}:${userId}`}
          title={firstYear ? "First weeks preparation checklist" : "Preparation checklist"}
          items={guide.checklist}
          storageKey={`taisp:checklist:y${guide.year}:${userId}`}
        />
      )}
      {has.modules && <Modules guide={guide} />}
      {has.tips && <Tips guide={guide} />}
      {has.faqs && <Faqs faqs={guide.faqs} />}
      {has.resources && <Resources guide={guide} />}
      {guide.customSections.map((s) => (
        <CustomSectionCard key={s.id} section={s} />
      ))}
    </div>
  );
}

function SectionCard({ id, title, subtitle, children }: { id: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <h2 className="text-xl font-extrabold text-taisp-blue">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function CustomSectionCard({ section }: { section: CustomSection }) {
  return (
    <SectionCard id={section.id} title={section.heading}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {section.items.map((item) => (
          <li key={item.id} className="rounded-xl p-4 ring-1 ring-slate-200">
            <h3 className="font-bold">{item.title}</h3>
            <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{item.body}</p>
            {item.link && (
              <a href={item.link.href} target="_blank" rel="noreferrer" className="text-sm font-medium text-taisp-blue underline underline-offset-2">
                {item.link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
      {/* The Year 2 seed's URECA section also carries the CCDS faculty directory. */}
      {section.id === "ureca" && <FacultyDirectory />}
    </SectionCard>
  );
}

function FacultyDirectory() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CCDS_FACULTY;
    return CCDS_FACULTY.filter((f) => `${f.name} ${f.email} ${f.keywords.join(" ")}`.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="mt-6">
      <h3 className="text-lg font-bold text-taisp-blue">CCDS professors</h3>
      <p className="mt-1 text-sm text-slate-600">
        Looking for a URECA supervisor? Search by name or research area, then email them.{" "}
        <a href={CCDS_FACULTY_SOURCE} target="_blank" rel="noreferrer" className="font-medium text-taisp-blue underline underline-offset-2">
          Source: Faculty at CCDS
        </a>
      </p>
      <input
        type="search"
        placeholder="Search professors or research areas, e.g. computer vision…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search CCDS professors"
        className="my-3 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-taisp-blue focus:outline-none focus:ring-2 focus:ring-taisp-blue/20"
      />
      <p className="mb-2 text-xs text-slate-500">
        {filtered.length} of {CCDS_FACULTY.length} shown
      </p>
      {filtered.length === 0 ? (
        <p className="text-sm text-slate-600">No professor matches that.</p>
      ) : (
        <ul className="max-h-[32rem] divide-y divide-slate-200 overflow-y-auto rounded-xl ring-1 ring-slate-200">
          {filtered.map((f) => (
            <li key={f.email} className="p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <a href={f.profile} target="_blank" rel="noreferrer" className="font-semibold hover:text-taisp-blue hover:underline">
                  {f.name}
                </a>
                <a href={`mailto:${f.email}`} className="break-all text-sm font-medium text-taisp-blue underline underline-offset-2">
                  {f.email}
                </a>
              </div>
              {f.school && <p className="text-xs text-slate-500">{f.school}</p>}
              {f.keywords.length > 0 && <p className="mt-0.5 text-xs text-slate-600">{f.keywords.join(" · ")}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Checklist({ title, items, storageKey }: { title: string; items: ChecklistItem[]; storageKey: string }) {
  // Progress is saved in this browser only (mock: no backend storage yet).
  // This component only renders client-side (after the user loads), so
  // reading localStorage in the initializer is safe.
  const [done, setDone] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return new Set(saved ? (JSON.parse(saved) as string[]) : []);
    } catch {
      return new Set();
    }
  });

  function toggle(id: string) {
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...next]));
      } catch {}
      return next;
    });
  }

  const categories = [...new Set(items.map((i) => i.category))];
  const pct = items.length ? Math.round((done.size / items.length) * 100) : 0;

  return (
    <SectionCard id="checklist" title={title} subtitle="Tick things off as you go. Progress is saved on this device.">
      <div className="mb-5">
        <div className="mb-1 flex justify-between text-sm font-medium">
          <span>
            {done.size} of {items.length} done
          </span>
          <span>{pct}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-taisp-gold transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {categories.map((cat) => (
          <div key={cat}>
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">{cat}</h3>
            <ul className="space-y-2">
              {items
                .filter((i) => i.category === cat)
                .map((item) => {
                  const checked = done.has(item.id);
                  return (
                    <li key={item.id}>
                      <label className={`flex cursor-pointer gap-3 rounded-lg p-2.5 ring-1 transition ${checked ? "bg-slate-50 ring-slate-200" : "ring-slate-200 hover:ring-taisp-blue"}`}>
                        <input type="checkbox" checked={checked} onChange={() => toggle(item.id)} className="mt-1 h-4 w-4 shrink-0 accent-taisp-blue" />
                        <span>
                          <span className={`block font-semibold ${checked ? "text-slate-400 line-through" : ""}`}>{item.title}</span>
                          <span className="block text-sm text-slate-600">{item.detail}</span>
                          {item.link && (
                            <a href={item.link.href} target="_blank" rel="noreferrer" className="text-sm font-medium text-taisp-blue underline underline-offset-2">
                              {item.link.label}
                            </a>
                          )}
                        </span>
                      </label>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

const MAJOR_OPTIONS = ["All", ...TAISP_MAJORS] as const;
const SEMESTER_OPTIONS = ["All", ...YEAR1_SEMESTERS] as const;

function Modules({ guide }: { guide: AvailableGuide }) {
  const [major, setMajor] = useState<(typeof MAJOR_OPTIONS)[number]>("All");
  const [selectedSemester, setSelectedSemester] = useState<(typeof SEMESTER_OPTIONS)[number]>("All");
  const firstYear = guide.year === 1;
  const modules = guide.modules.map((module) => {
    const semester = firstYear
      ? YEAR1_SEMESTERS.find((term) => Object.hasOwn(YEAR1_MODULE_DETAILS[term], module.id))
      : undefined;
    const details = semester ? YEAR1_MODULE_DETAILS[semester][module.id] : undefined;
    return { module, semester, details };
  }).filter(({ semester, details }) =>
    !firstYear || (
      (selectedSemester === "All" || semester === selectedSemester) &&
      (major === "All" || details?.majors.includes(major))
    )
  );
  const groups = firstYear ? [
    { title: "Semester 1", modules: modules.filter(({ semester }) => semester === "y1s1") },
    { title: "Semester 2", modules: modules.filter(({ semester }) => semester === "y1s2") },
    { title: "Other modules", modules: modules.filter(({ semester }) => !semester) },
  ] : guide.modules.some((m) => m.semester) ? [
    // Other years group by the module's own semester field (e.g. Year 2).
    { title: "Modules for Sem 1", modules: modules.filter(({ module }) => module.semester === 1) },
    { title: "Modules for Sem 2", modules: modules.filter(({ module }) => module.semester === 2) },
    { title: "Other modules", modules: modules.filter(({ module }) => !module.semester) },
  ] : [{ title: null, modules }];

  return (
    <SectionCard id="modules" title="Modules" subtitle={firstYear ? "AY2026/27 TAISP study plans" : undefined}>
      {firstYear && (
        <div className="mb-4 flex flex-wrap gap-x-6 gap-y-3">
          <ModuleFilter label="Major" options={MAJOR_OPTIONS} selected={major} onSelect={setMajor} />
          <ModuleFilter label="Semester" options={SEMESTER_OPTIONS} selected={selectedSemester} onSelect={setSelectedSemester} />
        </div>
      )}
      {modules.some(({ module }) => module.needsVerification) && (
        <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Check your official timetable for any modules with unconfirmed semester placement.
        </p>
      )}
      {modules.length === 0 && <p className="text-sm text-slate-600">No modules match these filters.</p>}
      <div className="space-y-6">
        {groups.filter((group) => group.modules.length > 0).map((group) => {
          const CardHeading = group.title ? "h4" : "h3";
          return (
            <div key={group.title ?? "modules"}>
              {group.title && <h3 className="mb-3 font-bold text-taisp-blue-dark">{group.title}</h3>}
              <div className="grid gap-4 md:grid-cols-2">
                {group.modules.map(({ module: m, semester, details }) => (
                  <article key={m.id} className="rounded-xl p-4 ring-1 ring-slate-200">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-sm font-bold text-taisp-blue">{m.code}</p>
                      {semester && (
                        <span className="rounded-full bg-taisp-gold-soft px-2 py-0.5 text-xs font-semibold text-taisp-blue-dark">{semester.toUpperCase()}</span>
                      )}
                      {details?.majors.map((major) => (
                        <span key={major} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">{major}</span>
                      ))}
                    </div>
                    <CardHeading className="font-bold">
                      {semester ? (
                        <Link
                          href={`/modules/${semester}/${encodeURIComponent(m.id)}`}
                          className="text-taisp-blue underline underline-offset-2 hover:text-taisp-blue-dark"
                        >
                          {m.name}
                        </Link>
                      ) : m.name}
                    </CardHeading>
                    <p className="mt-1 text-sm text-slate-600">{m.summary}</p>
                    {m.tools.length > 0 && (
                      <p className="mt-2 text-sm">
                        <span className="font-semibold">Tools:</span> {m.tools.join(", ")}
                      </p>
                    )}
                    {m.prep.length > 0 && (
                      <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm">
                        {m.prep.map((p) => <li key={p}>{p}</li>)}
                      </ul>
                    )}
                    {m.assessment && m.assessment.length > 0 && (
                      <table className="mt-3 w-full text-sm">
                        <caption className="mb-1 text-left font-semibold">Assessment</caption>
                        <thead>
                          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                            <th scope="col" className="py-1 font-semibold">Component</th>
                            <th scope="col" className="py-1 text-right font-semibold">Weight</th>
                          </tr>
                        </thead>
                        <tbody>
                          {m.assessment.map((a) => (
                            <tr key={a.component} className="border-b border-slate-100">
                              <td className="py-1">{a.component}</td>
                              <td className="py-1 text-right tabular-nums">{a.weight}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

function ModuleFilter<Option extends string>({ label, options, selected, onSelect }: {
  label: "Major" | "Semester";
  options: readonly Option[];
  selected: Option;
  onSelect: (option: Option) => void;
}) {
  return (
    <fieldset aria-label={`Filter modules by ${label.toLowerCase()}`} className="min-w-0">
      <legend className="mb-2 text-sm font-semibold text-slate-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={selected === option}
            onClick={() => onSelect(option)}
            className="rounded-full px-4 py-2 text-sm font-semibold text-taisp-blue ring-1 ring-slate-200 hover:bg-slate-50 aria-pressed:bg-taisp-blue aria-pressed:text-white aria-pressed:ring-taisp-blue"
          >
            {option === "All" ? option : option.toUpperCase()}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Tips({ guide }: { guide: AvailableGuide }) {
  return (
    <SectionCard id="tips" title="Senior tips">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {guide.tips.map((t) => (
          <figure key={t.id} className="rounded-xl border-l-4 border-taisp-gold bg-taisp-gold-soft/50 p-4">
            <h3 className="font-bold text-taisp-blue-dark">{t.title}</h3>
            <blockquote className="mt-1 text-sm text-slate-700">{t.body}</blockquote>
            <figcaption className="mt-2 text-xs text-slate-500">{t.source}</figcaption>
          </figure>
        ))}
      </div>
    </SectionCard>
  );
}

function Faqs({ faqs }: { faqs: Faq[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter((f) => `${f.question} ${f.answer} ${f.keywords.join(" ")}`.toLowerCase().includes(q));
  }, [faqs, query]);

  return (
    <SectionCard id="faqs" title="FAQs">
      <input
        type="search"
        placeholder="Search FAQs…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-taisp-blue focus:outline-none focus:ring-2 focus:ring-taisp-blue/20"
      />
      {filtered.length === 0 ? (
        <p className="text-sm text-slate-600">
          No FAQ matches that.{" "}
          <Link href="/ask" className="font-semibold text-taisp-blue underline">
            Ask the TAISP Bot
          </Link>
          .
        </p>
      ) : (
        <div className="divide-y divide-slate-200 rounded-xl ring-1 ring-slate-200">
          {filtered.map((f) => (
            <FaqItem key={f.id} faq={f} />
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function FaqItem({ faq, defaultOpen = false }: { faq: Faq; defaultOpen?: boolean }) {
  return (
    <details className="group p-4" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">
        {faq.question}
        <span className="text-taisp-blue transition group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">{faq.answer}</p>
      {faq.link && (
        <a href={faq.link.href} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-medium text-taisp-blue underline underline-offset-2">
          {faq.link.label}
        </a>
      )}
    </details>
  );
}

function Resources({ guide }: { guide: AvailableGuide }) {
  return (
    <SectionCard id="resources" title="Recommended courses & reading">
      <ul className="grid gap-3 sm:grid-cols-2">
        {guide.resources.map((r) => (
          <li key={r.id} className="rounded-xl p-4 ring-1 ring-slate-200">
            <h3 className="font-bold">{r.title}</h3>
            <p className="text-sm text-slate-600">{r.description}</p>
            {r.link && (
              <a href={r.link.href} target="_blank" rel="noreferrer" className="text-sm font-medium text-taisp-blue underline underline-offset-2">
                {r.link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
