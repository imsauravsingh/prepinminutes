import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { INTERVIEWS_ENABLED } from "@/lib/features";

/** While interviews are switched off, old links and bookmarks go to the dashboard. */
export default function InterviewsLayout({ children }: { children: ReactNode }) {
  if (!INTERVIEWS_ENABLED) redirect("/dashboard");
  return children;
}
