import type { Lesson } from "@/components/lessons/types";
import { introSystemDesignLesson } from "./system-design/intro-system-design";
import { loadBalancersLesson } from "./system-design/load-balancers-traffic";
import { requirementsLesson } from "./system-design/requirements-engineering";
import { estimationLesson } from "./system-design/back-of-envelope-estimation";

/** Lessons keyed by curriculum topic slug. */
const LESSONS: Record<string, Lesson> = {
  [introSystemDesignLesson.slug]: introSystemDesignLesson,
  [loadBalancersLesson.slug]: loadBalancersLesson,
  [requirementsLesson.slug]: requirementsLesson,
  [estimationLesson.slug]: estimationLesson,
};

export function getLesson(topicSlug: string | null | undefined): Lesson | null {
  return (topicSlug && LESSONS[topicSlug]) || null;
}
