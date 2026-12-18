import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { ALL_AREAS_ENABLED } from "@/lib/features";

/** The practice topic picker covers every area; during the launch, My Plan's list of ready lessons takes its place. */
export default function PracticeTopicsLayout({ children }: { children: ReactNode }) {
  if (!ALL_AREAS_ENABLED) redirect("/preparation-plan/topics");
  return children;
}
