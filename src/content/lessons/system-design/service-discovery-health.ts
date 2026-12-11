import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Service Discovery & Health Checking (CMP014). The candidate leaves able to say why callers look up a name and not an address,
 * follow the registry lifecycle (register, heartbeat, lookup, crash, TTL expiry), compare client-side, server-side and DNS discovery,
 * tell liveness from readiness, state the detection-speed vs false-positive trade, and decide how services find each other.
 * Engines per step: 1 diagram + focus · 2 PrepSim trace · 3 Board columns · 4 Board sort · 5 PrepSim live · 6 Board pick · 7 Board flip.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 2: heartbeat every 5 s, TTL 15 s (3 missed beats). The check asserts the stale frame and the expiry frame. */
export const LIFECYCLE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One registry entry, from register to expiry (illustrative)",
  pace: 2.8,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "missed", label: "B missed beats", text: true },
    { id: "listed", label: "Registry lists", text: true },
    { id: "lookup", label: "Lookup returns", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 Register", missed: "—", listed: "A, B", lookup: "—" },
      hot: "listed",
      note: "<b>Register</b>: instances A and B start and tell the registry their name, <code>payments</code>, and address. Self-registration: the instance does it. Third-party: the platform does it.",
    },
    {
      vars: { stage: "2 Heartbeat", missed: "0 of 3", listed: "A, B", lookup: "—" },
      hot: "missed",
      note: "<b>Heartbeat</b>: each instance renews its entry every <b>5 s</b>. The entry has a <b>TTL of 15 s</b>, which is 3 missed beats. Every number here is illustrative.",
    },
    {
      vars: { stage: "3 Lookup", missed: "0 of 3", listed: "A, B", lookup: "A, B" },
      hot: "lookup",
      note: "<b>Lookup</b>: a caller asks for <code>payments</code> by name and gets both live addresses. It never stored an address itself.",
      tone: "good",
    },
    {
      vars: { stage: "4 Instance crash", missed: "0 of 3", listed: "A, B", lookup: "A, B" },
      hot: "missed",
      note: "<b>Instance crash</b>: B dies at t = 1 s. A dead process cannot say goodbye. The registry has no news yet, so B is still listed.",
      tone: "bad",
    },
    {
      vars: { stage: "5 Stale lookup", missed: "2 of 3", listed: "A, B", lookup: "A, B (B dead)" },
      hot: "lookup",
      note: "<b>Stale window</b>: at t = 10 s B has missed 2 of 3 beats. The registry still lists B, so lookups return a dead address. Some calls fail until it expires.",
      tone: "bad",
    },
    {
      vars: { stage: "6 TTL expiry", missed: "3 of 3", listed: "A", lookup: "A, B (B dead)" },
      hot: "listed",
      note: "<b>TTL expiry</b>: at t = 15 s the third beat is missed and the TTL runs out. The registry removes B. Callers holding an older answer still try it.",
      tone: "warn",
    },
    {
      vars: { stage: "7 Lookup again", missed: "3 of 3", listed: "A", lookup: "A" },
      hot: "lookup",
      note: "<b>Lookup again</b>: the registry returns only A. What to do about the lost capacity is failover (fault-tolerance-failover). Protecting callers from a slow dependency is circuit-breaker-bulkhead.",
      tone: "good",
    },
    {
      vars: { stage: "8 Deregister", missed: "—", listed: "none", lookup: "none" },
      hot: "listed",
      note: "<b>Deregister</b>: on a clean stop an instance removes itself first and drains its calls. No stale window at all. That is graceful shutdown.",
      tone: "good",
    },
  ],
};

/**
 * Step 5: tuning model. Probe interval long 5 s or short 1 s, failure threshold 1 or 3 missed probes (illustrative).
 * detection = interval x threshold (ms). Dead share = detection seconds as % of traffic. Wrong removal = chance a slow-but-alive
 * instance misses T probes in a row inside 60 s, with miss chance 5% per probe: 1 - (1 - 0.05^T)^(60 / interval s).
 */
