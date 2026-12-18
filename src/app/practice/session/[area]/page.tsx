import { Suspense } from "react";
import { AuthGate } from "@/components/dashboard/AuthGate";
import { StudyRoom } from "@/components/dashboard/room/StudyRoom";
import { AreaComingSoon } from "@/components/practice/LessonComingSoon";
import { PracticeAreaRedirect } from "@/components/practice/PracticeAreaRedirect";
import { SHORT_NAME } from "@/lib/areaNames";
import { isAreaOpen } from "@/lib/launch";

const STATIC_SESSION_DIRS = new Set(["system-design", "coding", "cloud", "behavioral"]);

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(SHORT_NAME)
    .filter((area) => !STATIC_SESSION_DIRS.has(area))
    .map((area) => ({ area }));
}

type Props = { params: Promise<{ area: string }> };

/** Curriculum links use the area's own slug (/practice/session/dsa?topic=…); send each to the workspace that serves it. */
export default async function PracticeAreaPage({ params }: Props) {
  const { area } = await params;
  if (isAreaOpen(area)) {
    return (
      <Suspense fallback={null}>
        <PracticeAreaRedirect area={area} />
      </Suspense>
    );
  }
  return (
    <AuthGate>
      <StudyRoom phase="prepare">
        <AreaComingSoon name={SHORT_NAME[area]} />
      </StudyRoom>
    </AuthGate>
  );
}
