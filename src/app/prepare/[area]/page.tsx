import type { Metadata } from "next";
import { AuthGate } from "@/components/dashboard/AuthGate";
import { StudyRoom } from "@/components/dashboard/room/StudyRoom";
import { AreaDetailWorkspace } from "@/components/prepare/AreaDetailWorkspace";
import { AreaPathWorkspace } from "@/components/prepare/AreaPathWorkspace";
import { AreaComingSoon } from "@/components/practice/LessonComingSoon";
import { SHORT_NAME } from "@/lib/areaNames";
import { AREA_BUCKETS_ENABLED } from "@/lib/features";
import { isAreaOpen } from "@/lib/launch";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(SHORT_NAME).map((area) => ({ area }));
}

export const metadata: Metadata = {
  title: "Your topics | PrepInMinutes",
  description: "Every topic in this preparation area, with your progress and what to do next.",
};

/**
 * Area page (System Design, DSA, …): the main menu sits in the top bar (as on the
 * dashboard, but not sticky) so the left column can hold this area's own navigation.
 */
export default async function PrepareAreaPage({ params }: { params: Promise<{ area: string }> }) {
  const { area } = await params;
  const Workspace = AREA_BUCKETS_ENABLED ? AreaDetailWorkspace : AreaPathWorkspace;
  return (
    <AuthGate>
      <StudyRoom phase="prepare" stickyDock={false}>
        {isAreaOpen(area) ? <Workspace slug={area} /> : <AreaComingSoon name={SHORT_NAME[area]} />}
      </StudyRoom>
    </AuthGate>
  );
}
