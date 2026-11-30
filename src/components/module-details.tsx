"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ModuleInfo, YearGuide, YearOfStudy } from "@/data/types";
import type { ModuleDetails as StudyPlanDetails, StudySemester } from "@/data/module-plans";
import { api } from "@/lib/api-client";

export function ModuleDetails({ id, year, semester, details: initialDetails }: { id: string; year: YearOfStudy; semester: StudySemester; details?: StudyPlanDetails }) {
  const [details, setDetails] = useState(initialDetails);
  const [moduleInfo, setModuleInfo] = useState<ModuleInfo | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const showWeights = details?.assessment?.components.some(({ weight }) => weight !== undefined);

  useEffect(() => {
    let active = true;
    api<{ guide: YearGuide; details?: StudyPlanDetails }>(`/api/guide/${year}?${new URLSearchParams({ semester, module: id })}`)
      .then(({ guide, details }) => {
        if (active) setDetails(details);
        if (active) setModuleInfo(guide.available ? guide.modules.find((module) => module.id === id) ?? null : null);
      })
      .catch((error: Error) => {
        if (active) setError(error.message);
      });
    return () => {
      active = false;
    };
  }, [id, year, semester]);

  return (
    <div className="space-y-4">
      <Link href="/" className="text-sm font-semibold text-taisp-blue underline underline-offset-2">
        Back to guide
      </Link>

      {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
      {!error && moduleInfo === undefined && <p className="text-slate-500">Loading module…</p>}
      {moduleInfo === null && <h1 className="text-xl font-bold text-taisp-blue">Module not found</h1>}

      {moduleInfo && (
        <article className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-taisp-blue">{moduleInfo.code}</span>
              <span className="rounded-full bg-taisp-gold-soft px-2 py-0.5 text-xs font-semibold text-taisp-blue-dark">{semester.toUpperCase()}</span>
              {details?.majors.map((major) => (
                <span key={major} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">{major}</span>
              ))}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-taisp-blue">{moduleInfo.name}</h1>
            {details?.curriculumTitle && (
              <p className="mt-1 text-sm text-slate-600">Listed in the TAISP study plans as {details.curriculumTitle}.</p>
            )}
            {moduleInfo.summary && <p className="mt-2 text-slate-700">{moduleInfo.summary}</p>}
            <Link className="mt-2 inline-block text-sm font-semibold text-taisp-blue underline" href={`/contribute?${new URLSearchParams({ semester, module: id })}`}>Suggest an edit</Link>
          </header>
          {details && (
            <section>
              <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
                <div>
                  <dt className="font-semibold text-taisp-blue">Academic units</dt>
                  <dd>{details.academicUnits} AU</dd>
                </div>
                <div>
                  <dt className="font-semibold text-taisp-blue">Course type</dt>
                  <dd>{details.courseType}</dd>
                </div>
                {details.prerequisite && (
                  <div>
                    <dt className="font-semibold text-taisp-blue">TAISP study plan prerequisite</dt>
                    <dd>{details.prerequisite}</dd>
                  </div>
                )}
                {details.corequisite && (
                  <div>
                    <dt className="font-semibold text-taisp-blue">Corequisite</dt>
                    <dd>{details.corequisite}</dd>
                  </div>
                )}
              </dl>
              {details.curriculumNote && <p className="mt-2 text-sm text-slate-600">{details.curriculumNote}</p>}
            </section>
          )}
          {moduleInfo.needsVerification && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Check your official timetable to confirm this module’s semester placement.
            </p>
          )}
          {moduleInfo.tools.length > 0 && (
            <p className="text-sm text-slate-700"><strong>Tools:</strong> {moduleInfo.tools.join(", ")}</p>
          )}
          {moduleInfo.prep.length > 0 && (
            <section>
              <h2 className="font-bold text-taisp-blue">Preparation</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {moduleInfo.prep.map((tip) => <li key={tip}>{tip}</li>)}
              </ul>
            </section>
          )}
          {details && (
            <section>
              <h2 className="font-bold text-taisp-blue">Assessment</h2>
              {details.assessment ? (
                <>
                  <table className="mt-2 w-full text-sm">
                    <caption className="mb-2 text-left text-slate-600">AY26/27 assessment breakdown</caption>
                    <thead className="border-b border-slate-200 text-slate-700">
                      <tr>
                        <th scope="col" className="pb-2 text-left">Component</th>
                        {showWeights && <th scope="col" className="pb-2 pl-4 text-right">Weight</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {details.assessment.components.map(({ name, weight, detail }) => (
                        <tr key={name}>
                          <th scope="row" className="py-2 text-left align-top font-medium">
                            {name}
                            {detail && <span className="mt-0.5 block font-normal text-slate-600">{detail}</span>}
                          </th>
                          {showWeights && <td className="py-2 pl-4 text-right align-top tabular-nums">{weight === undefined ? "—" : `${weight}%`}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {details.assessment.note && <p className="mt-2 text-sm text-slate-600">{details.assessment.note}</p>}
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-600">The AY26/27 breakdown hasn&apos;t been verified. Check the course outline on NTULearn.</p>
              )}
            </section>
          )}
          {details?.seniorComments && details.seniorComments.length > 0 && (
            <section className="rounded-lg bg-taisp-gold-soft/40 p-4">
              <h2 className="font-bold text-taisp-blue">Seniors&apos; comments</h2>
              <div className="mt-2 space-y-2 text-sm text-slate-700">
                {details.seniorComments.map((comment) => <p key={comment}>{comment}</p>)}
              </div>
            </section>
          )}
          <section>
            <h2 className="font-bold text-taisp-blue">Module resources</h2>
            <p className="mt-2 text-sm text-slate-700">Official course notes will be provided on NTULearn.</p>
            {details?.revisionFolder && (
              <div className="mt-3 space-y-1 text-sm">
                <p className="text-slate-700">Check the SharePoint folder for revision resources such as past-year papers and quiz materials.</p>
                <a
                  href={details.revisionFolder}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block font-medium text-taisp-blue underline underline-offset-2"
                >
                  Open {moduleInfo.code} revision folder
                </a>
              </div>
            )}
            {details && details.links.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {details.links.map(({ href, label }) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noreferrer" className="font-medium text-taisp-blue underline underline-offset-2">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </article>
      )}
    </div>
  );
}
