import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import type { Lesson } from "@/components/lessons/types";
import { cartLesson } from "@/components/database/cartLesson";
import { ORDER_PAGE_SIM } from "@/content/lessons/system-design/database-indexing-optimization";

/** The engine's own demo, shown in the real lesson player so it always has the size a candidate sees. */
const lab: Lesson = {
  slug: "prepdb",
  title: "PrepDB",
  subtitle: "Follow a query from stored rows to the screen your customer sees",
  level: "Engine lab",
  minutes: 3,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "A screen shows the answer to its last query, not the live table",
    "Sorting happens before the cut, so it decides which rows come back",
  ],
  noLegend: true,
  steps: [
    {
      short: "Cart reads",
      title: "How does a cart row reach the screen?",
      tag: "PROBLEM",
      show: [],
      metrics: {},
      text: [
        "The app cannot look inside the table. It sends a <b>query</b>, and the database sends back copies of the matching rows.",
        "Watch the fourth step. A new row is stored, yet the screen keeps its old answer until the app asks again.",
      ],
      learned: 1,
      database: cartLesson,
    },
    {
      short: "Order and page",
      title: "Sort first, then cut",
      tag: "TECHNIQUE",
      show: [],
      metrics: {},
      text: [
        "<code>ORDER BY</code> arranges the result. The stored table does not move.",
        "<code>LIMIT</code> and <code>OFFSET</code> cut the sorted rows, so the sort decides which rows the app receives. Change the sort or the page and follow the same rows.",
      ],
      learned: 2,
      database: ORDER_PAGE_SIM,
    },
  ],
};

export default function PrepDBLab() {
  return (
    <main style={{ padding: 16 }}>
      <LessonPlayer lesson={lab} crumb="Engines" />
    </main>
  );
}
