import { READY_LESSON_SLUGS } from "@/content/lessons/ready";
import { MENU_HIDDEN, MENU_LABELS, MENU_SOON, ORDERED_TOPIC_SLUGS } from "@/lib/menuLabels";
import type { NextTopicOption } from "@/components/lessons/LessonCompleteCard";

export interface OrderedTopicCandidate {
  slug: string;
  title?: string;
  level?: string;
  ready?: boolean;
}

/**
 * Picks up to `limit` upcoming topics AFTER `currentSlug` in curriculum order.
 * Uses `READY_LESSON_SLUGS` (not the static `index.ts` map) so dynamic-only lessons
 * served from Redis/Postgres still appear in "Jump straight to another topic".
 * Priority:
 *  1) Upcoming (after currentSlug) topics that are NOT yet completed
 *  2) Earlier topics that are NOT yet completed (if user jumped ahead)
 *  3) Upcoming topics after currentSlug (if user finished almost everything)
 * Always excludes `currentSlug`, `MENU_HIDDEN`, `MENU_SOON`, and slugs without a lesson.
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
      : ORDERED_TOPIC_SLUGS.map((slug) => ({ slug, ready: READY_LESSON_SLUGS.has(slug) }));

  const valid = source.filter(
    (t) =>
      t.slug !== currentSlug &&
      !MENU_HIDDEN.has(t.slug) &&
      !MENU_SOON.has(t.slug) &&
      t.ready !== false &&
      READY_LESSON_SLUGS.has(t.slug),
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
    used.add(cand.slug);
    picked.push({
      slug: cand.slug,
      title: cand.title || MENU_LABELS[cand.slug] || cand.slug,
      level: cand.level || "System Design",
      href: hrefFor(cand.slug),
    });
    if (picked.length >= limit) break;
  }
  return picked;
}
