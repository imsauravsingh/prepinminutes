import type { Metadata } from "next";
import { AuthGate } from "@/components/dashboard/AuthGate";
import { StudyRoom } from "@/components/dashboard/room/StudyRoom";
import { LessonComingSoon } from "@/components/practice/LessonComingSoon";
import { ALL_AREAS_ENABLED } from "@/lib/features";
import { PracticeHeader } from "@/components/practice/PracticeHeader";
import { PrimaryCtaBar } from "@/components/practice/PrimaryCtaBar";
import { RecommendedPractice } from "@/components/practice/RecommendedPractice";
import { RecentPracticeTable } from "@/components/practice/RecentPracticeTable";

export const metadata: Metadata = {
  title: "Practice | PrepInMinutes",
  description: "AI-recommended practice based on your preparation plan",
};

export default function PracticePage() {
  return (
    <AuthGate>
      <StudyRoom phase="prepare">
        {ALL_AREAS_ENABLED ? (
          <>
            <PracticeHeader />
            <PrimaryCtaBar />
            <RecommendedPractice />
            <RecentPracticeTable />
          </>
        ) : (
          <LessonComingSoon title="Practice is coming soon" text="For now, learn with the System Design lessons in your plan." />
        )}
      </StudyRoom>
    </AuthGate>
  );
}
