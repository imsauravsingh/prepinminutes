import { enginePage, pick, player } from "./shared/page";
import { LOAD_BALANCERS_DEMO as loadBalancersLesson } from "@/content/lessons/system-design/load-balancers-traffic";
import { apiGatewayLesson } from "@/content/lessons/system-design/api-gateway-reverse-proxy";
import { INTRO_SD_DEMO as introSystemDesignLesson } from "@/content/lessons/system-design/intro-system-design";
import { consistentHashingLesson } from "@/content/lessons/system-design/consistent-hashing";

const ring = consistentHashingLesson.nodes.filter((n) => n.shape === "ring").map((n) => n.id);

enginePage({
  id: "prepflow-diagram",
  name: "PrepFlow diagram",
  what: "An isometric diagram with moving dots. It shows how parts talk to each other, one step at a time.",
  use: ["Something moves between parts: request, reply, failure.", "You build a system up step by step."],
  avoid: [
    "You compare or sort ideas: use the Board.",
    "A number changes over time: use PrepSim.",
    "Table rows move: use PrepDB.",
  ],
  shape: `lesson: { nodes: [{ id, label, shape, color, u, v }], links: [{ a, b, via?, branch? }] }
step: { show: [ids], flows: [{ from, to, kind, label? }], state: { id: "busy"|"down"|"ok"|"ghost" },
        badges, captions, meters, queues, panels, rings, focus: [{ id, label, text, view }] }`,
  files: ["src/components/lessons/scene.ts", "src/components/lessons/layout.ts", "src/components/lessons/LessonPlayer.tsx"],
  demos: [
    player("Flows and states", "Moving dots, busy and down blocks. Press Next.", pick(loadBalancersLesson, "Flows and states",
      (s) => s.flows?.length, (s) => Object.values(s.state ?? {}).includes("busy"), (s) => Object.values(s.state ?? {}).includes("down"))),
    player("Tap targets (focus)", "Buttons under the diagram redraw it with another case.",
      pick(apiGatewayLesson, "Tap targets", (s) => s.focus)),
    player("Queues and meters", "Waiting messages and load meters on blocks.",
      pick(introSystemDesignLesson, "Queues and meters", (s) => s.queues, (s) => s.meters)),
    player("Hash ring", "The ring shape, with arcs and keys.",
      pick(consistentHashingLesson, "Hash ring", (s) => s.show.some((id) => ring.includes(id)) && !s.sim && !s.board,
        (s) => s.rings && !s.sim && !s.board)),
  ],
});
