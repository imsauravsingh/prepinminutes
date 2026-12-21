import { enginePage, pick, player } from "./shared/page";
import { PrepWorkflow } from "@/components/workflow/PrepWorkflow";
import { CallWait } from "@/components/workflow/CallWait";
import { OrderCount } from "@/components/workflow/OrderCount";
import { OrderWatch } from "@/components/workflow/OrderWatch";
import { latencyCompareScene } from "@/content/lessons/system-design/workflows/latency-compare";
import { latencyWatchScene } from "@/content/lessons/system-design/workflows/latency-watch";
import { throughputCountScene } from "@/content/lessons/system-design/workflows/throughput-count";
import { QueueWait } from "@/components/workflow/QueueWait";
import { PromiseWait } from "@/components/workflow/PromiseWait";
import { RaceWait } from "@/components/workflow/RaceWait";
import { TlsWait } from "@/components/workflow/TlsWait";
import { WebWait } from "@/components/workflow/WebWait";
import { httpScene } from "@/content/lessons/system-design/workflows/http";
import { httpsScene } from "@/content/lessons/system-design/workflows/https";
import { tlsScene } from "@/content/lessons/system-design/workflows/tls";
import { syncQueueScene } from "@/content/lessons/system-design/workflows/sync-queue";
import { syncCallWorkflow } from "@/content/lessons/system-design/workflows/sync-call";
import { releaseWorkflow } from "@/components/workflow/releaseWorkflow";
import { tcpWorkflow } from "@/content/lessons/system-design/workflows/tcp";
import { udpWorkflow } from "@/content/lessons/system-design/workflows/udp";
import { syncAsyncLesson } from "@/content/lessons/system-design/sync-vs-async-communication";
import { apiGatewayWorkflow } from "@/content/lessons/system-design/workflows/api-gateway";
import { reverseProxyWorkflow } from "@/content/lessons/system-design/workflows/reverse-proxy";
import { asyncQueueWorkflow } from "@/content/lessons/system-design/workflows/async-queue";
import { syncCompareWorkflow } from "@/content/lessons/system-design/workflows/sync-compare";
import { compareWorkflow } from "@/content/lessons/system-design/workflows/http-compare";
import { transportCompareScene } from "@/content/lessons/system-design/workflows/transport-compare";
import {
  availabilityScene,
  durabilityScene,
  promiseCompareScene,
  reliabilityScene,
} from "@/content/lessons/system-design/workflows/promises";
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

/** The categories of animation on this page, from the start of each demo label. */
const groupOf = (label: string) =>
  label.startsWith("Map:")
    ? "Zoom and highlight maps (Next zooms in and out, cards move, the active part is lit)"
    : label.startsWith("Scene:")
      ? "Live scenes (one picture you can change and replay)"
      : label.startsWith("Compare:")
        ? "Compare views (options side by side through the same moments)"
        : "Shape and lesson";
const ORDER = ["Shape and lesson", "Zoom", "Live", "Compare"];
const rank = (g: string) => ORDER.findIndex((o) => g.startsWith(o));
/** Adds the group and keeps each group together (stable order inside a group). */
const grouped = <T extends { label: string }>(demos: T[]) =>
  demos
    .map((d, i) => ({ d: { ...d, group: groupOf(d.label) }, i }))
    .sort((a, b) => rank(a.d.group) - rank(b.d.group) || a.i - b.i)
    .map((x) => x.d);

