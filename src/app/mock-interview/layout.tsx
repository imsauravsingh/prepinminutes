import type { ReactNode } from "react";
import { ComingSoonPreview } from "@/components/dashboard/ComingSoonPreview";
import { INTERVIEWS_ENABLED } from "@/lib/features";

/** Interviews are switched off, so for MVP 1 these pages show a "coming soon" preview. */
export default function InterviewsLayout({ children }: { children: ReactNode }) {
  if (!INTERVIEWS_ENABLED) return <ComingSoonPreview feature="mock-interview" />;
  return children;
}
