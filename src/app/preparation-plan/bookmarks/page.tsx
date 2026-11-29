import type { Metadata } from "next";
import { AuthGate } from "@/components/dashboard/AuthGate";
import { StudyRoom } from "@/components/dashboard/room/StudyRoom";
import { AllTopicsWorkspace } from "@/components/preparation-plan/AllTopicsWorkspace";

export const metadata: Metadata = {
  title: "Bookmarks - My Plan | PrepInMinutes",
  description: "Your saved topics, for quick access.",
};

/** Bookmarks sits under My Plan: the topic list showing only saved topics. */
export default function PlanBookmarksPage() {
  return (
    <AuthGate>
      <StudyRoom phase="prepare">
        <AllTopicsWorkspace mode="bookmarks" />
      </StudyRoom>
    </AuthGate>
  );
}
