import { enginePage, pick, player } from "./shared/page";
import { cachingFundamentalsLesson as caching } from "@/content/lessons/system-design/caching-fundamentals";

enginePage({
  id: "lesson-player",
  name: "Lesson player and button bar",
  what: "The shell of every lesson: header, stage, side panel, stepper, and one Back / Next bar on top (LessonBar).",
  use: ["Every lesson. It picks the engine from the fields in each step."],
  avoid: ["Do not add your own Back / Next buttons inside lesson content."],
  shape: `Lesson: { slug, title, subtitle, level, minutes, nodes, links, metricsSpec, learn, steps }
Step: { short, tag, title, show, metrics, text, learned, note? }  + at most one stage:
      board | explain | compare | exchanges | sim | simChapters | database | overview | (diagram)
metrics: drawn as one shared row of labelled figures (same design in every lesson).`,
  files: [
    "src/components/lessons/LessonPlayer.tsx",
    "src/components/lessons/LessonBar.tsx",
    "src/components/lessons/subSteps.ts",
    "src/components/lessons/types.ts",
  ],
  demos: [
    player("A full lesson", "Caching fundamentals. Next walks points inside a step, then the next step.", caching),
    player("Sub-steps", "Rows and cards open one by one with Next.",
      pick(caching, "Sub-steps", (s) => s.board?.mode === "columns", (s) => s.focus)),
  ],
});
