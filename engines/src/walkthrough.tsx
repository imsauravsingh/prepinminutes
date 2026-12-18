import { enginePage, pick, player } from "./shared/page";
import { tradeoffsTechnologySelectionLesson } from "@/content/lessons/system-design/tradeoffs-technology-selection";
import { distributedCachingLesson } from "@/content/lessons/system-design/distributed-caching-redis";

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
    player("Distributed cache", "Another real set of chapters.",
      pick(distributedCachingLesson, "Cache chapters", (s) => s.simChapters)),
  ],
});
