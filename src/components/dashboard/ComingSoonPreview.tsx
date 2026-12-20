import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { AuthGate } from "@/components/dashboard/AuthGate";
import { StudyRoom } from "@/components/dashboard/room/StudyRoom";
import { EvaluationWorkspace } from "@/components/evaluation/EvaluationWorkspace";
import { MockInterviewWorkspace } from "@/components/mock-interview/MockInterviewWorkspace";
import { PlanSkeleton } from "@/components/preparation-plan/PlanOverviewWorkspace";
import { PracticeHeader } from "@/components/practice/PracticeHeader";
import { PrimaryCtaBar } from "@/components/practice/PrimaryCtaBar";
import { RecentPracticeTable } from "@/components/practice/RecentPracticeTable";
import { RecommendedPractice } from "@/components/practice/RecommendedPractice";
import { RevisionWorkspace } from "@/components/revision/RevisionWorkspace";

/**
 * What a menu shows while its feature is switched off (see src/lib/features.ts): the real page, showing its sample data,
 * with the "Coming soon" card on top. The page underneath is inert (no clicks, no keyboard focus) and makes no backend
 * or AI calls; anything added to these pages that loads data must be skipped here.
 */
export type PreviewFeature = "plan" | "practice" | "mock-interview" | "evaluation" | "revision";

const PREVIEWS: Record<
  PreviewFeature,
  { title: string; text: string; coming: string[]; page: React.ReactNode; backHref?: string; backLabel?: string }
> = {
  plan: {
    title: "My Plan",
    text: "Your week-by-week roadmap, built from your setup.",
    coming: ["A plan for your role and timeline", "Weeks and topics laid out for you", "Progress that updates as you finish topics"],
    page: <PlanSkeleton />,
    backHref: "/dashboard",
    backLabel: "Back to My Focus",
  },
  practice: {
    title: "Practice",
    text: "Practise questions picked from your plan, in every area.",
    coming: ["Questions picked from your plan", "Coding, design and behavioral rounds", "Score and feedback after each one"],
    page: (
      <>
        <PracticeHeader />
        <PrimaryCtaBar />
        <RecommendedPractice />
        <RecentPracticeTable />
      </>
    ),
  },
  "mock-interview": {
    title: "Mock Interview",
    text: "A full interview round with an AI interviewer, with feedback at the end.",
    coming: ["Real interview questions", "Follow-up questions that adapt to your answers", "A report after every round"],
    page: <MockInterviewWorkspace />,
  },
  evaluation: {
    title: "Evaluation",
    text: "Your results, your strong and weak areas, and what to fix next.",
    coming: ["Interview readiness score", "Strengths and gaps, area by area", "Your progress week by week"],
    page: <EvaluationWorkspace />,
  },
  revision: {
    title: "Revision",
    text: "Short reminders to go over finished topics before you forget them.",
    coming: ["A daily list of topics to revise", "Quick recall drills", "Recall strength for every finished topic"],
    page: <RevisionWorkspace preview />,
  },
};

/** The page and the card on it, without the frame around them. */
export function ComingSoonBody({ feature }: { feature: PreviewFeature }) {
  const { title, text, coming, page, backHref = "/preparation-plan", backLabel = "Back to my plan" } = PREVIEWS[feature];
  return (
    <div className="relative w-full">
      <div inert aria-hidden="true" className="pointer-events-none select-none opacity-60">
        {page}
      </div>
      <div className="pointer-events-none absolute inset-0 px-4">
        {/* Stays in view while the page behind scrolls. */}
        <section
          aria-label={`${title} is coming soon`}
          className="pointer-events-auto sticky top-24 mx-auto mt-16 max-w-md rounded-3xl border border-[#ffd9c9] bg-white p-6 text-center shadow-[0_24px_64px_rgba(64,38,25,0.24)]"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4ee] px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-brand">
            <Sparkles className="size-3.5" aria-hidden="true" /> Coming soon
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-ink">{title}</h1>
          <p className="mt-2 text-sm text-ink-muted">{text}</p>
          <ul className="mx-auto mt-4 flex w-fit flex-col gap-2 text-left">
            {coming.map((item) => (
              <li key={item} className="flex gap-2 text-[13.5px] text-ink">
                <Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm font-semibold text-ink">We&rsquo;re working on this.</p>
          <p className="mt-1 text-[12.5px] text-ink-muted">The page behind shows sample data.</p>
          <Link href={backHref} className="mt-4 inline-block rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">
            {backLabel}
          </Link>
        </section>
      </div>
    </div>
  );
}

export function ComingSoonPreview({ feature }: { feature: PreviewFeature }) {
  return (
    <AuthGate>
      <StudyRoom phase="prepare">
        <ComingSoonBody feature={feature} />
      </StudyRoom>
    </AuthGate>
  );
}
