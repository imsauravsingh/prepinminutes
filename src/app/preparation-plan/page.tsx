import { AuthGate } from "@/components/dashboard/AuthGate";
import { StudyRoom } from "@/components/dashboard/room/StudyRoom";
import { ComingSoonPreview } from "@/components/dashboard/ComingSoonPreview";
import { PLAN_ENABLED } from "@/lib/features";
import { PlanOverviewWorkspace } from "@/components/preparation-plan/PlanOverviewWorkspace";

/** My Plan uses the same header as My Focus: the sticky glass dock with the main menu. */
export default function PreparationPlanPage() {
  // Needs the candidate's setup data, so for now it shows a "coming soon" preview.
  if (!PLAN_ENABLED) return <ComingSoonPreview feature="plan" />;
  return (
    <AuthGate>
      <StudyRoom phase="prepare">
        <PlanOverviewWorkspace />
      </StudyRoom>
    </AuthGate>
  );
}
