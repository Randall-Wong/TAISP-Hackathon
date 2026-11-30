import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";

export default function SignedInLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6 text-slate-500">Loading guide…</p>}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
