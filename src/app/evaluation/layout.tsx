import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { RESULTS_ENABLED } from "@/lib/features";

/** Evaluation still falls back to sample data, so it stays closed for MVP 1. */
export default function EvaluationLayout({ children }: { children: ReactNode }) {
  if (!RESULTS_ENABLED) redirect("/dashboard");
  return children;
}
