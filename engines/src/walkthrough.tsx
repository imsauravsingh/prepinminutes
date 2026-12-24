import { enginePage, pick, player } from "./shared/page";
import type { Lesson } from "@/components/lessons/types";
import { tradeoffsTechnologySelectionLesson } from "@/content/lessons/system-design/tradeoffs-technology-selection";
import { CACHE_DOWN_SIM, REPLICATION_SIM } from "@/content/lessons/system-design/distributed-caching-redis";

const cacheChaptersLesson: Lesson = {
  slug: "walkthrough-cache",
  title: "Cache chapters",
  subtitle: "Replication loss and cache-down simulations from Distributed Caching (Redis)",
  level: "Engine demo",
  minutes: 4,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [],
  noLegend: true,
  steps: [
    {
      short: "Loss and outage",
      title: "When Redis fails: what is lost?",
      tag: "TECHNIQUE",
      show: [],
      metrics: {},
      learned: 0,
      text: ["Step through async replication loss, then test how to protect the database when Redis goes down."],
      simChapters: [
        {
          label: "Replication loss",
          instruction: "Press the arrow through 7 frames. See the primary ack before the replica has the write, then WAIT 1.",
          sim: REPLICATION_SIM,
        },
        {
          label: "Cache down",
          instruction: "Switch on each option in turn. Watch the database share against the 10% overload line (2,000 of 20,000/s).",
          sim: CACHE_DOWN_SIM,
        },
      ],
    },
  ],
};

enginePage({
  id: "walkthrough",
  name: "Simulation walkthrough",
  what: "Two or three simulations in chapters that lead to one decision.",
  use: ["First observe, then test load, then change a need.", "One simulation is not enough to decide."],
  avoid: ["One simulation says it all: use PrepSim alone.", "There is no decision at the end: use separate steps."],
  shape: `step.simChapters: [{ label, instruction, sim }]   // 2-3 items; sim is a PrepSim or PrepDB spec`,
  files: ["src/components/lessons/SimulationWalkthrough.tsx", "src/components/sim/PrepSim.tsx"],
  demos: [
    player("Trade-offs", "Next walks the frames, then the chapters. Speed buttons are on top.",
      pick(tradeoffsTechnologySelectionLesson, "Trade-off chapters", (s) => s.simChapters)),
    player("Distributed cache", "Another real set of chapters.", cacheChaptersLesson),
  ],
});
