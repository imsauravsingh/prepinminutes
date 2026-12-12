import type { Metadata } from "next";
import { AuthGate } from "@/components/dashboard/AuthGate";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { LessonComingSoon } from "@/components/practice/LessonComingSoon";
import { CloudWorkspace } from "@/components/practice/CloudWorkspace";
import { INTERVIEWS_ENABLED } from "@/lib/features";

export const metadata: Metadata = {
  title: "Cloud Infrastructure Practice | PrepInMinutes",
  description:
    INTERVIEWS_ENABLED
      ? "Live AI Interview for Cloud Architecture, Scalability and DevOps"
      : "Cloud Architecture, Scalability and DevOps",
};

export default function PracticeCloudPage() {
  return (
    <AuthGate>
      <div className="flex flex-1 flex-col bg-[#fbf9f4] lg:flex-row lg:items-stretch min-h-screen">
        <Sidebar />
        <main className="flex flex-1 flex-col min-h-screen min-w-0 bg-[#fbf9f4]">
          {INTERVIEWS_ENABLED ? <CloudWorkspace /> : <div className="px-4"><LessonComingSoon /></div>}
        </main>
      </div>
    </AuthGate>
  );
}
