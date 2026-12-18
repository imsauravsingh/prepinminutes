/* Run by build.mjs: finds which lessons use each engine, so the pages never go out of date. */
import { getLesson } from "@/content/lessons";
import { READY_LESSON_SLUGS } from "@/content/lessons/ready";
import { allInfographics } from "@/content/infographics";
import type { LessonStep } from "@/components/lessons/types";

const chapters = (s: LessonStep) => s.simChapters ?? [];
const uses: Record<string, (s: LessonStep) => unknown> = {
  "lesson-player": () => true,
  "prepflow-diagram": (s) => s.show.length && !s.board && !s.sim && !s.simChapters && !s.database && !s.explain && !s.compare,
  "try-it": (s) => s.config,
  board: (s) => s.board,
  prepsim: (s) => s.sim || chapters(s).some((c) => c.sim.kind !== "database"),
  walkthrough: (s) => s.simChapters,
  prepdb: (s) => s.database || s.overview?.drill || chapters(s).some((c) => c.sim.kind === "database"),
  prepworkflow: (s) => s.overview?.workflow,
  prepexplain: (s) => s.explain || s.overview,
  prepcompare: (s) => s.compare,
  decide: (s) => s.scene?.kind === "decide",
  exchange: (s) => s.exchanges,
  prepmotion: () => false,
};

export function usage(): Record<string, string[]> {
  const lessons = [...READY_LESSON_SLUGS].sort().flatMap((slug) => getLesson(slug) ?? []);
  const out = Object.fromEntries(
    Object.entries(uses).map(([engine, has]) => [engine, lessons.filter((l) => l.steps.some(has)).map((l) => l.slug)]),
  );
  out.infographic = allInfographics().map((i) => i.slug);
  return out;
}
