import type { ReactNode } from "react";
import { ComingSoonPreview } from "@/components/dashboard/ComingSoonPreview";
import { RESULTS_ENABLED } from "@/lib/features";

/** Evaluation still falls back to sample data, so for MVP 1 these pages show a "coming soon" preview. */
export default function EvaluationLayout({ children }: { children: ReactNode }) {
  if (!RESULTS_ENABLED) return <ComingSoonPreview feature="evaluation" />;
  return children;
}
