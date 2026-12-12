import type { ReactNode } from "react";
import { AuthGate } from "@/components/dashboard/AuthGate";
import { StudyRoom } from "@/components/dashboard/room/StudyRoom";
import { AreaComingSoon } from "@/components/practice/LessonComingSoon";
import { ALL_AREAS_ENABLED } from "@/lib/features";

/** Behavioral practice opens after MVP 1; until then its practice and result pages show "coming soon". */
export default function BehavioralPracticeLayout({ children }: { children: ReactNode }) {
  if (ALL_AREAS_ENABLED) return children;
  return (
    <AuthGate>
      <StudyRoom phase="prepare">
        <AreaComingSoon name="Behavioral practice" />
      </StudyRoom>
    </AuthGate>
  );
}
