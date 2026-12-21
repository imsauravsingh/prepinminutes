import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Service Discovery & Health Checking (CMP014).
 * Follows the approved gold standard:
 *   1 Three styles          · Client-side vs Server-side vs DNS-based (promoteMoment + analogies)
 *   2 Why discovery         · Live PrepFlow (autoPlay: true, promoteFocus, View full flow modal)
 *   3 Heartbeat & TTL       · Live Registry Table + 15 s TTL clock (crash → stale window → expire → graceful stop)
 *   4 Liveness vs Readiness · Interactive /livez vs /readyz probe simulator (Deadlock, Warming cache, DB blip!)
 *   5 Choose                · Unified white comic PrepCompare (promoted: true)
 *   6 Interview answer      · Reusable InterviewAnswerScene (whiteboard sketch, 30s pitch, follow-ups, say/avoid)
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;
const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

const exchanges = {
  client: {
    name: "Client-side discovery",
    caller: "Checkout svc",
    service: "Registry → Pod B (.9)",
    messages: [
      { direction: "send", label: "GET /registry/payments" },
      { direction: "receive", label: "[10.0.0.4, 10.0.0.9] · Checkout picks .9 directly" },
    ],
    takeaway: "Fastest path (no extra hop), but every language needs the registry lookup SDK.",
  },
  server: {
    name: "Server-side discovery",
    caller: "Checkout svc",
    service: "payments Service (K8s / LB)",
    messages: [
      { direction: "send", label: "POST payments:8080/charge · one stable name" },
      { direction: "receive", label: "Router forwarded to a ready pod and returned reply" },
    ],
    takeaway: "Callers stay dead simple. Kubernetes Services and cloud load balancers use this model.",
  },
  cached: {
    name: "Registry outage fallback",
    caller: "Checkout svc",
    service: "Registry (unreachable)",
    messages: [
      { direction: "send", label: "Lookup payments · timed out" },
      { direction: "receive", label: "Keep using cached list from 40 s ago + retry later" },
    ],
    takeaway: "A slightly stale list keeps checkout alive instead of turning a registry blip into a total outage.",
  },
} satisfies Record<string, ExchangeDiagram>;

