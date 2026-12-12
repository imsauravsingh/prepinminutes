"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Mic } from "lucide-react";
import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import { getLesson } from "@/content/lessons";
import { SystemDesignWorkspace } from "./SystemDesignWorkspace";
import { INTERVIEWS_ENABLED } from "@/lib/features";
import { LessonComingSoon } from "@/components/practice/LessonComingSoon";

type Tab = "learn" | "interview";

/** System Design topic page: learn the topic first, then take the interview. */
export function SystemDesignTopicTabs() {
  const router = useRouter();
  const params = useSearchParams();
  // Links without a topic ("Continue to System Design") open the load balancing lesson while interviews are off.
  const topicSlug = params?.get("topic") || params?.get("topicSlug") || (INTERVIEWS_ENABLED ? null : "load-balancers-traffic");
  const lesson = getLesson(topicSlug);
  const requested = params?.get("tab");
  const tab: Tab = !INTERVIEWS_ENABLED
    ? "learn"
    : requested === "learn" || requested === "interview" ? requested : lesson ? "learn" : "interview";

  const setTab = (t: Tab) => {
    const next = new URLSearchParams(params?.toString());
    next.set("tab", t);
    router.replace(`?${next.toString()}`, { scroll: false });
  };

  const tabs: { id: Tab; label: string; icon: typeof BookOpen }[] = [
    { id: "learn", label: "Learn", icon: BookOpen },
    { id: "interview", label: "Interview", icon: Mic },
  ];

  return (
    <div className="flex w-full flex-col min-h-screen">
      {INTERVIEWS_ENABLED && <div className="flex items-center gap-1 border-b border-[#ede6db] bg-[#fbf9f4] px-4 pt-4 sm:px-6 lg:px-7" role="tablist">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === id ? "border-brand text-ink" : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>}

      {tab === "learn" ? (
        <div className="p-4 sm:p-6 lg:p-7">
          {lesson ? (
            <LessonPlayer
              key={lesson.slug}
              lesson={lesson}
              crumb="System Design / Lesson"
              onFinish={() => (INTERVIEWS_ENABLED ? setTab("interview") : router.push("/dashboard"))}
              finishLabel={INTERVIEWS_ENABLED ? undefined : "Back to My Focus"}
            />
          ) : !INTERVIEWS_ENABLED ? (
            <LessonComingSoon />
          ) : (
            <div className="mx-auto mt-10 max-w-md rounded-2xl border border-[#ede6db] bg-white p-8 text-center">
              <BookOpen className="mx-auto mb-3 text-ink-muted" />
              <h2 className="text-lg font-bold text-ink">Lesson coming soon</h2>
              <p className="mt-1 text-sm text-ink-muted">
                The animated lesson for this topic isn&apos;t ready yet. You can go straight to the interview.
              </p>
              <button
                type="button"
                onClick={() => setTab("interview")}
                className="mt-5 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white"
              >
                Start the interview
              </button>
            </div>
          )}
        </div>
      ) : (
        <SystemDesignWorkspace />
      )}
    </div>
  );
}
