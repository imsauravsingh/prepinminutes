import { getLesson } from "@/content/lessons";
import { MENU_HIDDEN, MENU_SOON, ORDERED_TOPIC_SLUGS } from "@/lib/menuLabels";
import type { NextTopicOption } from "@/components/lessons/LessonCompleteCard";

export interface OrderedTopicCandidate {
  slug: string;
  title?: string;
  ready?: boolean;
}

/**
 * Picks up to `limit` upcoming topics AFTER `currentSlug` in curriculum order.
 * Priority:
 *  1) Upcoming (after currentSlug) topics that are NOT yet completed
 *  2) Earlier topics that are NOT yet completed (if user jumped ahead)
 *  3) Upcoming topics after currentSlug (if user finished almost everything)
 * Always excludes `currentSlug`, `MENU_HIDDEN`, `MENU_SOON`, and slugs without a real lesson.
 */
export function getUpcomingTopics({
  currentSlug,
  orderedTopics,
  doneSlugs,
  hrefFor,
  limit = 4,
}: {
  currentSlug: string;
  orderedTopics?: readonly OrderedTopicCandidate[];
  doneSlugs?: ReadonlySet<string>;
  hrefFor: (slug: string) => string;
  limit?: number;
}): NextTopicOption[] {
  const source: readonly OrderedTopicCandidate[] =
    orderedTopics && orderedTopics.length > 0
      ? orderedTopics
      : ORDERED_TOPIC_SLUGS.map((slug) => ({ slug, ready: true }));

  const valid = source.filter(
    (t) =>
      t.slug !== currentSlug &&
      !MENU_HIDDEN.has(t.slug) &&
      !MENU_SOON.has(t.slug) &&
      t.ready !== false &&
      Boolean(getLesson(t.slug)),
  );

  // Deduplicate while preserving exact curriculum order.
  const seen = new Set<string>();
  const unique = valid.filter((t) => {
    if (seen.has(t.slug)) return false;
    seen.add(t.slug);
    return true;
  });

  // Find current topic position in the full unfiltered order so "upcoming" stays accurate.
  const fullIndex = source.findIndex((t) => t.slug === currentSlug);
  const fullPos = new Map<string, number>();
  source.forEach((t, i) => {
    if (!fullPos.has(t.slug)) fullPos.set(t.slug, i);
  });

  const after =
    fullIndex >= 0 ? unique.filter((t) => (fullPos.get(t.slug) ?? -1) > fullIndex) : unique;
  const before =
    fullIndex >= 0 ? unique.filter((t) => (fullPos.get(t.slug) ?? -1) < fullIndex) : [];

  const isDone = (slug: string) => Boolean(doneSlugs?.has(slug));

  const ranked = [
    ...after.filter((t) => !isDone(t.slug)),
    ...before.filter((t) => !isDone(t.slug)),
    ...after.filter((t) => isDone(t.slug)),
  ];

  // Final dedupe & map to LessonCompleteCard option cards.
  const picked: NextTopicOption[] = [];
  const used = new Set<string>();
  for (const cand of ranked) {
    if (used.has(cand.slug)) continue;
    const lesson = getLesson(cand.slug);
    if (!lesson) continue;
    used.add(cand.slug);
    picked.push({
      slug: lesson.slug,
      title: cand.title || lesson.title,
      level: lesson.level,
      href: hrefFor(lesson.slug),
    });
    if (picked.length >= limit) break;
  }
  return picked;
}
