import { enginePage, pick, player } from "./shared/page";
import type { Lesson } from "@/components/lessons/types";
import type { DatabaseLesson } from "@/components/database/types";
import { cartLesson } from "@/components/database/cartLesson";
import { ORDER_PAGE_SIM, databaseIndexingLesson } from "@/content/lessons/system-design/database-indexing-optimization";
import { READ_ANOMALY_DB, WRITE_ANOMALY_DB } from "@/content/lessons/system-design/acid-transactions-consistency";
import { requirementsLesson } from "@/content/lessons/system-design/requirements-engineering";

const lab = (title: string, database: DatabaseLesson): Lesson => ({
  slug: "prepdb",
  title,
  subtitle: "Follow rows from the table to the screen",
  level: "Engine demo",
  minutes: 2,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [],
  noLegend: true,
  steps: [{ short: title, title, tag: "TECHNIQUE", show: [], metrics: {}, learned: 0, text: ["Press Next to follow each frame."], database }],
});

enginePage({
  id: "prepdb",
  name: "PrepDB",
  what: "Database rows that fly from table to result to the app. Use it for every database lesson.",
  use: ["Queries, joins, indexes, sorting, pages.", "Transactions: two sessions reading and writing."],
  avoid: ["No rows are involved: use PrepSim or a diagram.", "You only compare database types: use the Board."],
  shape: `step.database (DatabaseLesson): a numeric sort/page example, or written event sequences
  scenarios: [{ frames: [{ tables, flights?, packet?, callouts? }] }]
  overview.drill: the same spec, shown with a step guide`,
  files: ["src/components/database/PrepDB.tsx", "src/components/database/PrepDBGuide.tsx", "src/components/database/types.ts"],
  demos: [
    player("Cart reads", "A stored row is not on screen until the app asks.", lab("Cart reads", cartLesson)),
    player("Sort and page", "ORDER BY, then LIMIT and OFFSET.", lab("Sort, then cut", ORDER_PAGE_SIM)),
    player("Index chapters", "PrepDB inside a walkthrough.",
      pick(databaseIndexingLesson, "Indexing", (s) => s.simChapters?.some((c) => c.sim.kind === "database"))),
    player("Transactions (read bugs)", "Two connections: dirty read, non-repeatable read, phantom.", lab("Read bugs", READ_ANOMALY_DB)),
    player("Transactions (write bugs)", "Two connections: lost update and write skew.", lab("Write bugs", WRITE_ANOMALY_DB)),
    player("Drill with guide", "A PrepDB drill on a lesson's first page.",
      pick(requirementsLesson, "Drill with guide", (s) => s.overview?.drill)),
  ],
});
