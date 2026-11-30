import { Suspense } from "react";
import { Contribute } from "@/components/contribute";

export default function ContributePage() {
  return <Suspense fallback={<p>Loading contribution form…</p>}><Contribute /></Suspense>;
}
