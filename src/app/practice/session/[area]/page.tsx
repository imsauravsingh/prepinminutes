import { redirect } from "next/navigation";
import { AuthGate } from "@/components/dashboard/AuthGate";
import { StudyRoom } from "@/components/dashboard/room/StudyRoom";
import { AreaComingSoon } from "@/components/practice/LessonComingSoon";
import { SHORT_NAME } from "@/lib/areaNames";
import { isAreaOpen } from "@/lib/launch";
import { getPracticeSessionUrl } from "@/lib/practice-router";

type Props = { params: Promise<{ area: string }>; searchParams: Promise<{ topic?: string | string[] }> };

/** Curriculum links use the area's own slug (/practice/session/dsa?topic=…); send each to the workspace that serves it. */
export default async function PracticeAreaPage({ params, searchParams }: Props) {
  const [{ area }, { topic }] = await Promise.all([params, searchParams]);
  if (isAreaOpen(area)) redirect(getPracticeSessionUrl(encodeURIComponent(area), encodeURIComponent(String(topic ?? ""))));
  return (
    <AuthGate>
      <StudyRoom phase="prepare">
        <AreaComingSoon name={SHORT_NAME[area]} />
      </StudyRoom>
    </AuthGate>
  );
}