enginePage({
  id: "prepworkflow",
  name: "PrepWorkflow",
  what: "One running system at four zoom levels: loop, safe box, many in a line, feedback.",
  use: ["You want the big picture of a system before the details.", "Parts keep running and affect each other."],
  avoid: ["One request path is enough: use a diagram.", "The learner must change numbers: use Try It or PrepSim."],
  shape: `WorkflowLesson: { kind: "workflow", title, loop, levels with parts, tasks, alerts, status }   // fixed shape
WorkflowMap: own parts per topic (makeMap), shown through step.overview.workflow (the zoom-and-highlight map: TCP, UDP, HTTP, API gateway, queues)
Opt-in: one level = one picture (no tabs), with headed "sections"; "heading"; body "pipe" draws a queue; group "strong";
level "notes"; part "down" / "tool" lines in the side panel; "places" for exact positions;
bodies "postcard", "tunnel" (living protocol pictures); detailed() adds heading + down/tool to a map
Live scenes (a part gives "scene" in place of "map", frame shared in LiveScene.tsx):
CallWaitSpec "call-wait": one blocking call chain. Used by: Sync vs Async, Synchronous part.
QueueWaitSpec "queue-wait": queue, retries, dead-letter. Used by: Sync vs Async, Asynchronous part.
WebWaitSpec "web-wait": one login over HTTP or HTTPS, with an attacker and a certificate to choose. Used by: HTTP, HTTPS & TLS.
TlsWaitSpec "tls-wait": TLS 1.3 handshake steps on website, database, email and mTLS. Used by: HTTP, HTTPS & TLS.
OrderWatchSpec "order-watch": a stopwatch follows one order. OrderCountSpec "order-count": a tally, ticket rail and workers
count one minute. Used by: Latency vs Throughput. RaceWaitSpec cells may carry a "meter" (dial or counter) instead of messages,
or plain-word "facts" boxes; a RaceWaitSpec may have three lanes (a phone stacks them).
PromiseWaitSpec "promise-wait" (rules in promiseRules.ts): availability = shop door + downtime clock, reliability = receipt + charge
counter, durability = copies on shelves in three zones. Used by: Availability, Reliability & Durability.`,
  files: [
    "src/components/workflow/PrepWorkflow.tsx",
    "src/components/workflow/makeMap.ts",
    "src/components/workflow/MapArt.tsx",
    "src/components/workflow/LiveScene.tsx",
    "src/components/workflow/CallWait.tsx",
    "src/components/workflow/QueueWait.tsx",
    "src/components/workflow/WebWait.tsx",
    "src/components/workflow/TlsWait.tsx",
    "src/components/workflow/PromiseWait.tsx",
    "src/content/lessons/system-design/workflows/",
  ],
  demos: grouped([
    solo("Fixed shape", "The engine's own demo: how a team ships software.", releaseWorkflow),
    solo("Map: API gateway", "A topic map with its own parts.", apiGatewayWorkflow),
    solo("Map: reverse proxy", "A second topic map. Not yet approved for the lesson.", reverseProxyWorkflow),
    solo("Map: two lanes", "Both lanes playing at once in one picture.", syncCompareWorkflow),
    solo("Map: queue pipes", "Messages wait in line, oldest first.", asyncQueueWorkflow),
    solo("Map: TCP (zoom and highlight)", "TCP at four zoom levels: Next zooms in and out, cards move between the parts, and the part that matters is lit. A lost message is sent again.", tcpWorkflow),
    solo("Map: UDP (zoom and highlight)", "UDP at four zoom levels: just sends, so a lost message stays lost.", udpWorkflow),
    solo("Map: postcard and tunnel", "HTTP, TLS and HTTPS, each drawn as what it is.", compareWorkflow),
    {
      label: "Scene: call and wait",
      note: "Used by Sync vs Async (Synchronous). Tap Pay, then change Payment.",
      view: () => (
        <div className={styles.page}>
          <CallWait spec={syncCallWorkflow} />
        </div>
      ),
    },
    {
      label: "Scene: send and move on",
      note: "Used by Sync vs Async (Asynchronous). Queue, retry, dead-letter.",
      view: () => (
        <div className={styles.page}>
          <QueueWait spec={syncQueueScene} />
        </div>
      ),
    },
    {
      label: "Scene: HTTP login",
      note: "Used by HTTP, HTTPS & TLS. Choose who is on the path.",
      view: () => (
        <div className={styles.page}>
          <WebWait spec={httpScene} />
        </div>
      ),
    },
    {
      label: "Scene: HTTPS login",
      note: "Same login, plus valid, expired or fake certificate.",
      view: () => (
        <div className={styles.page}>
          <WebWait spec={httpsScene} />
        </div>
      ),
    },
    {
      label: "Scene: TLS handshake",
      note: "Tap the steps. Choose website, database, email or mTLS.",
      view: () => (
        <div className={styles.page}>
          <TlsWait spec={tlsScene} />
        </div>
      ),
    },
    {
      label: "Compare: stopwatch and counter",
      note: "Used by Latency vs Throughput. The same moments, measured two ways.",
      view: () => (
        <div className={styles.page}>
          <RaceWait spec={latencyCompareScene} />
        </div>
      ),
    },
    {
      label: "Scene: time one order",
      note: "Used by Latency vs Throughput. Rush, workers, payment speed.",
      view: () => (
        <div className={styles.page}>
          <OrderWatch spec={latencyWatchScene} />
        </div>
      ),
    },
    {
      label: "Scene: count one minute",
      note: "Same kitchen: orders arriving and workers.",
      view: () => (
        <div className={styles.page}>
          <OrderCount spec={throughputCountScene} />
        </div>
      ),
    },
    {
      label: "Scene: two ways side by side",
      note: "TCP and UDP through the same four moments. Tap a number, or play.",
      view: () => (
        <div className={styles.page}>
          <RaceWait spec={transportCompareScene} />
        </div>
      ),
    },
    {
      label: "Compare: three lanes",
      note: "Availability, reliability and durability through the same four moments.",
      view: () => (
        <div className={styles.page}>
          <RaceWait spec={promiseCompareScene} />
        </div>
      ),
    },
    {
      label: "Scene: availability (door and clock)",
      note: "Kill the server. One server, or a standby. Pick the nines.",
      view: () => (
        <div className={styles.page}>
          <PromiseWait spec={availabilityScene} />
        </div>
      ),
    },
    {
      label: "Scene: reliability (receipt)",
      note: "A lost reply and a retry, with and without an idempotency key.",
      view: () => (
        <div className={styles.page}>
          <PromiseWait spec={reliabilityScene} />
        </div>
      ),
    },
    {
      label: "Scene: durability (shelves)",
      note: "One copy or three, and a disk, a zone or a wrong delete.",
      view: () => (
        <div className={styles.page}>
          <PromiseWait spec={durabilityScene} />
        </div>
      ),
    },
    player("Inside a lesson", "How a candidate sees it.", pick(syncAsyncLesson, "Sync vs async", (s) => s.overview?.workflow)),
  ]),
});