export const TUNE_MODEL = { longMs: 5000, shortMs: 1000, missChance: 0.05, windowS: 60, deadPctPerSecond: 1 } as const;

export const TUNE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Tuning health checks (all numbers illustrative)",
  rate: 2,
  scale: "1 dot ≈ 100 requests",
  nodes: [
    { id: "caller", label: "Caller", color: "client" },
    { id: "reg", label: "Registry", color: "lb" },
    { id: "good", label: "Healthy instances", color: "server" },
    { id: "dead", label: "Crashed instance", color: "server" },
    { id: "slow", label: "Slow but alive", color: "server" },
  ],
  paths: [
    {
      id: "ok",
      label: "Request served by a healthy instance",
      weight: 85,
      hops: ["caller", "reg", "good"],
      ms: 15000,
      tone: "good",
    },
    {
      id: "toDead",
      label: "Request sent to the crashed instance",
      weight: 15,
      hops: ["caller", "reg", "dead"],
      ms: 15000,
      tone: "bad",
    },
    { id: "wrong", label: "Slow but healthy instance removed", weight: 0, hops: ["reg", "slow"], ms: 15000, tone: "warn" },
  ],
  counters: [
    { label: "Detection time (avg ms)", value: "avg", warnAbove: 5000 },
    { label: "Requests sent to the dead instance (%)", value: { path: "toDead", as: "pct" }, warnAbove: 5 },
    { label: "Healthy instances wrongly removed (chance in 60 s, %)", value: { path: "wrong", as: "pct" }, warnAbove: 10 },
  ],
  switches: [
    {
      id: "L3c",
      label: "Long interval, 3 misses, crash",
      weights: { ok: 85, toDead: 15, wrong: 0 },
      ms: { ok: 15000, toDead: 15000, wrong: 15000 },
      down: ["dead"],
      note: "Probe every <b>5 s</b>, remove after <b>3</b> misses: noticed after <b>15,000 ms</b>. About <b>15%</b> of requests hit the dead instance meanwhile.",
    },
    {
      id: "L1c",
      label: "Long interval, 1 miss, crash",
      weights: { ok: 95, toDead: 5, wrong: 0 },
      ms: { ok: 5000, toDead: 5000, wrong: 5000 },
      down: ["dead"],
      note: "Remove after <b>1</b> miss: noticed after <b>5,000 ms</b>, so about <b>5%</b> of requests are lost.",
    },
    {
      id: "S3c",
      label: "Short interval, 3 misses, crash",
      weights: { ok: 97, toDead: 3, wrong: 0 },
      ms: { ok: 3000, toDead: 3000, wrong: 3000 },
      down: ["dead"],
      note: "Probe every <b>1 s</b>, 3 misses: noticed after <b>3,000 ms</b>, about <b>3%</b> of requests lost.",
    },
    {
      id: "S1c",
      label: "Short interval, 1 miss, crash",
      weights: { ok: 99, toDead: 1, wrong: 0 },
      ms: { ok: 1000, toDead: 1000, wrong: 1000 },
      down: ["dead"],
      note: "Fastest: noticed after <b>1,000 ms</b>, about <b>1%</b> lost. Now try the slow-but-alive switches to see the price.",
    },
    {
      id: "L3s",
      label: "Long, 3 misses, crash + slow",
      weights: { ok: 85, toDead: 15, wrong: 0 },
      ms: { ok: 15000, toDead: 15000, wrong: 15000 },
      down: ["dead"],
      note: "One instance is slow but alive. Probes are rare and need 3 misses in a row: about <b>0%</b> wrongly removed. Detection stays <b>15,000 ms</b>.",
    },
    {
      id: "L1s",
      label: "Long, 1 miss, crash + slow",
      weights: { ok: 49, toDead: 5, wrong: 46 },
      ms: { ok: 5000, toDead: 5000, wrong: 5000 },
      down: ["dead"],
      note: "One slow probe is enough to remove a healthy instance: about <b>46%</b> wrongly removed. Detection is <b>5,000 ms</b>.",
    },
    {
      id: "S3s",
      label: "Short, 3 misses, crash + slow",
      weights: { ok: 96, toDead: 3, wrong: 1 },
      ms: { ok: 3000, toDead: 3000, wrong: 3000 },
      down: ["dead"],
      note: "Three misses in a row filter most slowness: about <b>1%</b> wrongly removed, detection <b>3,000 ms</b>. A good middle.",
    },
    {
      id: "S1s",
      label: "Short, 1 miss, crash + slow",
      weights: { ok: 4, toDead: 1, wrong: 95 },
      ms: { ok: 1000, toDead: 1000, wrong: 1000 },
      down: ["dead"],
      note: "Fast and jumpy: detection <b>1,000 ms</b>, but about <b>95%</b> of slow-but-alive instances are removed. Capacity drains and instances flap in and out.",
    },
  ],
};

