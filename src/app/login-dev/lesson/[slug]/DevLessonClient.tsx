"use client";

import { useEffect, useState } from "react";
import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import { LessonCompleteCard, type NextTopicOption } from "@/components/lessons/LessonCompleteCard";
import type { Lesson } from "@/components/lessons/types";
import { fetchLesson, getCachedLesson } from "@/lib/lessonLoader";

export function DevLessonClient({
  slug,
  initialLesson,
  nextTopics,
}: {
  slug: string;
  initialLesson: Lesson | null;
  nextTopics: NextTopicOption[];
}) {
  const [lesson, setLesson] = useState<Lesson | null>(initialLesson);
  const [source, setSource] = useState<string>(initialLesson ? "static" : "loading");
  const [version, setVersion] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    const cached = initialLesson ?? getCachedLesson(slug);
    if (cached) setLesson(cached);
    fetchLesson(slug, { bypassCache: true }).then((res) => {
      if (!active) return;
      if (res.lesson) setLesson(res.lesson);
      setSource(res.source);
      setVersion(res.version);
    });
    return () => {
      active = false;
    };
  }, [slug, initialLesson]);

  if (source === "loading" && !lesson) {
    return (
      <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-[#ede6db] bg-white p-8">
        <div className="h-5 w-48 animate-pulse rounded bg-[#f1ebe2]" />
        <div className="mt-4 h-64 w-full animate-pulse rounded-xl bg-[#f7f3ec]" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="mx-auto mt-10 max-w-md rounded-2xl border border-[#ede6db] bg-white p-8 text-center">
        <h2 className="text-lg font-bold text-ink">Lesson not found</h2>
        <p className="mt-1 text-sm text-ink-muted">No static or dynamic lesson found for &quot;{slug}&quot;.</p>
      </div>
    );
  }

  const crumb = `Dev preview · ${source}${version != null ? ` v${version}` : ""}`;

  return (
    <LessonPlayer
      key={lesson.slug}
      lesson={lesson}
      crumb={crumb}
      onFinish={() => setDone(true)}
      finishLabel="Finish lesson"
      completed={done}
      onDismissComplete={() => setDone(false)}
      completeContent={
        <LessonCompleteCard
          embedded
          lesson={lesson}
          nextTopics={nextTopics}
          saveState="saved"
        />
      }
    />
  );
}
