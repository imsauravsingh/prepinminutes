import type { Metadata } from "next";
import { AuthGate } from "@/components/dashboard/AuthGate";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { SystemDesignTopicTabs } from "@/components/practice/SystemDesignTopicTabs";
import { INTERVIEWS_ENABLED } from "@/lib/features";

export const metadata: Metadata = {
  title: INTERVIEWS_ENABLED ? "System Design - Learn & Interview | PrepInMinutes" : "System Design - Learn | PrepInMinutes",
  description: INTERVIEWS_ENABLED
    ? "Learn a System Design topic step by step, then practise it in a live AI interview"
    : "Learn a System Design topic step by step",
};

export default function PracticeSystemDesignPage() {
  return (
    <AuthGate>
      <div className="flex flex-1 flex-col bg-[#fbf9f4] lg:flex-row lg:items-stretch min-h-screen">
        <Sidebar />
        <main className="flex flex-1 flex-col min-h-screen min-w-0 bg-[#fbf9f4]">
          <SystemDesignTopicTabs />
        </main>
      </div>
    </AuthGate>
  );
}
