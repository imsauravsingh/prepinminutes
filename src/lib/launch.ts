import { READY_LESSON_SLUGS } from "@/content/lessons/ready";
import { ALL_AREAS_ENABLED } from "@/lib/features";
import type { CurriculumHierarchyResponse } from "@/types/curriculum";

const LAUNCH_AREAS = ["system-design"];

export const isAreaOpen = (slug: string) => ALL_AREAS_ENABLED || LAUNCH_AREAS.includes(slug);

/** The areas to plan for. During the launch that is System Design for everyone, whatever their role. */
export const openAreas = (slugs: string[]) => (ALL_AREAS_ENABLED ? slugs : LAUNCH_AREAS);

/** During the launch, only topics that have a lesson, so nobody is sent to an empty page. */
export function launchHierarchy(h: CurriculumHierarchyResponse): CurriculumHierarchyResponse {
  if (ALL_AREAS_ENABLED) return h;
  const categories = h.categories
    .filter((c) => c.slug !== "hidden-topics")
    .map((c) => ({ ...c, topics: c.topics.filter((t) => READY_LESSON_SLUGS.has(t.slug)) }))
    .filter((c) => c.topics.length > 0);
  return { ...h, categories, sections: h.sections?.filter((s) => categories.some((c) => c.section?.slug === s.slug)) };
}
