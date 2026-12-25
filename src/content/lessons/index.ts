import type { Lesson } from "@/components/lessons/types";
import { tradeoffsTechnologySelectionLesson } from "./system-design/tradeoffs-technology-selection";
import { apiCommunicationLesson } from "./system-design/api-communication-fundamentals";
import { dataSerializationLesson } from "./system-design/data-serialization-schema";

/**
 * Static fallback map keyed by curriculum topic slug.
 *
 * ALL 81 non-hidden System Design lessons (16 Fundamentals, 17 Intermediate,
 * 22 Advanced, 25 Practice, and `intro-system-design`) have been upgraded and
 * removed from this static map. They are served 100% dynamically via:
 *   Redis `lesson:live:{slug}` -> Postgres `topic_lessons` -> `GET /api/curriculum/topic/:slug/lesson`
 *
 * Only the 3 `MENU_HIDDEN` Intermediate lessons remain here untouched.
 */
const LESSONS: Record<string, Lesson> = {
  // MENU_HIDDEN Intermediate (3)
  [tradeoffsTechnologySelectionLesson.slug]: tradeoffsTechnologySelectionLesson,
  [apiCommunicationLesson.slug]: apiCommunicationLesson,
  [dataSerializationLesson.slug]: dataSerializationLesson,
};

export function getLesson(topicSlug: string | null | undefined): Lesson | null {
  return (topicSlug && LESSONS[topicSlug]) || null;
}
