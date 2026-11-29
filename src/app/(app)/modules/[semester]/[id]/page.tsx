import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ModuleDetails } from "@/components/module-details";
import { YEAR1_MODULE_DETAILS, YEAR1_SEMESTERS } from "@/data/year1";

type ModulePageProps = { params: Promise<{ semester: string; id: string }> };

export default function ModulePage({ params }: ModulePageProps) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading module…</p>}>
      <Year1Module params={params} />
    </Suspense>
  );
}

async function Year1Module({ params }: ModulePageProps) {
  const { semester, id } = await params;
  const term = YEAR1_SEMESTERS.find((value) => value === semester);
  if (!term) notFound();
  const modules = YEAR1_MODULE_DETAILS[term];
  const details = Object.hasOwn(modules, id) ? modules[id] : undefined;
  if (!details) notFound();
  return <ModuleDetails key={`${term}:${id}`} id={id} semester={term} details={details} />;
}
