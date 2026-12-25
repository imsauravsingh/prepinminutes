"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Mic, ShieldCheck } from "lucide-react";
import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import { LessonCompleteCard, type NextTopicOption } from "@/components/lessons/LessonCompleteCard";
import { MarkCompleteQuizModal } from "@/components/lessons/MarkCompleteQuizModal";
import { getLesson } from "@/content/lessons";
import { getCachedLesson, fetchLesson, prefetchLesson } from "@/lib/lessonLoader";
import { SystemDesignWorkspace } from "./SystemDesignWorkspace";
import { backendApi } from "@/lib/api-client";
import { INTERVIEWS_ENABLED } from "@/lib/features";
import { todayKey } from "@/hooks/usePrepDashboard";
import { setStoredCandidateOverlay } from "@/hooks/useCurriculum";
import { useAreaDetail } from "@/hooks/useAreaDetail";
import { getUpcomingTopics } from "@/lib/upcomingTopics";
import { LessonComingSoon } from "@/components/practice/LessonComingSoon";

type Tab = "learn" | "interview";

/** System Design topic page: learn the topic first, then take the interview. */
export function SystemDesignTopicTabs() {
  const router = useRouter();
  const params = useSearchParams();
  // Links without a topic ("Continue to System Design") open the load balancing lesson while interviews are off.
  const topicSlug = params?.get("topic") || params?.get("topicSlug") || (INTERVIEWS_ENABLED ? null : "load-balancers-traffic");
  // Seed initial state from static map only so SSR HTML matches first client render (zero hydration mismatch).
  const [lesson, setLesson] = useState(() => getLesson(topicSlug));
  const [lessonLoading, setLessonLoading] = useState(() => Boolean(topicSlug && !getLesson(topicSlug)));
  useEffect(() => {
    let active = true;
    const initial = getCachedLesson(topicSlug);
    setLesson(initial);
    setLessonLoading(Boolean(topicSlug && !initial));
    if (!topicSlug) return;
    fetchLesson(topicSlug, process.env.NODE_ENV === "production" ? undefined : { bypassCache: true }).then((res) => {
      if (!active) return;
      if (res.lesson) setLesson(res.lesson);
      setLessonLoading(false);
    });
    return () => {
      active = false;
    };
  }, [topicSlug]);
  const { detail, practiced } = useAreaDetail("system-design");
  const orderedTopics = detail?.navSections?.flatMap((sec) =>
    sec.categories.flatMap((cat) =>
      cat.topics.map((t) => ({ slug: t.slug, title: t.title, ready: t.ready })),
    ),
  );
  const nextTopics: NextTopicOption[] = lesson
    ? getUpcomingTopics({
        currentSlug: lesson.slug,
        orderedTopics,
        doneSlugs: practiced,
        hrefFor: (slug) => `/prepare/system-design/topic?topic=${encodeURIComponent(slug)}`,
      })
    : [];
  useEffect(() => {
    nextTopics.slice(0, 2).forEach((t) => prefetchLesson(t.slug));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.slug, nextTopics.map((t) => t.slug).join(",")]);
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

  // Finishing the lesson immediately saves completion and shows the in-page celebration right where the diagram sits.
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [completedSlug, setCompletedSlug] = useState<string | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  useEffect(() => {
    setCompletedSlug(null);
    setSaveState("idle");
  }, [openedSlug]);
  const persistDone = async (slug: string) => {
    setSaveState("saving");
    try {
      await backendApi.markTopicDone(slug, todayKey());
      setStoredCandidateOverlay(slug, { status: "Practiced", readiness: 100 });
      setSaveState("saved");
    } catch (err) {
      console.warn("Could not mark the topic done:", err);
      setSaveState("failed");
    }
  };
  const finish = async (slug: string) => {
    if (saveState === "saving") return;
    setCompletedSlug(slug);
    await persistDone(slug);
  };
  const finishLabel =
    saveState === "saving" ? "Saving…" : saveState === "failed" ? "Not saved. Try again" : "Finish lesson";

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
            <>
              {completedSlug !== lesson.slug && (
                <div className="mb-3 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setQuizOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d6c6] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-ink hover:border-brand/50 hover:bg-[#fff7f3]"
                  >
                    <ShieldCheck className="size-3.5 text-brand" aria-hidden="true" />
                    Mark complete (3-question check)
                  </button>
                </div>
              )}
              <LessonPlayer
                key={lesson.slug}
                lesson={lesson}
                crumb="System Design / Lesson"
                onFinish={() => finish(lesson.slug)}
                finishLabel={finishLabel}
                completed={completedSlug === lesson.slug}
                onDismissComplete={() => setCompletedSlug(null)}
                completeContent={
                  <LessonCompleteCard
                    embedded
                    lesson={lesson}
                    nextTopics={nextTopics}
                    saveState={saveState === "failed" ? "failed" : saveState === "saving" ? "saving" : "saved"}
                    onRetrySave={() => persistDone(lesson.slug)}
                    onStartInterview={INTERVIEWS_ENABLED ? () => setTab("interview") : undefined}
                  />
                }
              />
              <MarkCompleteQuizModal
                slug={lesson.slug}
                topicTitle={lesson.title}
                open={quizOpen}
                onClose={() => setQuizOpen(false)}
                onPassed={() => {
                  setStoredCandidateOverlay(lesson.slug, { status: "Practiced", readiness: 100 });
                  setCompletedSlug(lesson.slug);
                  setSaveState("saved");
                }}
              />
            </>
          ) : lessonLoading ? (
            <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-[#ede6db] bg-white p-8">
              <div className="h-5 w-48 animate-pulse rounded bg-[#f1ebe2]" />
              <div className="mt-4 h-64 w-full animate-pulse rounded-xl bg-[#f7f3ec]" />
            </div>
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
