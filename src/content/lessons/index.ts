import type { Lesson } from "@/components/lessons/types";
import { loadBalancersLesson } from "./system-design/load-balancers-traffic";

/** Lessons keyed by curriculum topic slug. */
const LESSONS: Record<string, Lesson> = {
  [loadBalancersLesson.slug]: loadBalancersLesson,
};

export function getLesson(topicSlug: string | null | undefined): Lesson | null {
  return (topicSlug && LESSONS[topicSlug]) || null;
}
