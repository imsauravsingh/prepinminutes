import { enginePage, pick, player } from "./shared/page";
import { apiCommunicationLesson } from "@/content/lessons/system-design/api-communication-fundamentals";
import { circuitBreakerLesson } from "@/content/lessons/system-design/circuit-breaker-bulkhead";

enginePage({
  id: "prepcompare",
  name: "PrepCompare",
  what: "Choose between options for a given situation. Each case shows the best fit and why.",
  use: ["The right answer changes with the situation.", "Practice the interview question \"which would you pick?\"."],
  avoid: ["A fixed row-by-row comparison: use Board columns.", "One choice with its cost: use Board pick."],
  shape: `step.compare: { subject, question, cases: [{ title, signal, bestFit, situation, rationale, reconsider, exchange? }] }`,
  files: ["src/components/lessons/PrepCompare.tsx"],
  demos: [
    player("With message flow", "Each case replays a two-party flow.",
      pick(apiCommunicationLesson, "Choose an API style", (s) => s.compare)),
    player("Another case set", "Resilience choices.", pick(circuitBreakerLesson, "Choose a guard", (s) => s.compare)),
  ],
});
