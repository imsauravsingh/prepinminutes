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

  return (
    <LessonPlayer
      key={lesson.slug}
      lesson={lesson}
      crumb="Dev preview"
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
