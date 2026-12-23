"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Mic } from "lucide-react";
import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import { LessonCompleteCard, type NextTopicOption } from "@/components/lessons/LessonCompleteCard";
import { getLesson } from "@/content/lessons";
import { SystemDesignWorkspace } from "./SystemDesignWorkspace";
import { backendApi } from "@/lib/api-client";
import { INTERVIEWS_ENABLED } from "@/lib/features";
import { todayKey } from "@/hooks/usePrepDashboard";
import { setStoredCandidateOverlay } from "@/hooks/useCurriculum";
import { MENU_HIDDEN, MENU_SOON } from "@/lib/menuLabels";
import { LessonComingSoon } from "@/components/practice/LessonComingSoon";

const RECOMMENDED_SLUGS = [
  "api-gateway-reverse-proxy",
  "monolith-to-microservices",
  "event-driven-pub-sub",
  "service-discovery-health",
  "message-queues-async-processing",
  "block-file-object-storage",
  "acid-transactions-consistency",
];

function getNextTopics(currentSlug: string): NextTopicOption[] {
  return RECOMMENDED_SLUGS.filter((slug) => slug !== currentSlug && !MENU_HIDDEN.has(slug) && !MENU_SOON.has(slug))
    .map((slug) => getLesson(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 4)
    .map((item) => ({
      slug: item.slug,
      title: item.title,
      level: item.level,
      href: `/prepare/system-design/topic?topic=${encodeURIComponent(item.slug)}`,
    }));
}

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

  // An opened lesson counts as started. Nothing to show if it fails, so the lesson is never blocked.
  const openedSlug = lesson?.slug;
  useEffect(() => {
    if (openedSlug) backendApi.markTopicStarted(openedSlug).catch((err) => console.warn("Could not mark the topic started:", err));
  }, [openedSlug]);

  // Finishing the lesson marks the topic done and shows an in-page Congratulations screen (never kicks the user back to the dashboard).
  const [saving, setSaving] = useState<"idle" | "saving" | "failed">("idle");
  const [completedSlug, setCompletedSlug] = useState<string | null>(null);
  const [playerKey, setPlayerKey] = useState(0);
  useEffect(() => {
    setCompletedSlug(null);
    setSaving("idle");
  }, [openedSlug]);
  const finish = async (slug: string) => {
    if (saving === "saving") return;
    setSaving("saving");
    try {
      await backendApi.markTopicDone(slug, todayKey());
      setStoredCandidateOverlay(slug, { status: "Practiced", readiness: 100 });
    } catch (err) {
      console.warn("Could not mark the topic done:", err);
      // Say so once and let them retry; a second failure doesn't keep them here.
      if (saving !== "failed") return setSaving("failed");
    }
    setSaving("idle");
    setCompletedSlug(slug);
  };
  const finishLabel =
    saving === "saving" ? "Saving…" : saving === "failed" ? "Not saved. Try again" : "Finish lesson";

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
          {lesson && completedSlug === lesson.slug ? (
            <LessonCompleteCard
              lesson={lesson}
              nextTopics={getNextTopics(lesson.slug)}
              browseHref="/prepare/system-design"
              onReplay={() => {
                if (typeof window !== "undefined") {
                  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#step-1`);
                }
                setCompletedSlug(null);
                setPlayerKey((k) => k + 1);
              }}
              onStartInterview={INTERVIEWS_ENABLED ? () => setTab("interview") : undefined}
            />
          ) : lesson ? (
            <LessonPlayer
              key={`${lesson.slug}-${playerKey}`}
              lesson={lesson}
              crumb="System Design / Lesson"
              onFinish={() => finish(lesson.slug)}
              finishLabel={finishLabel}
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
