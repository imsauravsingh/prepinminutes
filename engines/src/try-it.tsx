import { enginePage, pick, player } from "./shared/page";
import { LOAD_BALANCERS_DEMO as loadBalancersLesson } from "@/content/lessons/system-design/load-balancers-traffic";
import { availabilityLesson } from "@/content/lessons/system-design/availability-reliability-durability";
import { estimationLesson } from "@/content/lessons/system-design/back-of-envelope-estimation";

const tryStep = <T extends { config?: { try?: unknown } }>(s: T) => s.config?.try;

enginePage({
  id: "try-it",
  name: "Try It",
  what: "Controls beside a PrepFlow diagram. The learner changes a setting and sees what happens.",
  use: ["The question is \"what happens if…\".", "A small rules module can compute the answer."],
  avoid: ["The story is fixed: use a plain diagram.", "You want weighted live traffic and counters: use PrepSim live."],
  shape: `lesson.config: { rules: "cache", controls: [{ id, kind: "slider"|"stepper"|"choice"|"toggle"|"event", label }] }
step.config: { set: { hitRatio: 80 }, lock?, hide?, try?: { control, text } }
rules module: src/components/lessons/rules/<id>.ts`,
  files: [
    "src/components/lessons/TryIt.tsx",
    "src/components/lessons/useLessonConfig.ts",
    "src/components/lessons/rules/",
  ],
  demos: [
    player("Slider: nines", "Change the nines. Watch the downtime per year and per month.",
      pick(availabilityLesson, "Nines to minutes", tryStep)),
    player("Load balancer", "Change servers and the balancing rule. Send failures.",
      pick(loadBalancersLesson, "Load balancer", tryStep)),
    player("Estimation", "Numbers in, capacity out.", pick(estimationLesson, "Estimation", tryStep)),
  ],
});