export const serviceDiscoveryLesson: Lesson = {
  slug: "service-discovery-health",
  title: "Service Discovery",
  subtitle: "How callers find live pods when IPs change every minute — registries, heartbeats, and health checks.",
  level: "Intermediate",
  minutes: 10,
  nodes: [
    { id: "caller", label: "Checkout", shape: "hex", color: "client", icon: "server", u: 0, v: 5, size: 1.0 },
    { id: "reg", label: "Registry", sub: "name → live IPs", shape: "cyl", color: "lb", u: 7, v: 5, size: 1.0 },
    { id: "a", label: "Pod A", sub: "10.0.0.4", shape: "hex", color: "server", icon: "server", u: 16, v: 0, size: 0.9 },
    { id: "b", label: "Pod B", sub: "10.0.0.9", shape: "hex", color: "server", icon: "server", u: 16, v: 10, size: 0.9 },
  ],
  links: [
    { a: "caller", b: "reg" },
    { a: "caller", b: "a", branch: true },
    { a: "caller", b: "b", branch: true },
    { a: "reg", b: "a", via: [[7, 0]] },
    { a: "reg", b: "b", via: [[16, 5]] },
  ],
  metricsSpec: [
    { id: "call", label: "Call to B", icon: "activity" },
    { id: "stale", label: "Stale window", icon: "gauge" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Explain why callers look up a service NAME instead of hardcoded IP addresses",
    "Compare Client-side, Server-side (Kubernetes), and DNS-based discovery",
    "Trace register → heartbeat → crash → stale window → TTL expiry → deregister",
    "Tell liveness (/livez) from readiness (/readyz) — and keep the DB out of liveness",
    "Survive a registry outage with a cached last-known list and retries",
  ],
  steps: [
    base({
      short: "Three styles",
      tag: "PROBLEM",
      title: "Three ways callers find live instances",
      scene: {
        kind: "discovery-styles",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Discovery styles",
        moments: [
          {
            label: "Client-side Discovery",
            html: true,
            text:
              rpPill("No extra proxy hop", "ok") +
              rpFlow("Caller", "Asks Registry → dials Pod B directly") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling <b>directory assistance</b> to get a plumber's current cell number, then dialing the plumber yourself.",
              ) +
              rpCard(
                "what",
                "What it is",
                "The calling service queries a registry (like <b>Consul</b> or <b>Eureka</b>) to get live IPs, picks one itself (load balancing), and connects directly.",
              ) +
              rpCard("bad", "Trade-off", "Every programming language in your company needs a smart lookup library and caching logic."),
          },
          {
            label: "Server-side Discovery",
            html: true,
            text:
              rpPill("Most popular today", "ok") +
              rpFlow("Caller", "K8s Service / LB → ready pod", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dialing a <b>hotel front desk</b>. You remember one easy number; the receptionist connects you to whichever staff member is on duty.",
              ) +
              rpCard(
                "what",
                "What it is",
                "Callers send traffic to one stable address (like <code>payments:8080</code>). A load balancer or <b>Kubernetes Service</b> looks up ready pods and forwards the call.",
              ) +
              rpCard("good", "Big win", "Callers stay completely simple—zero discovery SDK needed in any language!"),
          },
          {
            label: "DNS-based Discovery",
            html: true,
            text:
              rpPill("Universal · Slowest updates", "warn") +
              rpFlow("payments.internal", "Cached IPs until TTL ends", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Saving a friend's number in your <b>phone contacts</b>. Works everywhere—until they change numbers and you keep calling the old one!",
              ) +
              rpCard(
                "what",
                "What it is",
                "A DNS server returns IP addresses with a <b>TTL</b> (cache timer, e.g. 30 s). Works with literally every client without extra code.",
              ) +
              rpCard("bad", "Watch out", "Operating systems and JVMs aggressively cache DNS answers—so dead IPs stay around until the TTL expires."),
          },
        ],
      },
      text: ["Pick a discovery style to see who performs the lookup."],
      learned: 1,
    }),
    base({
      short: "Why discovery",
      tag: "TECHNIQUE",
      title: "Why not just hardcode the IP address?",
      show: ["caller", "reg", "a", "b"],
      autoPlay: true,
      promoteFocus: true,
      sectionLabel: "Names vs IPs",
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full Journey: When a Pod Restarts at a New IP",
        subtitle: "Watch why hardcoded IP addresses fail on every cloud deploy or autoscale event.",
        chain: ["Checkout", "Old IP (.5) Fails", "Pod B Registers (.9)", "Lookup 'payments'", "Call Succeeds"],
        items: [
          { badge: "Problem", label: "Pod B restarts with a brand-new IP (.9)", detail: "In containers and autoscaling, IPs are temporary—every deploy replaces pods with new addresses.", tone: "bad" },
          { badge: "Register", label: "New Pod B registers in the Registry", detail: "Pod B checks in: 'Hi, I'm payments, reach me at 10.0.0.9!' and sends regular heartbeats.", tone: "info" },
          { badge: "Lookup", label: "Checkout asks for 'payments' by name", detail: "Instead of memorizing .4 and .5, Checkout looks up the logical service name.", tone: "info" },
          { badge: "Connect", label: "Call routes cleanly to live Pod B (.9)", detail: "Zero manual config edits, zero redeploys when scaling from 4 pods to 40!", tone: "ok" },
        ],
      },
      flows: [
        { from: "caller", to: "a", kind: "request", count: 1, speed: 0.45 },
        { from: "caller", to: "b", kind: "request", count: 1, speed: 0.45 },
      ],
      badges: { caller: { text: "fixed: .4 & .5", tone: "bad" } },
      state: { reg: "ghost" },
      text: ["Toggle the 3 stages to watch hardcoded IPs break and a Registry save the call."],
      learned: 2,
      focus: [
        {
          id: "fixed",
          label: "1 · Fixed IPs",
          title: "Fixed IPs: Hardcoded Addresses (Fragile)",
          html: true,
          view: {
            flows: [
              { from: "caller", to: "a", kind: "request", count: 1, speed: 0.45 },
              { from: "caller", to: "b", kind: "request", count: 1, speed: 0.45 },
            ],
            badges: { caller: { text: "fixed: .4 & .5", tone: "bad" } },
            state: { reg: "ghost" },
          },
          text:
            rpPill("Works only if nothing moves", "warn") +
            rpFlow("Checkout config", "10.0.0.4, 10.0.0.5") +
            rpCard("what", "What happens", "Checkout keeps IP addresses baked into its config file. Fine for 2 static VMs that never restart."),
        },
        {
          id: "replaced",
          label: "2 · Pod B moves!",
          title: "Pod Moved: Old IP (.5) Fails!",
          html: true,
          view: {
            flows: [
              { from: "caller", to: "a", kind: "request", count: 1, speed: 0.45 },
              { from: "caller", to: "b", kind: "fail", count: 2, speed: 0.45, label: "call to .5 fails!" },
            ],
            badges: {
              caller: { text: "still dials .5", tone: "bad" },
              b: { text: "now 10.0.0.9", tone: "warn" },
            },
            state: { reg: "ghost", b: "down" },
          },
          text:
            rpPill("Broken deploy!", "bad") +
            rpFlow("Checkout", "Dials dead .5 → FAIL", "bad") +
            rpCard("bad", "Why it broke", "A deploy or crash replaced Pod B at <code>10.0.0.9</code>. Nobody told Checkout, so 50% of payments now crash!"),
        },
        {
          id: "registry",
          label: "3 · Add a Registry",
          title: "With Registry: Look Up a Name, Not an IP",
          html: true,
          view: {
            flows: [
              { from: "b", to: "reg", kind: "lookup", count: 1, speed: 0.45 },
              { from: "caller", to: "reg", kind: "lookup", count: 1, speed: 0.45, label: "lookup: payments" },
              { from: "caller", to: "b", kind: "request", count: 2, speed: 0.45 },
            ],
            badges: {
              reg: { text: "payments: .4, .9", tone: "good" },
              b: { text: "registered .9", tone: "good" },
            },
            state: { reg: "ok", b: "ok" },
          },
          text:
            rpPill("Self-healing lookup", "ok") +
            rpFlow("payments", "Registry → [.4, .9]", "ok") +
            rpCard("good", "Golden rule", "Pod B registers its new IP automatically. Callers only know the name <code>payments</code>—never temporary IP addresses."),
        },
      ],
    }),
    base({
      short: "Heartbeat & TTL",
      tag: "TECHNIQUE",
      title: "How the registry knows a pod died",
      scene: {
        kind: "discovery-lifecycle",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Registry lifecycle",
        moments: [
          {
            label: "Lifecycle 1: Pod Registers on Startup",
            html: true,
            text:
              rpPill("t = 0 s · Live", "ok") +
              rpFlow("Pod A & B", "Register name 'payments'") +
              rpCard("what", "What happens", "When a pod starts up, it registers its IP under <code>payments</code> (either by itself or via the platform like Kubernetes)."),
          },
          {
            label: "Lifecycle 2: Sends Heartbeats Every 5 s",
            html: true,
            text:
              rpPill("Every 5 s · TTL 15 s", "ok") +
              rpFlow("Pod", "I'm alive! → resets 15 s clock", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Tapping your friend's shoulder every 5 seconds saying <i>'Still here!'</i> If you stop tapping for 15 seconds, they assume you left.",
              ) +
              rpCard("what", "What is TTL?", "<b>Time To Live</b> (15 s = 3 missed heartbeats). Every beat refreshes the timer so healthy pods stay listed."),
          },
          {
            label: "Lifecycle 3: Pod B Crashes Silently",
            html: true,
            text:
              rpPill("Stale window begins!", "warn") +
              rpFlow("Pod B dead", "Still listed in Registry!", "bad") +
              rpCard("bad", "Why can't it say goodbye?", "A killed process or unplugged server cannot send a delete message. The registry simply doesn't know yet!"),
          },
          {
            label: "Lifecycle 4: Stale Window (Dead Pod Listed)",
            html: true,
            text:
              rpPill("2 of 3 beats missed", "bad") +
              rpFlow("GET payments", "Returns dead Pod B!", "bad") +
              rpCard(
                "why",
                "Key interview insight",
                "A service registry is <b>never 100% real-time accurate</b>. Between crash and TTL expiry, callers must use <b>timeouts + retry on another pod</b>.",
              ),
          },
          {
            label: "Lifecycle 5: TTL Expires → Dead Pod Removed",
            html: true,
            text:
              rpPill("t = 15 s · Removed", "ok") +
              rpFlow("3 missed beats", "Pod B removed from list", "ok") +
              rpCard("good", "Back to healthy", "After the 3rd missed beat, the registry drops Pod B so new lookups return only healthy Pod A."),
          },
          {
            label: "Lifecycle 6: Graceful Stop (0 s Stale Window)",
            html: true,
            text:
              rpPill("0 s stale window!", "ok") +
              rpFlow("Deregister first", "Drain active calls → stop", "ok") +
              rpCard("good", "Zero dropped requests", "During planned deploys, the pod removes itself FIRST, finishes current requests, and only then exits."),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Heartbeat & TTL Lifecycle (Why Stale Windows Exist)",
        subtitle: "Watch the 15-second gap between a silent crash and automatic eviction.",
        chain: ["Register", "Heartbeat 5s", "Pod Crashes", "Stale Window", "TTL Evict (15s)"],
        items: [
          { badge: "Live", label: "Pods register & beat every 5 s", detail: "Each beat resets the 15 s TTL timer.", tone: "ok" },
          { badge: "Crash", label: "Dead pod stops sending beats", detail: "Because a dead process can't deregister itself, it remains listed temporarily.", tone: "bad" },
          { badge: "Evict", label: "3 missed beats → removed at 15 s", detail: "Shorter TTLs catch crashes faster, but risk falsely dropping slow-but-alive pods!", tone: "warn" },
          { badge: "Deploy", label: "Planned stops deregister first", detail: "Graceful shutdown produces zero stale window.", tone: "ok" },
        ],
      },
      text: ["Step through 1→6 to watch the heartbeat timer catch a silent crash."],
      learned: 3,
    }),
    base({
      short: "Probes",
      tag: "TECHNIQUE",
      title: "Liveness (/livez) vs Readiness (/readyz)",
      scene: {
        kind: "discovery-probes",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Health check rules",
        moments: [
          {
            label: "Stuck Deadlock → Restart",
            html: true,
            text:
              rpPill("Liveness fails = RESTART", "bad") +
              rpFlow("/livez 500", "Orchestrator restarts pod", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Liveness</b> checks if you're unconscious (call an ambulance / restart). <b>Readiness</b> checks if you're busy cooking (don't seat new guests yet).",
              ) +
              rpCard("what", "When to fail /livez", "Only when the process itself is unrecoverably stuck—like a deadlock or frozen event loop."),
          },
          {
            label: "Warming Cache → Hold Traffic",
            html: true,
            text:
              rpPill("Readiness fails = NO TRAFFIC", "warn") +
              rpFlow("/readyz 503", "Keep pod alive, skip routing", "warn") +
              rpCard("good", "Never restart a warming pod!", "If you tied cache warm-up to <code>/livez</code>, Kubernetes would kill the pod right before it finishes warming—an infinite crash loop!"),
          },
          {
            label: "DB Blip → Keep DB Out!",
            html: true,
            text:
              rpPill("Classic trap!", "bad") +
              rpFlow("DB blip + deep /livez", "ALL pods restart together!", "bad") +
              rpCard(
                "bad",
                "Why deep checks cause outages",
                "If every pod's <code>/livez</code> queries Postgres, a 5-second DB hiccup crash-restarts your ENTIRE fleet at once—turning a blip into a 20-minute outage!",
              ) +
              rpCard("tip", "Best practice", "Keep <code>/livez</code> fast & local (just 'can my process handle a ping?'). Check tuning thresholds + add jitter so checks don't spike together."),
          },
        ],
      },
      text: ["Click each scenario to see whether Kubernetes should restart the pod or just pause traffic."],
      learned: 4,
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "How should these services find each other?",
      promoteCompare: true,
      sectionLabel: "Pick the right setup",
      compare: {
        subject: "Your setup",
        question: "How often do instances change, and who runs the platform?",
        cases: [
          {
            title: "3 static internal servers",
            signal: "IPs rarely change",
            bestFit: "Static config / DNS",
            situation: "Three reporting servers that haven't moved or scaled in a year.",
            rationale: "Running a replicated registry cluster adds ops work for zero benefit. Keep it simple.",
            reconsider: "Once servers start autoscaling or deploying daily, move to platform discovery.",
          },
          {
            title: "Kubernetes with autoscaling",
            signal: "Pods scale 4 → 40 daily",
            bestFit: "Server-side (K8s Service)",
            situation: "Payments runs inside one Kubernetes cluster with frequent rolling deploys.",
            rationale: "Kubernetes registers pods, runs /readyz, and updates endpoints automatically—callers just hit `payments:8080`.",
            reconsider: "For traffic crossing multiple clusters/clouds, add a gateway or service mesh.",
            exchange: exchanges.server,
          },
          {
            title: "Multi-region, 20 teams",
            signal: "Fast churn across platforms",
            bestFit: "Client-side / Registry",
            situation: "Services span multiple clouds and teams need ultra-low-latency direct routing.",
            rationale: "A replicated registry (Consul/etcd) gives fast updates with zero extra proxy hop—accept maintaining client SDKs.",
            reconsider: "If you consolidate onto one orchestrator, prefer its built-in server-side discovery.",
            exchange: exchanges.client,
          },
          {
            title: "Registry unreachable (2 min)",
            signal: "Discovery outage!",
            bestFit: "Cached last-known list",
            situation: "The registry cluster goes down briefly while all Payments pods are actually healthy.",
            rationale: "Keep serving using the cached list from 40 s ago + retries. Failing closed would turn a registry blip into a total outage!",
            reconsider: "If cached data is hours stale and services moved heavily, fail fast with a circuit breaker.",
            exchange: exchanges.cached,
          },
        ],
      },
      text: ["Match the discovery mechanism to how fast instances churn and what your platform provides."],
      learned: 5,
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "How to answer this in an interview",
      scene: {
        kind: "interview-answer",
        fill: true,
        expand: true,
        moments: [
          {
            label: "Follow-up 1: Stale window",
            text: "A crashed pod stays listed until its TTL expires (e.g. 3 missed heartbeats = 15 s). Callers MUST combine discovery with short timeouts and retries on another healthy instance.",
          },
          {
            label: "Follow-up 2: Liveness vs Readiness",
            text: "Liveness (/livez) failing restarts the container (for deadlocks). Readiness (/readyz) failing pauses traffic without restarting (for warm-up, config reload, or draining).",
          },
          {
            label: "Follow-up 3: DB in /livez?",
            text: "Never! If the database blips, every pod fails liveness simultaneously and crash-restarts—creating a massive self-inflicted outage (thundering herd).",
          },
          {
            label: "Follow-up 4: Registry goes down",
            text: "Replicate the registry (e.g. Raft consensus in etcd/Consul) AND have callers cache the last-known healthy address list so a registry blip doesn't stop healthy services from talking.",
          },
        ],
        answer: {
          sketchTitle: "Sketch this server-side discovery & probe loop",
          sketch: [
            { label: "Checkout", sub: "cached fallback", tone: "client" },
            { label: "payments Svc", sub: "stable name", tone: "gw" },
            { label: "Registry", sub: "heartbeats + TTL", tone: "edge" },
            { label: "Pod A & B", sub: "/readyz 200", tone: "svc" },
            { label: "Pod C", sub: "/readyz 503 (skip)", tone: "data" },
          ],
          pitch:
            "Because cloud instances constantly restart with new IPs, callers look up a logical service name instead of hardcoding addresses. Pods register themselves and send heartbeats to renew a TTL—meaning a silent crash creates a brief stale window until expiry, which callers handle with timeouts and retries. In Kubernetes I use server-side discovery so callers stay simple. For health checks, liveness restarts stuck processes while readiness merely pauses traffic during warm-up or draining—and I keep shared dependencies like the database out of liveness so one blip doesn't restart the whole fleet.",
          keywords: ["name not IP", "heartbeat & TTL", "stale window", "client vs server vs DNS", "/livez vs /readyz", "cached fallback"],
          followUps: [
            {
              tag: "Lifecycle",
              q: "What happens between a pod crashing and the registry noticing?",
              a: "A silent crash cannot deregister, so there is a stale window up to the TTL (e.g. 3 missed 5 s beats = 15 s). Callers absorb those few failed requests with timeouts and retries to another pod.",
            },
            {
              tag: "Probes",
              q: "What is the difference between liveness and readiness?",
              a: "Failing liveness (/livez) triggers a restart (for deadlocks). Failing readiness (/readyz) removes the pod from routing without restarting (for cache warming or graceful draining).",
            },
            {
              tag: "Pitfall",
              q: "Should /livez check if Postgres is reachable?",
              a: "No! A brief DB hiccup would fail /livez across EVERY pod simultaneously, restarting your entire fleet at once and prolonging the outage.",
            },
            {
              tag: "Resilience",
              q: "What if the service registry itself goes down?",
              a: "Run it replicated (Raft/quorum) AND let clients/routers keep serving from their cached last-known healthy endpoint list until the registry recovers.",
            },
          ],
          sayThis: [
            "Clearly separate discovery (finding candidates) from load balancing (picking one).",
            "Always distinguish /livez (restart) vs /readyz (pause traffic) and keep DB out of /livez.",
            "Mention tuning interval vs threshold (fast detection vs false-positive flapping) + jitter.",
          ],
          avoidThis: [
            "Calling /livez a 'deep health check' that hits databases and downstream APIs.",
            "Assuming DNS updates instantaneously (ignoring OS/JVM DNS TTL caching).",
            "Letting every call fail hard the moment the registry experiences a brief outage.",
          ],
        },
      },
      text: ["Cover name-not-IP, heartbeat TTL stale windows, /livez vs /readyz, and registry failure fallback."],
      learned: 5,
    }),
  ],
};
