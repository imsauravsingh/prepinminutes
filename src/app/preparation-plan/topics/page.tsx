import type { Metadata } from "next";
import { AuthGate } from "@/components/dashboard/AuthGate";
import { StudyRoom } from "@/components/dashboard/room/StudyRoom";
import { AllTopicsWorkspace } from "@/components/preparation-plan/AllTopicsWorkspace";

export const metadata: Metadata = {
  title: "All Topics - My Plan | PrepInMinutes",
  description: "Explore, learn, and practice every topic in your interview plan.",
};

/** All Topics sits under My Plan: same glass header and the same left menu. */
export default function PlanTopicsPage() {
  return (
    <AuthGate>
      <StudyRoom phase="prepare">
        <AllTopicsWorkspace />
      </StudyRoom>
    </AuthGate>
  );
}
