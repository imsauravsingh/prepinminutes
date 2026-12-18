import { enginePage, pick, player } from "./shared/page";
import { urlShortenerLesson } from "@/content/lessons/system-design/url-shortener";
import { distributedCachingLesson } from "@/content/lessons/system-design/distributed-caching-redis";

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
    player("Trace", "Press Next to move one frame.", pick(urlShortenerLesson, "Trace", (s) => s.sim?.kind === "trace")),
    player("Live traffic", "Requests keep flowing. Use the switches.", pick(urlShortenerLesson, "Live traffic", (s) => s.sim?.kind === "live")),
    player("Cache: trace and live", "Two more real examples.",
      pick(distributedCachingLesson, "Cache sims", (s) => s.sim?.kind === "trace", (s) => s.sim?.kind === "live")),
  ],
});
