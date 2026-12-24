import { enginePage, pick, player } from "./shared/page";
import type { Lesson } from "@/components/lessons/types";
import { URL_SHORTENER_DEMO } from "@/content/lessons/system-design/url-shortener";
import { FAILURE_SIM, RACE_SIM } from "@/content/lessons/system-design/distributed-caching-redis";

const cacheSimsLesson: Lesson = {
  slug: "prepsim-cache",
  title: "Cache sims",
  subtitle: "Trace and live simulations from Distributed Caching (Redis)",
  level: "Engine demo",
  minutes: 4,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [],
  noLegend: true,
  steps: [
    {
      short: "Update race",
      title: "Why delete the key, not set it",
      tag: "TECHNIQUE",
      show: [],
      metrics: {},
      learned: 0,
      text: ["Press Next to step through all 13 frames of the update race trace."],
      sim: RACE_SIM,
    },
    {
      short: "Failure patterns",
      title: "Four ways a cache hurts the database",
      tag: "TECHNIQUE",
      show: [],
      metrics: {},
      learned: 0,
      text: ["Flip each switch to compare a cache failure against its fix."],
      sim: FAILURE_SIM,
    },
  ],
};

enginePage({
  id: "prepsim",
  name: "PrepSim",
  what: "A simulation of state over time. Trace = frame by frame. Live = traffic with counters and switches.",
  use: ["A value changes over time (counter, bucket, cache).", "The learner flips a switch and watches numbers."],
  avoid: ["Only the path of a request matters: use a diagram.", "Database rows and queries: use PrepDB."],
  shape: `trace: { v: 1, kind: "trace", title, vars: [{ id, label }], frames: [{ vars, tape?, hot?, note, tone? }] }
live:  { v: 1, kind: "live", title, nodes, paths: [{ id, label, weight, hops, ms }], counters, switches? }
check with validateSim (src/components/sim/validate.ts). Numbers are illustrative.`,
  files: ["src/components/sim/PrepSim.tsx", "src/components/sim/types.ts", "src/components/sim/validate.ts"],
  demos: [
    player("Trace", "Press Next to move one frame.", pick(URL_SHORTENER_DEMO, "Trace", (s) => s.sim?.kind === "trace")),
    player("Live traffic", "Requests keep flowing. Use the switches.", pick(URL_SHORTENER_DEMO, "Live traffic", (s) => s.sim?.kind === "live")),
    player("Cache: trace and live", "Two more real examples.", cacheSimsLesson),
  ],
});
