import { enginePage, pick, player } from "./shared/page";
import { tradeoffsTechnologySelectionLesson as tradeoffs } from "@/content/lessons/system-design/tradeoffs-technology-selection";
import { tcpUdpLesson } from "@/content/lessons/system-design/networking-protocols";
import { circuitBreakerLesson } from "@/content/lessons/system-design/circuit-breaker-bulkhead";

// every lesson today pairs its cards with pictures, so the pictures are dropped to show the cards alone
const picked = pick(tradeoffs, "Explain cards", (s) => s.explain);
const cardsOnly = { ...picked, steps: picked.steps.map((s) => ({ ...s, exchanges: undefined })) };

enginePage({
  id: "prepexplain",
  name: "PrepExplain",
  what: "Worked examples: read the case, think, then reveal the reasoning. Also draws the first overview page.",
  use: ["You want the learner to reason before reading.", "Lesson opening: context, options and stages (overview)."],
  avoid: ["Items must be placed or sorted: use the Board.", "The answer depends on the case the learner picks: use PrepCompare."],
  shape: `step.explain: [{ label, question, example, reasoning }]   // 3-4 cards
step.overview: { title, context, options?, stages: [{ label, summary }], comparisons?, workflow?, infographic?, drill? }`,
  files: ["src/components/lessons/PrepExplain.tsx"],
  demos: [
    player("Explain cards", "Press Next to open each card.", cardsOnly),
    player("Overview page", "The first page of a lesson.", pick(circuitBreakerLesson, "Overview", (s) => s.overview)),
    player("Overview with infographic", "Two workflow tabs, then infographic panels.", pick(tcpUdpLesson, "Workflows", (s) => s.overview)),
    player("Cards beside pictures", "Cards as the second tab next to diagrams: open \"Worked example\".",
      pick(circuitBreakerLesson, "With pictures", (s) => s.explain && s.exchanges)),
  ],
});
