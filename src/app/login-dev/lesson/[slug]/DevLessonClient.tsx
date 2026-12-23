"use client";

import { useState } from "react";
import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import { LessonCompleteCard, type NextTopicOption } from "@/components/lessons/LessonCompleteCard";
import type { Lesson } from "@/components/lessons/types";

export function DevLessonClient({
  lesson,
  nextTopics,
}: {
  lesson: Lesson;
  nextTopics: NextTopicOption[];
}) {
  const [done, setDone] = useState(false);
  const [run, setRun] = useState(0);

  if (done) {
    return (
      <LessonCompleteCard
        lesson={lesson}
        nextTopics={nextTopics}
        browseHref="/prepare/system-design"
        onReplay={() => {
          if (typeof window !== "undefined") {
            window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#step-1`);
          }
          setDone(false);
          setRun((r) => r + 1);
        }}
      />
    );
  }

  return (
    <LessonPlayer
      key={`${lesson.slug}-${run}`}
      lesson={lesson}
      crumb="Dev preview"
      onFinish={() => setDone(true)}
      finishLabel="Finish lesson"
    />
  );
}
