import { enginePage, pick, player } from "./shared/page";
import { PrepWorkflow } from "@/components/workflow/PrepWorkflow";
import { releaseWorkflow } from "@/components/workflow/releaseWorkflow";
import { apiGatewayLesson } from "@/content/lessons/system-design/api-gateway-reverse-proxy";
import { apiGatewayWorkflow } from "@/content/lessons/system-design/workflows/api-gateway";
import { reverseProxyWorkflow } from "@/content/lessons/system-design/workflows/reverse-proxy";
import { asyncQueueWorkflow } from "@/content/lessons/system-design/workflows/async-queue";
import { syncCompareWorkflow } from "@/content/lessons/system-design/workflows/sync-compare";
import { compareWorkflow } from "@/content/lessons/system-design/workflows/http-compare";
import { transportCompareWorkflow } from "@/content/lessons/system-design/workflows/transport-compare";
import styles from "@/app/prepworkflow/page.module.css";

const solo = (label: string, note: string, spec: Parameters<typeof PrepWorkflow>[0]["spec"]) => ({
  label,
  note,
  view: () => (
    <div className={styles.page}>
      <PrepWorkflow spec={spec} />
    </div>
  ),
});

enginePage({
  id: "prepworkflow",
  name: "PrepWorkflow",
  what: "One running system at four zoom levels: loop, safe box, many in a line, feedback.",
  use: ["You want the big picture of a system before the details.", "Parts keep running and affect each other."],
  avoid: ["One request path is enough: use a diagram.", "The learner must change numbers: use Try It or PrepSim."],
  shape: `WorkflowLesson: { kind: "workflow", title, loop, levels with parts, tasks, alerts, status }   // fixed shape
WorkflowMap: own parts per topic (makeMap), shown through step.overview.workflow
Opt-in: one level = one picture (no tabs), with headed "sections"; "heading"; body "pipe" draws a queue; group "strong";
level "notes"; part "down" / "tool" lines in the side panel; "places" for exact positions;
bodies "postcard", "tunnel", "packets" (living protocol pictures); detailed() adds heading + down/tool to a map`,
  files: [
    "src/components/workflow/PrepWorkflow.tsx",
    "src/components/workflow/makeMap.ts",
    "src/components/workflow/MapArt.tsx",
    "src/content/lessons/system-design/workflows/",
  ],
  demos: [
    solo("Fixed shape", "The engine's own demo: how a team ships software.", releaseWorkflow),
    solo("Map: API gateway", "A topic map with its own parts.", apiGatewayWorkflow),
    solo("Map: reverse proxy", "A second topic map. Not yet approved for the lesson.", reverseProxyWorkflow),
    solo("Map: two lanes", "Both lanes playing at once in one picture.", syncCompareWorkflow),
    solo("Map: queue pipes", "Messages wait in line, oldest first.", asyncQueueWorkflow),
    solo("Map: postcard and tunnel", "HTTP, TLS and HTTPS, each drawn as what it is.", compareWorkflow),
    solo("Map: packets", "TCP resends a lost packet; UDP does not.", transportCompareWorkflow),
    player("Inside a lesson", "How a candidate sees it.", pick(apiGatewayLesson, "API gateway", (s) => s.overview?.workflow)),
  ],
});
