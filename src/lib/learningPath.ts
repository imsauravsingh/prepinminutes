/**
 * One area as a learning path: its sections in order, with every topic tagged by how much it matters.
 * Topics without a lesson stay in the path as "coming soon", so candidates see what is ahead.
 */

import type { AreaTopic, TopicStatus } from "@/lib/prepPlan";
import { getPracticeSessionUrl } from "@/lib/practice-router";
import type { CurriculumHierarchyResponse } from "@/types/curriculum";

export type Importance = "core" | "recommended" | "extra";

export type PathTopic = {
  slug: string;
  title: string;
  /** Curriculum category, so links to a category can find its first topic. */
  categorySlug: string;
  sectionName: string;
  importance: Importance;
  durationMin: number;
  href: string;
  status: TopicStatus;
  /** False while the topic has no lesson. */
  ready: boolean;
};

export type PathSection = { slug: string; name: string; topics: PathTopic[] };

const importanceOf = (priority: string): Importance => (priority === "P0" ? "core" : priority === "P1" ? "recommended" : "extra");

/**
 * `openTopics` are the topics the candidate can study now, with their status.
 * `practiced` marks finished topics that have no lesson yet, so they still count as done.
 */
export function buildLearningPath(
  hierarchy: CurriculumHierarchyResponse,
  openTopics: AreaTopic[],
  practiced: ReadonlySet<string>,
): PathSection[] {
  const open = new Map(openTopics.map((t) => [t.slug, t]));
  const sections = new Map<string, PathSection & { order: number }>();
  const categories = hierarchy.categories
    .filter((c) => c.slug !== "hidden-topics")
    .sort((a, b) => (a.section?.order ?? 0) - (b.section?.order ?? 0) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  categories.forEach((c, i) => {
    // Areas without learning sections use their categories instead.
    const { slug, name, order } = c.section ?? { slug: c.slug, name: c.name, order: i };
    const section = sections.get(slug) ?? { slug, name, order, topics: [] };
    sections.set(slug, section);
    for (const t of c.topics) {
      const own = open.get(t.slug);
      section.topics.push({
        slug: t.slug,
        title: t.title,
        categorySlug: c.slug,
        sectionName: name,
        importance: importanceOf(String(t.priority)),
        durationMin: Number(t.durationMin) || 15,
        href: own?.href ?? getPracticeSessionUrl(hierarchy.domainSlug, t.slug),
        status: own?.status ?? (practiced.has(t.slug) ? "done" : "not-started"),
        ready: Boolean(own),
      });
    }
  });
  return Array.from(sections.values()).filter((s) => s.topics.length > 0);
}

/** Every visible topic in the area (lesson or not), and how many of them are done. */
export function countTopics(hierarchy: CurriculumHierarchyResponse, practiced: ReadonlySet<string>) {
  const topics = hierarchy.categories.filter((c) => c.slug !== "hidden-topics").flatMap((c) => c.topics);
  return { done: topics.filter((t) => practiced.has(t.slug)).length, total: topics.length };
}

const STUDY_RANK: Record<Importance, number> = { core: 1, recommended: 2, extra: 3 };

/** Lessons left, in the order to study them: started ones, then Core, Recommended and Extra, each in path order. */
export function studyQueue(sections: PathSection[]): PathTopic[] {
  const rank = (t: PathTopic) => (t.status === "in-progress" ? 0 : STUDY_RANK[t.importance]);
  return sections
    .flatMap((s) => s.topics)
    .filter((t) => t.ready && t.status !== "done")
    .sort((a, b) => rank(a) - rank(b));
}