export const serviceDiscoveryLesson: Lesson = {
  slug: "service-discovery-health",
  title: "Service Discovery & Health Checking",
  subtitle: "How a caller finds a live instance, how the registry learns one died, and what a wrong check costs.",
  level: "Intermediate",
  minutes: 12,
  nodes: [
    { id: "caller", label: "Caller", shape: "hex", color: "client", icon: "server", u: 0, v: 5, size: 1.0 },
    { id: "reg", label: "Registry", sub: "name to addresses", shape: "cyl", color: "lb", u: 5, v: 5, size: 1.0 },
    { id: "a", label: "Instance A", sub: "10.0.0.4", shape: "hex", color: "server", icon: "server", u: 11, v: 3, size: 0.85 },
    { id: "b", label: "Instance B", sub: "10.0.0.5", shape: "hex", color: "server", icon: "server", u: 11, v: 8, size: 0.85 },
  ],
  links: [
    { a: "caller", b: "reg" },
    { a: "caller", b: "a", via: [[0, 3]] },
    { a: "caller", b: "b", via: [[0, 8]] },
    { a: "reg", b: "a", via: [[5, 3]] },
    { a: "reg", b: "b", via: [[5, 8]] },
  ],
  metricsSpec: [{ id: "call", label: "Call to B", icon: "activity" }],
  learn: [
    "Say why callers look up a name, not an address",
    "Follow the registry lifecycle: register, heartbeat, lookup, expire or deregister",
    "Compare client-side, server-side and DNS-based discovery",
    "Tell liveness from readiness, and what to keep out of a check",
    "State the tuning trade: fast detection against false positives",
    "Choose how services find each other and survive a registry outage",
  ],
  steps: [
    base({
      short: "Why discovery",
      tag: "PROBLEM",
      title: "Why not hardcode the address?",
      show: ["caller", "reg", "a", "b"],
      flows: [
        { from: "caller", to: "a", kind: "request", count: 1, speed: 0.4 },
        { from: "caller", to: "b", kind: "request", count: 1, speed: 0.4 },
      ],
      badges: { caller: { text: "fixed: .4 and .5", tone: "bad" } },
      state: { reg: "ghost" },
      metrics: { call: ["ok", "good"] },
      text: [
        "<b>Fixed addresses</b>: the caller has two addresses in its config. Instances are replaced on every deploy and scale-up. Instance B is replaced and comes back at <code>10.0.0.9</code>. The caller still calls <code>.5</code>, and the call fails.",
        "<b>A registry</b> holds a name and its live addresses. Instances register themselves; the caller asks for <code>payments</code> and gets the current list. <b>Look up a name, not an address.</b>",
        "Tap the three stages. Real registries: Consul, etcd, ZooKeeper, Eureka, or Kubernetes. Discovery finds the candidates; load balancing picks one.",
      ],
      learned: 1,
      focus: [
        {
          id: "fixed",
          label: "1 · Fixed addresses",
          view: {
            flows: [
              { from: "caller", to: "a", kind: "request", count: 1, speed: 0.4 },
              { from: "caller", to: "b", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: { caller: { text: "fixed: .4 and .5", tone: "bad" } },
            state: { reg: "ghost" },
            metrics: { call: ["ok", "good"] },
          },
          text: "Two addresses in the caller's config. It works while nothing changes.",
        },
        {
          id: "replaced",
          label: "2 · B is replaced",
          view: {
            flows: [
              { from: "caller", to: "a", kind: "request", count: 1, speed: 0.4 },
              { from: "caller", to: "b", kind: "fail", count: 1, speed: 0.4, label: "call to .5 fails" },
            ],
            badges: {
              caller: { text: "still calls .5", tone: "bad" },
              b: { text: "now 10.0.0.9", tone: "warn" },
            },
            state: { reg: "ghost", b: "down" },
            metrics: { call: ["fails", "bad"] },
          },
          text: "The instance moved. The old address is dead and nobody told the caller.",
        },
        {
          id: "registry",
          label: "3 · Add a registry",
          view: {
            flows: [
              { from: "b", to: "reg", kind: "lookup", count: 1, speed: 0.4 },
              { from: "caller", to: "reg", kind: "lookup", count: 1, speed: 0.4, label: "lookup: payments" },
              { from: "caller", to: "b", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: {
              reg: { text: "payments: .4, .9", tone: "good" },
              b: { text: "registered .9", tone: "good" },
            },
            state: { reg: "ok", b: "ok" },
            metrics: { call: ["ok", "good"] },
          },
          text: "B registers its new address. The caller looks up the name and the call succeeds.",
        },
      ],
    }),
    base({
      short: "Lifecycle",
      tag: "TECHNIQUE",
      title: "How does the registry know?",
      sim: LIFECYCLE_SIM,
      text: [
        "Follow one entry through <b>register, heartbeat, lookup, instance crash, stale window, TTL expiry, lookup again and deregister</b>. There are <b>8 frames</b>. Press the arrow to step through them.",
        "Watch frames 5 and 6. A crashed instance is still listed until its TTL runs out, so <b>the registry is never perfectly accurate</b>. Heartbeats are an <b>active</b> check; some systems also learn <b>passively</b> from real requests that error.",
      ],
      learned: 2,
      note: {
        type: "insight",
        title: "The registry is critical too",
        text: "If every lookup goes through it, it is a single point of failure unless it is replicated. Clients often keep a cached copy.",
      },
    }),
    base({
      short: "Three styles",
      tag: "TECHNIQUE",
      title: "Who does the lookup?",
      text: [
        "Three styles, one question each: <b>who looks up</b>, what is good, what it costs. <b>Client-side</b>: the caller queries the registry and picks an instance. <b>Server-side</b>: a load balancer or router does it, as Kubernetes Services and cloud load balancers do. <b>DNS-based</b>: the name resolves to addresses.",
        "Reveal each row and say it out loud. DNS is not instant: resolvers and clients cache old answers until the TTL runs out.",
      ],
      learned: 3,
      board: {
        mode: "columns",
        prompt: "Three discovery styles, three questions",
        columns: [
          { id: "who", label: "Who looks up" },
          { id: "good", label: "Strength" },
          { id: "cost", label: "Cost" },
        ],
        cards: [
          { id: "w1", text: "The calling service itself", col: "who" },
          { id: "w2", text: "A load balancer or router", col: "who" },
          { id: "w3", text: "The caller's DNS resolver", col: "who" },
          { id: "g1", text: "No extra hop, caller chooses", col: "good" },
          { id: "g2", text: "Callers stay simple", col: "good" },
          { id: "g3", text: "Works with any client", col: "good" },
          { id: "k1", text: "Lookup code in every language", col: "cost" },
          { id: "k2", text: "Extra hop, balancer must scale", col: "cost" },
          { id: "k3", text: "Cached answers outlive dead instances", col: "cost" },
        ],
        compare: {
          rows: ["Client-side", "Server-side", "DNS-based"],
          reveal: true,
          guided: true,
          notes: [
            "The caller asks the registry, then picks one address. Needs a client library per language.",
            "The caller sends to one stable address. Kubernetes Services and cloud load balancers work like this.",
            "Simple and universal, but resolver and client caches keep answers until the TTL expires.",
          ],
          summary: {
            title: "Say the difference",
            points: [
              "Client-side: the caller looks up. Server-side: a router looks up. DNS: the resolver looks up.",
              "Every style has a stale window. DNS caching makes it longest.",
              "Discovery finds the candidates. Load balancing picks one.",
            ],
          },
        },
      },
    }),
    base({
      short: "Check types",
      tag: "TECHNIQUE",
      title: "Restart it, or just stop sending traffic?",
      text: [
        "A <b>liveness</b> check asks: is this process stuck beyond repair? A failure means <b>restart me</b>. A <b>readiness</b> check asks: can it take traffic right now? A failure means <b>stop sending requests</b> but do not restart.",
        "Sort all 9 situations. Some belong in neither check. A <b>deep</b> check that calls the database turns one database blip into every instance restarting at once. A <b>shallow</b> check can pass while the feature is broken, so keep shared dependencies out of liveness, and out of readiness too unless you can degrade, because every instance fails together.",
      ],
      learned: 4,
      board: {
        mode: "sort",
        prompt: "Where does each situation belong?",
        columns: [
          { id: "live", label: "Liveness (restart me)" },
          { id: "ready", label: "Readiness (no traffic yet)" },
          { id: "out", label: "Keep out of the check" },
        ],
        cards: [
          {
            id: "dead",
            text: "Process deadlocked, never answers",
            col: "live",
            why: "Only a restart fixes a stuck process, and waiting will not help.",
          },
          {
            id: "loop",
            text: "Stuck in an endless loop",
            col: "live",
            why: "It is alive but useless and cannot recover itself. Restart it.",
          },
          {
            id: "warm",
            text: "Warming its cache after start",
            col: "ready",
            why: "It is fine, just not ready. Hold traffic until the cache is warm, with no restart.",
          },
          {
            id: "boot",
            text: "Still loading config at startup",
            col: "ready",
            why: "Startup work is normal. Readiness keeps requests away until it finishes.",
          },
          {
            id: "drain",
            text: "Draining before a deploy",
            col: "ready",
            why: "Mark it not ready so new requests go elsewhere while old ones finish.",
          },
          {
            id: "overload",
            text: "Overloaded, queue is full",
            col: "ready",
            why: "Shed new traffic until it recovers. A restart would drop its work and shift load to the others.",
          },
          {
            id: "db",
            text: "Database briefly down",
            col: "out",
            why: "A restart will not fix the database, and restarting every instance at once makes it worse.",
          },
          {
            id: "rec",
            text: "Optional recommendations service down",
            col: "out",
            why: "The page works without it. Degrade the feature, do not pull the instance.",
          },
          {
            id: "cache",
            text: "Shared cache is down",
            col: "out",
            why: "Every instance fails together, so removing them all leaves no service. Fall back to the database.",
          },
        ],
      },
    }),
    base({
      short: "Tune it",
      tag: "TECHNIQUE",
      title: "How fast is too fast?",
      sim: TUNE_SIM,
      text: [
        "Every number here is <b>illustrative</b>. The switches combine a probe interval (<b>Long</b> 5 s or <b>Short</b> 1 s), a failure threshold (<b>1 miss</b> or <b>3 misses</b>), a <b>crash</b> and a <b>slow</b> but alive instance. Counters: <b>Detection time</b>, <b>Requests sent to the dead instance</b> and <b>Healthy instances wrongly removed</b> (a probability, not traffic). Assumed: worst-case detection, a slow instance misses 5% of probes, one crashed instance of several.",
        "Start with <b>Long interval, 3 misses, crash</b>, then <b>Short interval, 1 miss, crash</b>: detection drops from 15,000 ms to 1,000 ms. Now <b>Long, 1 miss, crash + slow</b> and <b>Short, 1 miss, crash + slow</b>: healthy instances get removed. <b>Short, 3 misses, crash + slow</b> is the middle.",
        "Add jitter so probes do not all fire together, and keep probes cheap.",
      ],
      learned: 5,
    }),
    base({
      short: "Decide",
      tag: "SOLUTION",
      title: "How should these services find each other?",
      text: [
        "Pick a scenario. For each, say which style fits and <b>the cost you accept</b>. The right answer depends on how often instances change and who runs the platform.",
      ],
      learned: 6,
      board: {
        mode: "pick",
        prompt: "Which scenario do you want to decide?",
        start: null,
        options: [
          {
            id: "fixed",
            label: "Three fixed internal servers",
            rows: [
              ["Tempting", "Run a dedicated registry cluster", "bad"],
              ["Better", "Static config or plain DNS names", "good"],
              ["Cost accepted", "Edit and redeploy config when a server changes"],
            ],
            verdict:
              "The servers rarely change, so a registry adds a system to run for nothing. Static config is simple; you accept manual edits.",
          },
          {
            id: "k8s",
            label: "A Kubernetes cluster with autoscaling",
            rows: [
              ["Tempting", "Install and run your own registry", "bad"],
              ["Better", "Platform discovery: Kubernetes Services", "good"],
              ["Cost accepted", "Tied to the platform; other clusters need extra work"],
            ],
            verdict:
              "The platform already registers pods and checks readiness. Your own registry duplicates it. You accept the platform lock-in.",
          },
          {
            id: "multi",
            label: "A multi-region fleet owned by many teams",
            rows: [
              ["Tempting", "DNS records edited by hand per region", "bad"],
              ["Better", "A replicated registry with health checks", "good"],
              ["Cost accepted", "One more critical system to run and keep replicated"],
            ],
            verdict:
              "DNS caching is too slow for fast changes, and hand edits will not scale. A registry gives fresh data, but you must run it and replicate it.",
          },
          {
            id: "outage",
            label: "The registry is unreachable for 2 minutes",
            rows: [
              ["Tempting", "Fail every call when lookup fails", "bad"],
              ["Better", "Keep a cached last-known list and refresh later", "good"],
              ["Cost accepted", "Some calls hit instances that are already dead"],
            ],
            verdict:
              "Failing everything turns a registry blip into a full outage. A stale list favours availability. You accept some wrong addresses.",
          },
        ],
      },
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in the interview",
      text: [
        'Tap each card to turn it. The 30-second answer: <b>"Instances change address, so callers look up a name in a registry. Instances register and send heartbeats; a missed TTL removes them, so there is a short stale window. Lookup is client-side, server-side or DNS. Liveness restarts a stuck process, readiness stops traffic, and I keep the database out of liveness. I tune interval and threshold to balance fast detection against false removals, and clients keep a cached list if the registry fails."</b>',
        "Next topics: fault-tolerance-failover and circuit-breaker-bulkhead.",
      ],
      learned: 6,
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "f1",
            text: "1. Why discovery",
            sub: "name, not address",
            back: "Instances come and go at new addresses. Callers look up a name and get the current live list.",
          },
          {
            id: "f2",
            text: "2. Lifecycle order",
            sub: "five stages",
            back: "Register, heartbeat, lookup, expire after missed beats (the TTL) or deregister on a clean stop.",
          },
          {
            id: "f3",
            text: "3. Three styles",
            sub: "who looks up",
            back: "Client-side: the caller. Server-side: a load balancer or router. DNS: the resolver, with cached answers until the TTL.",
          },
          {
            id: "f4",
            text: "4. Liveness vs readiness",
            sub: "restart or hold traffic",
            back: "Liveness failure restarts the process. Readiness failure removes it from traffic. Keep a database blip out of liveness.",
          },
          {
            id: "f5",
            text: "5. The tuning trade",
            sub: "fast or steady",
            back: "Short interval and low threshold detect fast but remove slow healthy instances. A higher threshold is steadier but slower.",
          },
          {
            id: "f6",
            text: "6. Stale window",
            sub: "never zero",
            back: "A dead instance stays listed until its TTL expires, and DNS caches add more. Callers must tolerate a wrong address.",
          },
          {
            id: "f7",
            text: "7. Registry outage",
            sub: "replicate, cache",
            back: "The registry is critical, so replicate it. Clients keep a cached last-known list and keep calling until it returns.",
          },
        ],
      },
    }),
  ],
};
