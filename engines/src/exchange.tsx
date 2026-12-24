import { enginePage, pick, player } from "./shared/page";
import type { LessonStep } from "@/components/lessons/types";
import { apiCommunicationLesson } from "@/content/lessons/system-design/api-communication-fundamentals";
import { tradeoffsTechnologySelectionLesson as tradeoffs } from "@/content/lessons/system-design/tradeoffs-technology-selection";
import { AUTO_SCALING_DEMO } from "@/content/lessons/system-design/auto-scaling-elasticity";

const messages = (s: LessonStep) => s.exchanges?.some((e) => e.messages);
const pictures = (s: LessonStep) => s.exchanges?.some((e) => e.topology);

enginePage({
  id: "exchange",
  name: "Exchange diagrams",
  what: "Small flat pictures: who sends what to whom, or a box-and-arrow layout. Paired with a board or cards.",
  use: ["Show 2-3 small cases side by side.", "Show the finished design in a recap."],
  avoid: ["You need moving traffic and states: use a PrepFlow diagram.", "More than a few boxes: split the picture."],
  shape: `step.exchanges: [
  { name, caller, service, messages: [{ direction: "send"|"receive", label }], takeaway }
  { name, topology: "cache"|"replica"|"queue"|"shard" | { nodes: [[x, y, label, sub?]], edges: [[from, to, label?, dashed?]], description }, wide?, takeaway } ]`,
  files: ["src/components/lessons/ExchangeView.tsx", "src/components/lessons/ScalingTopology.tsx"],
  demos: [
    player("Messages", "Request and reply direction.", pick(apiCommunicationLesson, "Message diagrams", messages)),
    player("Layouts", "Box-and-arrow pictures.", pick(AUTO_SCALING_DEMO, "Layout diagrams", pictures)),
    player("Trade-off layouts", "Scaling layouts.", pick(tradeoffs, "Scaling layouts", pictures)),
  ],
});
