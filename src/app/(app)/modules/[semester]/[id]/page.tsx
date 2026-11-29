import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ModuleDetails } from "@/components/module-details";
import { findModuleDetails } from "@/data/module-plans";

type ModulePageProps = { params: Promise<{ semester: string; id: string }> };

export default function ModulePage({ params }: ModulePageProps) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading module…</p>}>
      <StudyPlanModule params={params} />
    </Suspense>
  );
}

async function StudyPlanModule({ params }: ModulePageProps) {
  const { semester, id } = await params;
  const found = findModuleDetails(semester, id);
  if (!found) notFound();
  return <ModuleDetails key={`${semester}:${id}`} id={id} year={found.plan.year} semester={semester} details={found.details} />;
}
