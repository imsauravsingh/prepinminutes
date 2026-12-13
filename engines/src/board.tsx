import { enginePage, pick, player } from "./shared/page";
import type { LessonStep } from "@/components/lessons/types";
import { cachingFundamentalsLesson } from "@/content/lessons/system-design/caching-fundamentals";
import { cdnEdgeCachingLesson } from "@/content/lessons/system-design/cdn-edge-caching";
import { urlShortenerLesson } from "@/content/lessons/system-design/url-shortener";
import { tradeoffsTechnologySelectionLesson } from "@/content/lessons/system-design/tradeoffs-technology-selection";

const mode = (m: string) => (s: LessonStep) => s.board?.mode === m;

enginePage({
  id: "board",
  name: "Board",
  what: "Cards in place of a diagram. For comparing, sorting, choosing and recalling.",
  use: ["columns: compare 3 options row by row.", "sort: put items in the right group.", "pick: choose one and see the cost.",
    "flip: recall before reading.", "brief: open a practice problem."],
  avoid: ["Something moves between parts: use a diagram.", "You need a worked example with a reveal: use PrepExplain."],
  shape: `step.board:
  { mode: "columns", columns: [{ id, label }], cards: [{ id, text, col }], compare?: { rows, guided, notes, summary } }
  { mode: "sort", columns, cards: [{ id, text, col, why }] }
  { mode: "pick", options: [{ id, label, rows: [[k, v, tone?]], verdict }], start: null }
  { mode: "flip", cards: [{ id, text, back }] }
  { mode: "brief", what, jobs, scope, cards }`,
  files: ["src/components/lessons/Board.tsx", "src/components/lessons/types.ts"],
  demos: [
    player("Compare (columns)", "Press Next to reveal one row at a time.",
      pick(cachingFundamentalsLesson, "Compare columns", mode("columns"))),
    player("Sort", "Tap a card, then a column.", pick(cachingFundamentalsLesson, "Sort cards", mode("sort"))),
    player("Pick", "Choose an option to see its cost.", pick(cdnEdgeCachingLesson, "Pick one", mode("pick"))),
    player("Guided pick", "Walk the options in order.",
      pick(tradeoffsTechnologySelectionLesson, "Guided pick", (s) => s.board?.mode === "pick" && s.board.guided)),
    player("Flip", "Tap a card to see the answer.", pick(cachingFundamentalsLesson, "Flip cards", mode("flip"))),
    player("Brief", "The opening of a practice problem.", pick(urlShortenerLesson, "Problem brief", mode("brief"))),
  ],
});
