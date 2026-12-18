import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Service Discovery & Health Checking (CMP014). The candidate leaves able to say why callers look up a name and not an address,
 * follow the registry lifecycle (register, heartbeat, lookup, crash, TTL expiry), compare client-side, server-side and DNS discovery,
 * tell liveness from readiness, state the detection-speed vs false-positive trade, and decide how services find each other.
 * Engines per step (owner's pattern): 1 overview · 2 diagram + focus (moved instance is the lesson) · 3 PrepSim trace ·
 * 4 exchanges + columns · 5 exchanges + explain · 6 PrepSim live · 7 PrepCompare · 8 exchanges + explain recap.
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

/** Message diagrams reused across steps: Checkout calling the payments service, whose instances come and go. */
const exchanges = {
  client: {
    name: "Client-side",
    caller: "Checkout",
    service: "Registry, then Payments B",
    messages: [
      { direction: "send", label: "Lookup payments" },
      { direction: "receive", label: "10.0.0.4, 10.0.0.9 · Checkout picks .9 and calls it directly" },
    ],
    takeaway: "No extra hop, and the caller chooses. Every language needs the lookup library.",
  },
  server: {
    name: "Server-side",
    caller: "Checkout",
    service: "payments Service (router)",
    messages: [
      { direction: "send", label: "POST payments:8080/charge · one stable address" },
      { direction: "receive", label: "Router picked a ready instance and returned its reply" },
    ],
    takeaway:
      "Callers stay simple; Kubernetes Services and cloud load balancers work this way. The router must scale and adds a hop.",
  },
  dns: {
    name: "DNS-based",
    caller: "Checkout’s resolver",
    service: "DNS",
    messages: [
      { direction: "send", label: "A? payments.internal" },
      { direction: "receive", label: "10.0.0.4, 10.0.0.5 · TTL 30 s, cached by the resolver" },
    ],
    takeaway: "Works with any client. A dead .5 can stay in caches until the TTL runs out.",
  },
  liveness: {
    name: "Liveness probe",
    caller: "Orchestrator",
    service: "Payments B",
    messages: [
      { direction: "send", label: "GET /livez every 5 s" },
      { direction: "receive", label: "No answer 3 times · restart the process" },
    ],
    takeaway: "Liveness asks whether the process is stuck beyond repair. Only a restart fixes that.",
  },
  readiness: {
    name: "Readiness probe",
    caller: "Orchestrator",
    service: "Payments B",
    messages: [
      { direction: "send", label: "GET /readyz" },
      { direction: "receive", label: "503 · still warming cache · keep it out of traffic, do not restart" },
    ],
    takeaway: "Readiness asks whether it can take traffic now. A failure removes it from the list until it recovers.",
  },
  cached: {
    name: "Registry outage",
    caller: "Checkout",
    service: "Registry (unreachable)",
    messages: [
      { direction: "send", label: "Lookup payments · times out" },
      { direction: "receive", label: "Use the cached list from 40 s ago and retry the lookup later" },
    ],
    takeaway: "A stale list keeps checkout working. Some calls may hit an instance that has already died.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: look up a name, route to ready pods",
    wide: true,
    topology: {
      width: 600,
      height: 220,
      nodes: [
        [75, 110, "Checkout", "cached list"],
        [290, 110, "payments Service", "ready pods only"],
        [510, 40, "Pod A"],
        [510, 110, "Pod B"],
        [510, 180, "Pod C", "not ready"],
      ],
      edges: [
        [0, 1, "payments:8080"],
        [1, 2],
        [1, 3],
        [1, 4, "held back", true],
      ],
      description:
        "Checkout calls the stable payments name. The platform's Service forwards only to ready pods, so Pod C, which is failing readiness, gets no traffic until it recovers.",
    },
    takeaway: "Liveness restarts a stuck pod, readiness holds traffic back. The database stays out of liveness.",
  },
  {
    name: "Register and look up",
    topology: {
      nodes: [
        [65, 40, "Pod B", "new address .9"],
        [282, 40, "Registry", "TTL 15 s"],
        [282, 135, "Checkout"],
      ],
      edges: [
        [0, 1, "heartbeat"],
        [2, 1, "lookup"],
      ],
      description: "Pod B registers its new address and sends heartbeats; Checkout looks up the name and gets the current list.",
    },
    takeaway: "Miss three heartbeats and the entry expires, so a dead pod is listed for up to one TTL.",
  },
  {
    name: "Registry outage",
    topology: {
      nodes: [
        [65, 40, "Checkout", "cached list"],
        [282, 40, "Registry", "unreachable"],
        [65, 135, "Payments"],
      ],
      edges: [
        [0, 1, "times out", true],
        [0, 2, "last-known"],
      ],
      description: "The registry is unreachable, so Checkout keeps calling Payments from its cached last-known list.",
    },
    takeaway: "A stale list keeps checkout up. Replicate the registry; tolerate a few calls to dead addresses.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "Instances move; callers must keep finding them",
  overview: {
    title: "How does checkout find a live payments instance?",
    context:
      "Payments runs on several instances. Every deploy and scale-up replaces some of them at new addresses, and sometimes one crashes. Checkout must reach a live one on every order. Ask how often instances change, who runs the platform, and what happens when the lookup itself fails.",
    options: [
      {
        name: "Static config",
        interaction: "Addresses written in the caller’s config.",
        useWhen: "A few servers that rarely change.",
        poorFit: "Instances replaced on every deploy or by autoscaling.",
        example: "Checkout’s config lists 10.0.0.4 and 10.0.0.5. Nothing changes for months.",
        benefit: "Nothing extra to run.",
        cost: "Every change means editing and redeploying the caller.",
        limitation: "A moved instance fails calls until someone updates the config.",
      },
      {
        name: "Client-side registry",
        interaction: "Caller asks the registry, then picks an instance.",
        useWhen: "Many services change often and teams want control over the choice.",
        poorFit: "Callers in many languages with no shared library.",
        example: "Checkout asks Consul for payments, gets .4 and .9, and calls .9.",
        benefit: "Fresh lists and no extra network hop.",
        cost: "A lookup library in every language, and a registry to run and replicate.",
        limitation: "A crashed instance stays listed until its TTL expires.",
      },
      {
        name: "Server-side",
        interaction: "A load balancer or router looks up and forwards.",
        useWhen: "The platform already provides it, as Kubernetes Services do.",
        poorFit: "Very latency-sensitive calls where an extra hop matters.",
        example: "Checkout calls payments:8080; the Service forwards to a ready pod.",
        benefit: "Callers stay simple.",
        cost: "An extra hop, and the router must scale.",
        limitation: "Ties you to the platform; other clusters need more work.",
      },
      {
        name: "DNS-based",
        interaction: "The name resolves to the current addresses.",
        useWhen: "Any client must work with no library.",
        poorFit: "Instances that change within seconds.",
        example: "payments.internal resolves to .4 and .5 with a 30-second TTL.",
        benefit: "Universal and simple.",
        cost: "Resolvers and clients cache answers.",
        limitation: "Dead addresses survive in caches until the TTL runs out.",
      },
    ],
    stages: [
      { label: "Name, not address", summary: "Callers look up a name and get live addresses." },
      { label: "Lifecycle", summary: "Register, heartbeat, expire after missed beats." },
      { label: "Checks", summary: "Liveness restarts; readiness stops traffic." },
      { label: "Tuning", summary: "Fast detection against false removals." },
    ],
    comparisons: [
      {
        label: "How often things change",
        question: "Do instances change every week or every minute?",
        cases: [
          {
            situation: "Three internal servers that have not moved in a year.",
            choice: "Static config or DNS names",
            path: ["Caller config", "Fixed address", "Server"],
            benefit: "Nothing extra to operate.",
            cost: "A manual edit and redeploy when a server changes.",
          },
          {
            situation: "Payments autoscales between 4 and 40 pods on Kubernetes.",
            choice: "Platform discovery",
            path: ["Pod registers", "Service tracks ready pods", "Caller uses the name"],
            benefit: "The platform registers pods and checks readiness for you.",
            cost: "Tied to the platform; calls from outside the cluster need extra work.",
          },
        ],
        exercise: {
          prompt: "Your registry becomes unreachable for two minutes during an incident. What should checkout do?",
          choices: [
            {
              label: "Use the cached last-known list",
              consequence: "Checkout keeps working. Some calls hit an instance that has died since; retries cover most of those.",
            },
            {
              label: "Fail every call until lookup works",
              consequence: "A registry blip becomes a full outage, even though every payments instance is healthy.",
            },
            {
              label: "Fall back to hardcoded addresses",
              consequence: "Better than failing, but the list is probably months old and most addresses may be gone.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "Instances are replaced on every deploy and scale-up, so <b>addresses change</b>. Callers should look up a <b>name</b> and get the current live addresses.",
    "Compare four ways to find an instance, then decide what checkout does when the registry is down. Real registries: Consul, etcd, ZooKeeper, Eureka, Kubernetes.",
  ],
  metrics: { call: ["Name or address?"], stale: ["—"], risk: ["Moved instances"] },
  learned: 0,
});

const TUNE = base({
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
  metrics: { call: ["Detect fast"], stale: ["Shorter window"], risk: ["False removals"] },
});

export const serviceDiscoveryLesson: Lesson = {
  slug: "service-discovery-health",
  title: "Service Discovery & Health Checking",
  subtitle: "How a caller finds a live instance, how the registry learns one died, and what a wrong check costs.",
  level: "Intermediate",
  minutes: 12,
  nodes: [
    { id: "caller", label: "Caller", shape: "hex", color: "client", icon: "server", u: 0, v: 5, size: 1.0 },
    { id: "reg", label: "Registry", sub: "name to addresses", shape: "cyl", color: "lb", u: 7, v: 5, size: 1.0 },
    { id: "a", label: "Instance A", sub: "10.0.0.4", shape: "hex", color: "server", icon: "server", u: 17, v: 0, size: 0.85 },
    { id: "b", label: "Instance B", sub: "10.0.0.5", shape: "hex", color: "server", icon: "server", u: 17, v: 10, size: 0.85 },
  ],
  links: [
    { a: "caller", b: "reg" },
    { a: "caller", b: "a", branch: true },
    { a: "caller", b: "b", branch: true },
    { a: "reg", b: "a", via: [[7, 0]] },
    { a: "reg", b: "b", via: [[17, 5]] },
  ],
  metricsSpec: [
    { id: "call", label: "Call to B", icon: "activity" },
    { id: "stale", label: "Stale window", icon: "gauge" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Say why callers look up a name, not an address",
    "Follow the registry lifecycle: register, heartbeat, lookup, expire or deregister",
    "Compare client-side, server-side and DNS-based discovery",
    "Tell liveness from readiness, and what to keep out of a check",
    "State the tuning trade: fast detection against false positives",
    "Choose how services find each other and survive a registry outage",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "Why discovery",
      tag: "TECHNIQUE",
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
        "Tap the three stages and watch the call to B fail, then recover once B registers its new address.",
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
      metrics: { call: ["ok until the crash"], stale: ["Up to the TTL"], risk: ["Dead but listed"] },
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
        "Open <b>Comparison table</b> and reveal each row. DNS is not instant: resolvers and clients cache old answers until the TTL runs out.",
      ],
      learned: 3,
      exchanges: [exchanges.client, exchanges.server, exchanges.dns],
      metrics: { call: ["Who looks up?"], stale: ["DNS longest"], risk: ["Cached answers"] },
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
      exchanges: [exchanges.liveness, exchanges.readiness],
      explain: [
        {
          label: "Stuck",
          question: "Payments B is deadlocked and never answers. Which check catches it?",
          example: "Its threads wait on each other forever. Waiting longer will not help.",
          reasoning:
            "Liveness. Only a restart fixes a stuck process, so a failed liveness probe restarts it. An endless loop is the same case.",
        },
        {
          label: "Not ready yet",
          question: "B just started and is warming its cache. Restart it?",
          example: "It is healthy but would answer slowly for the next 20 seconds.",
          reasoning:
            "No. Fail readiness so it gets no traffic until it is warm. The same applies while it loads config, drains before a deploy, or sheds load when its queue is full.",
        },
        {
          label: "Shared dependency",
          question: "The database is briefly down. Should the checks fail?",
          example: "Every payments instance would fail a check that calls the database, all at the same moment.",
          reasoning:
            "Keep it out of liveness: restarting every instance will not fix the database and makes recovery worse. Keep it out of readiness too unless you can degrade, or you remove every instance at once.",
        },
        {
          label: "Optional feature",
          question: "The recommendations service is down. Pull the instance?",
          example: "Checkout works fine without recommendations; only one panel is empty.",
          reasoning:
            "No. Degrade the feature and keep serving. A check should fail only for problems this instance can fix or must hide.",
        },
      ],
      text: [
        "A <b>liveness</b> failure means <b>restart me</b>. A <b>readiness</b> failure means <b>stop sending requests</b> but do not restart.",
        "Open <b>Worked example</b> and place four situations. A deep check that calls the database turns one blip into every instance failing at once; a shallow one can pass while the feature is broken.",
      ],
      learned: 4,
      metrics: { call: ["Hold or restart"], stale: ["—"], risk: ["Deep checks"] },
    }),
    TUNE,
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "How should these services find each other?",
      compare: {
        subject: "The shop",
        question: "How often do instances change, and who runs the platform?",
        cases: [
          {
            title: "Three fixed servers",
            signal: "Addresses change once a year",
            bestFit: "Static config / DNS",
            situation: "Three internal reporting servers that have not moved in a year.",
            rationale: "A registry would be a system to run for nothing. Accept a manual edit when a server changes.",
            reconsider: "If you start autoscaling them, move to platform or registry discovery.",
          },
          {
            title: "Kubernetes with autoscaling",
            signal: "Pods change every few minutes",
            bestFit: "Kubernetes Services",
            situation: "Payments scales between 4 and 40 pods inside one cluster.",
            rationale: "The platform registers pods and checks readiness already. Accept the platform lock-in.",
            reconsider: "If callers outside the cluster need it, add a gateway or a mesh-level registry.",
            exchange: exchanges.server,
          },
          {
            title: "Multi-region, many teams",
            signal: "Fast changes across platforms",
            bestFit: "Replicated registry",
            situation: "Services in three regions and two platforms, owned by twenty teams.",
            rationale:
              "DNS caching is too slow and hand edits do not scale. Accept one more critical system to run and replicate.",
            reconsider: "If everything moves onto one platform, use its built-in discovery instead.",
            exchange: exchanges.client,
          },
          {
            title: "Registry unreachable",
            signal: "Lookup fails for 2 minutes",
            bestFit: "Cached last-known list",
            situation: "The registry cluster is unreachable during an incident.",
            rationale:
              "Failing every call turns a registry blip into a full outage. Accept some calls to already-dead instances.",
            reconsider: "If the cache is hours old, prefer failing fast for that dependency.",
            exchange: exchanges.cached,
          },
        ],
      },
      text: [
        "The right answer depends on how often instances change and who runs the platform. Select each situation and say the cost you accept.",
        "Discovery finds the candidates; load balancing picks one.",
      ],
      learned: 6,
      metrics: { call: ["Fit the churn"], stale: ["Tolerate it"], risk: ["Name the cost"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the lifecycle show?",
          example:
            "Payments B crashed, but the registry kept listing it until three heartbeats were missed: a 15-second stale window (illustrative).",
          reasoning:
            "The registry is never perfectly accurate. Callers must tolerate a wrong address with timeouts and retries to another instance.",
        },
        {
          label: "Decision",
          question: "How would checkout find payments?",
          example: "Payments runs on Kubernetes and autoscales.",
          reasoning:
            "Use the platform: a Service with readiness checks. Liveness restarts a stuck process; readiness keeps warming or overloaded pods out of traffic. Keep the database out of liveness.",
        },
        {
          label: "Change the choice",
          question: "What if you probe every second and remove after one miss?",
          example:
            "Detection drops from about 15,000 ms to 1,000 ms, but slow-but-alive instances start getting removed (illustrative).",
          reasoning:
            "Fast detection trades against false removals. A middle setting, such as a short interval with 3 misses plus jitter, keeps detection quick without flapping.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“Instances change address, so callers look up a name. Instances register and heartbeat; a missed TTL removes them, so there is a short stale window. Lookup is client-side, server-side or DNS.”",
          reasoning:
            "Add the checks and the failure plan: “Liveness restarts, readiness stops traffic, the database stays out of liveness, and clients keep a cached list if the registry fails.” Next: fault-tolerance-failover, circuit-breaker-bulkhead.",
        },
      ],
      text: [
        "“Instances change address, so callers look up a name in a registry. Instances register and heartbeat; a missed TTL removes them, so there is a short stale window. Lookup is client-side, server-side or DNS.”",
        "“Liveness restarts a stuck process, readiness stops traffic, and I keep the database out of liveness. I tune interval and threshold against false removals, and clients keep a cached list if the registry fails.”",
      ],
      learned: 6,
      metrics: { call: ["Name, not address"], stale: ["Short, tolerated"], risk: ["Registry outage"] },
    }),
  ],
};
