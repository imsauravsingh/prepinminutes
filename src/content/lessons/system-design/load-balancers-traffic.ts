import type { Lesson } from "@/components/lessons/types";

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;

const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;

const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

const ALL_DEMO_NODES = ["users", "s1", "s2", "s3", "db", "lb", "store", "lb2"];

/**
 * Preserved isometric PrepFlow + TryIt demo for engines/src/prepflow-diagram.tsx
 * and engines/src/try-it.tsx. Keep nodes, links, config, metricsSpec, and steps intact.
 */
export const LOAD_BALANCERS_DEMO: Lesson = {
  slug: "load-balancers-traffic",
  title: "Load Balancers",
  subtitle: "One server can't take the rush. Spread the traffic, survive failures, and keep users logged in.",
  level: "Beginner",
  minutes: 10,
  nodes: [
    {
      id: "users",
      label: "Users",
      caption: "3,600 req/s at peak",
      captionIcon: "users",
      shape: "crowd",
      color: "crowd",
      u: 0,
      v: 4,
      size: 1.0,
    },
    { id: "lb", shape: "hex", label: "Load\nBalancer", color: "lb", icon: "split", u: 7, v: 4, size: 1.0 },
    {
      id: "lb2",
      shape: "hex",
      label: "Standby LB",
      caption: "takes over if needed",
      color: "lb",
      icon: "split",
      u: 7,
      v: 10.5,
      size: 0.9,
    },
    {
      id: "s1",
      label: "App 1",
      shape: "hex",
      color: "server",
      icon: "server",
      u: 14,
      v: -1,
      size: 1.0,
    },
    { id: "s2", label: "App 2", shape: "hex", color: "server", icon: "server", u: 14, v: 4, size: 1.0 },
    { id: "s3", label: "App 3", shape: "hex", color: "server", icon: "server", u: 14, v: 9, size: 1.0 },
    { id: "s4", label: "App 4", shape: "hex", color: "server", icon: "server", u: 14, v: 14, size: 1.0 },
    { id: "db", label: "Database", caption: "orders · users", shape: "cyl", color: "db", icon: "db", u: 21, v: 4, size: 1.0 },
    {
      id: "store",
      shape: "hex",
      label: "Sessions",
      sub: "Redis",
      color: "cache",
      icon: "key",
      u: 21,
      v: -3,
      size: 0.95,
    },
  ],
  links: [
    { a: "users", b: "s1", via: [[0, -1]], until: 1 },
    { a: "users", b: "lb" },
    {
      a: "lb",
      b: "s1",
      via: [
        [10.5, 4],
        [10.5, -1],
      ],
    },
    { a: "lb", b: "s2" },
    {
      a: "lb",
      b: "s3",
      via: [
        [10.5, 4],
        [10.5, 9],
      ],
    },
    {
      a: "s1",
      b: "db",
      via: [
        [17.5, -1],
        [17.5, 4],
      ],
    },
    { a: "s2", b: "db" },
    {
      a: "s3",
      b: "db",
      via: [
        [17.5, 9],
        [17.5, 4],
      ],
    },
    {
      a: "s1",
      b: "store",
      via: [
        [17.5, -1],
        [17.5, -3],
      ],
    },
    {
      a: "s2",
      b: "store",
      via: [
        [16, 4],
        [16, -3],
      ],
    },
    {
      a: "lb",
      b: "s4",
      via: [
        [10.5, 4],
        [10.5, 14],
      ],
    },
    {
      a: "s4",
      b: "db",
      via: [
        [17.5, 14],
        [17.5, 4],
      ],
    },
    { a: "lb", b: "lb2", dash: true },
  ],
  config: {
    rules: "load-balancers",
    controls: [
      {
        id: "traffic",
        kind: "slider",
        label: "Traffic",
        help: "More users at once. Watch which server fills up first.",
        values: [1200, 2400, 3600, 4800, 6000, 7200],
        unit: "req/s",
      },
      { id: "servers", kind: "stepper", label: "Servers", help: "More servers: more room, more cost.", min: 2, max: 4 },
      {
        id: "algo",
        kind: "choice",
        label: "Algorithm",
        help: "How the balancer picks a server.",
        options: [
          { value: "rr", label: "Round robin" },
          { value: "least", label: "Least connections" },
        ],
      },
      { id: "hc", kind: "toggle", label: "Health checks", help: "Ping each server every 5 s; take dead ones out." },
      { id: "crash", kind: "event", label: "Crash a server", icon: "warn" },
      { id: "spike", kind: "event", label: "Traffic spike ×3", icon: "activity" },
    ],
  },
  metricsSpec: [
    { id: "rps", label: "Requests/s", icon: "activity" },
    { id: "p95", label: "p95 latency", icon: "timer" },
    { id: "err", label: "Errors", icon: "alert" },
    { id: "healthy", label: "Healthy servers", icon: "heart" },
  ],
  learn: [
    "Why one server stops being enough",
    "What a load balancer does",
    "Round robin vs least connections",
    "Why servers should be stateless",
    "How health checks remove dead servers",
    "Keeping the load balancer itself safe",
  ],
  steps: [
    {
      short: "Rush hour",
      tag: "PROBLEM",
      title: "One server, too many users",
      show: ["users", "s1", "db"],
      state: { s1: "busy" },
      flows: [
        { from: "users", to: "s1", kind: "slow", count: 6, speed: 0.25, label: "3,600 req/s", labelIcon: "users", labelAt: 0.3 },
        { from: "s1", to: "db", kind: "request", count: 2, speed: 0.5 },
      ],
      badges: { s1: { text: "1,600 queued", tone: "bad", icon: "warn" } },
      meters: { s1: 100 },
      metrics: { rps: ["3,600", "bad"], p95: ["2.4 s", "bad"], err: ["6%", "bad"], healthy: ["1/1", "warn"] },
      text: [
        "A sale starts and traffic jumps to <b class='k'>3,600 requests a second</b>. One app server can handle about 2,000.",
      ],
      learned: 1,
    },
    {
      short: "Load balancer",
      tag: "SOLUTION",
      title: "Put a load balancer in front",
      state: { s1: "ok", s2: "ok", s3: "ok" },
      show: ["users", "lb", "s1", "s2", "s3", "db"],
      flows: [
        { from: "users", to: "lb", kind: "request", count: 5, speed: 0.4 },
        { from: "lb", to: "s1", kind: "request", count: 2, speed: 0.45 },
        { from: "lb", to: "s2", kind: "request", count: 2, speed: 0.45 },
        { from: "lb", to: "s3", kind: "request", count: 2, speed: 0.45 },
      ],
      badges: { lb: { text: "1 address → 3 servers", tone: "good" } },
      meters: { s1: 60, s2: 60, s3: 60 },
      metrics: { rps: ["3,600"], p95: ["120 ms", "good"], err: ["0.1%", "good"], healthy: ["3/3", "good"] },
      text: [
        "A <b class='k'>load balancer</b> owns the public address and shares work across all three servers.",
      ],
      learned: 2,
    },
    {
      short: "Round robin",
      tag: "PROBLEM",
      title: "Equal turns, unequal work",
      show: ["users", "lb", "s1", "s2", "s3", "db"],
      state: { s2: "busy" },
      flows: [
        { from: "users", to: "lb", kind: "request", count: 5, speed: 0.4 },
        { from: "lb", to: "s1", kind: "request", count: 2, speed: 0.45 },
        { from: "lb", to: "s2", kind: "heavy", count: 2, speed: 0.2, label: "round robin", labelIcon: "rotate", labelAt: 0.5 },
        { from: "lb", to: "s3", kind: "request", count: 2, speed: 0.45 },
        { from: "s2", to: "db", kind: "heavy", count: 3, speed: 0.2 },
      ],
      badges: { s2: { text: "14 queued", tone: "bad", icon: "warn" } },
      meters: { s1: 40, s2: 98, s3: 40 },
      metrics: { rps: ["3,600"], p95: ["900 ms", "bad"], err: ["0.5%", "warn"], healthy: ["3/3", "good"] },
      text: [
        "With <b class='k'>round robin</b>, slow report exports pile up on App 2 while the others are half idle.",
      ],
      config: {
        set: { traffic: 3600, servers: 3, algo: "rr", hc: false, slow: true, crashed: "" },
        lock: ["hc"],
        try: { control: "algo", text: "Switch to Least connections and watch App 2 cool down." },
      },
      learned: 2,
    },
    {
      short: "Least conn.",
      tag: "SOLUTION",
      title: "Send work to the least busy",
      state: { s1: "ok", s3: "ok" },
      show: ["users", "lb", "s1", "s2", "s3", "db"],
      flows: [
        { from: "users", to: "lb", kind: "request", count: 5, speed: 0.4 },
        { from: "lb", to: "s1", kind: "request", count: 3, speed: 0.45 },
        { from: "lb", to: "s2", kind: "heavy", count: 1, speed: 0.3, label: "least connections", labelIcon: "gauge" },
        { from: "lb", to: "s3", kind: "request", count: 3, speed: 0.45 },
      ],
      badges: {},
      meters: { s1: 66, s2: 72, s3: 64 },
      metrics: { rps: ["3,600"], p95: ["130 ms", "good"], err: ["0.1%", "good"], healthy: ["3/3", "good"] },
      text: [
        "With <b class='k'>least connections</b>, the balancer picks the server with the fewest open requests.",
      ],
      config: {
        set: { traffic: 3600, servers: 3, algo: "least", hc: false, slow: true, crashed: "" },
        lock: ["hc"],
        try: { control: "traffic", text: "Raise the traffic. When does even least connections run out of room?" },
      },
      learned: 3,
    },
    {
      short: "Server dies",
      tag: "PROBLEM",
      title: "App 3 crashes",
      show: ["users", "lb", "s1", "s2", "s3", "db", "store"],
      state: { s3: "down", s1: "ok", s2: "ok" },
      flows: [
        { from: "users", to: "lb", kind: "request", count: 5, speed: 0.4 },
        { from: "lb", to: "s1", kind: "request", count: 2, speed: 0.45 },
        { from: "lb", to: "s2", kind: "request", count: 2, speed: 0.45 },
        { from: "lb", to: "s3", kind: "fail", count: 2, speed: 0.3, label: "502 error", labelIcon: "warn", labelAt: 0.5 },
      ],
      badges: { s3: { text: "no response", tone: "bad", icon: "warn" } },
      meters: { s1: 60, s2: 60 },
      metrics: { rps: ["3,600"], p95: ["131 ms", "good"], err: ["33%", "bad"], healthy: ["2/3", "warn"] },
      text: [
        "App 3 stops answering. Without health checks, the balancer keeps sending one in three requests there.",
      ],
      config: {
        set: { traffic: 3600, servers: 3, algo: "least", hc: false, slow: false, crashed: "s3" },
        try: { control: "hc", text: "Turn on health checks and count the seconds until errors stop." },
      },
      learned: 4,
    },
    {
      short: "Health checks",
      tag: "SOLUTION",
      title: "Health checks remove dead servers",
      show: ["users", "lb", "s1", "s2", "s3", "db", "store"],
      state: { s3: "down", s1: "ok", s2: "ok" },
      flows: [
        { from: "users", to: "lb", kind: "request", count: 5, speed: 0.4 },
        { from: "lb", to: "s1", kind: "request", count: 3, speed: 0.45 },
        { from: "lb", to: "s2", kind: "request", count: 3, speed: 0.45 },
        { from: "lb", to: "s3", kind: "health", count: 1, speed: 0.25, label: "GET /health", labelIcon: "heart", labelAt: 0.5 },
      ],
      badges: { s3: { text: "out of pool", tone: "bad", icon: "warn" }, lb: { text: "2 healthy", tone: "good", icon: "heart" } },
      meters: { s1: 90, s2: 90 },
      metrics: { rps: ["3,600"], p95: ["200 ms", "warn"], err: ["0.1%", "good"], healthy: ["2/3", "warn"] },
      text: [
        "Every few seconds the balancer calls <b class='k'>/health</b> and takes dead servers out of rotation.",
      ],
      config: {
        set: { traffic: 3600, servers: 3, algo: "least", hc: true, slow: false, crashed: "s3" },
        try: { control: "crash", text: "Restore App 3, then crash a server yourself and watch the health check catch it." },
      },
      learned: 5,
    },
    {
      short: "LB backup",
      tag: "SOLUTION",
      title: "Don't let the balancer be the weak link",
      state: { s1: "ok", s2: "ok", s3: "ok" },
      show: ALL_DEMO_NODES,
      flows: [
        { from: "users", to: "lb", kind: "request", count: 5, speed: 0.4 },
        { from: "lb", to: "s1", kind: "request", count: 2, speed: 0.45 },
        { from: "lb", to: "s2", kind: "request", count: 2, speed: 0.45 },
        { from: "lb", to: "s3", kind: "request", count: 2, speed: 0.45 },
        { from: "lb", to: "lb2", kind: "health", count: 1, speed: 0.3, label: "heartbeat", labelIcon: "heart", labelAt: 0.5 },
      ],
      badges: {},
      meters: { s1: 60, s2: 60, s3: 60 },
      metrics: { rps: ["3,600"], p95: ["120 ms", "good"], err: ["0.1%", "good"], healthy: ["3/3", "good"] },
      text: [
        "A <b class='k'>standby</b> balancer watches the primary with heartbeats and takes over its address in seconds.",
      ],
      config: {
        set: { traffic: 3600, servers: 3, algo: "least", hc: true, slow: false, crashed: "" },
        try: { control: "spike", text: "Fire a spike, then add a server. New servers take a few seconds to help." },
      },
      learned: 6,
    },
  ],
};

export const loadBalancersLesson: Lesson = {
  slug: "load-balancers-traffic",
  title: "Load Balancers",
  subtitle: "One server cannot handle rush hour alone. Spread traffic fairly, skip crashed servers, and keep every user logged in.",
  level: "Beginner",
  minutes: 15,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "The two core jobs of a LB (Load Balancer): splitting traffic & checking health",
    "L4 TCP (Transmission Control Protocol) vs L7 HTTP (Hypertext Transfer Protocol) routing",
    "Choosing between Round Robin, Weighted, Least Connections, and IP (Internet Protocol) Hash",
    "Why sticky sessions fail and how shared Redis keeps app servers stateless",
    "Using GET /health probes, connection draining, and an Active-Passive LB backup",
    "Explaining load balancing clearly in a 30-second system design interview pitch",
  ],
  steps: [
    /* ========================================================================
     * STEP 1 — TWO JOBS (PROBLEM, lb-pillars, 2 moments)
     * ====================================================================== */
    {
      short: "Two Jobs",
      tag: "PROBLEM",
      title: "What Does a Load Balancer Actually Do?",
      show: [],
      metrics: {},
      text: [
        "When a flash sale hits, one app server quickly drowns. A LB (Load Balancer) sits in front with one public address and does two essential jobs.",
      ],
      scene: {
        kind: "lbal-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · Split Traffic",
            html: true,
            text: [
              rpPill("Job 1 · Traffic Splitting", "info"),
              rpFlow("3,600 req/s → 1 LB IP", "3 Apps × 1,200 req/s", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A friendly restaurant host standing at one front door. Instead of crowding every guest onto Table 1, the host guides each new group to an open table so nobody waits.",
              ),
              rpCard(
                "what",
                "One public address, many servers behind",
                "DNS (Domain Name System) points your domain to one LB (Load Balancer) IP (Internet Protocol) address. In an example 3,600 req/s rush, one 2,000 req/s server queues and times out — putting an LB in front fans traffic evenly across 3 servers (1,200 req/s each).",
              ),
              rpCard(
                "why",
                "Layer 4 vs Layer 7 routing",
                "An L4 LB routes super fast using only TCP (Transmission Control Protocol) IP and port. An L7 LB reads HTTP (Hypertext Transfer Protocol) paths like <code>/api</code> or <code>/images</code> and handles TLS (Transport Layer Security) encryption.",
              ),
            ].join(""),
          },
          {
            label: "2 · Health Checks",
            html: true,
            text: [
              rpPill("Job 2 · Health Checks", "ok"),
              rpFlow("GET /health → Timeout", "App 3 removed · 0 errors", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A coach checking runners before a relay race. If Runner 3 twists an ankle, the coach immediately hands the baton only to Runner 1 and Runner 2 so the team never stops.",
              ),
              rpCard(
                "what",
                "Skip crashed machines silently",
                "Every 5 seconds, the LB (Load Balancer) sends an HTTP (Hypertext Transfer Protocol) <code>GET /health</code> ping. If App 3 misses 2–3 pings, the LB stops sending users there so nobody sees an HTTP 502 (Bad Gateway) error page.",
              ),
              rpCard(
                "good",
                "Automatic recovery & N+1 headroom",
                "Once App 3 restarts and returns HTTP 200 (OK) again, the LB smoothly puts it back in rotation. Always keep N+1 spare capacity so remaining servers handle the load while one machine recovers.",
              ),
            ].join(""),
          },
        ],
      },
      learned: 1,
    },

    /* ========================================================================
     * STEP 2 — ROUTING RULES (TECHNIQUE, lb-algos, 4 moments)
     * ====================================================================== */
    {
      short: "Routing Rules",
      tag: "TECHNIQUE",
      title: "How Does the Load Balancer Pick the Next Server?",
      show: [],
      metrics: {},
      text: [
        "Not all servers are the same size, and not all requests take the same time. Pick the routing rule that matches your workload.",
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "How a Request Picks Its Backend Server",
        subtitle: "Trace one user request from DNS (Domain Name System) through the LB (Load Balancer) routing rule to a healthy app server.",
        chain: [
          "User hits DNS",
          "LB picks rule",
          "Route to healthy App",
          "Return fast reply",
        ],
        items: [
          {
            label: "1. DNS resolves to LB",
            detail: "The browser asks DNS (Domain Name System) for your site and gets the LB (Load Balancer) public IP (Internet Protocol) address.",
          },
          {
            label: "2. TLS & HTTP inspect",
            detail: "An L7 LB decrypts TLS (Transport Layer Security) and reads the HTTP (Hypertext Transfer Protocol) path to pick the target server pool.",
          },
          {
            label: "3. Apply routing algorithm",
            detail: "The LB applies Round Robin, Weighted, Least Connections, or IP (Internet Protocol) Hash against only healthy servers.",
          },
          {
            label: "4. Forward & stream reply",
            detail: "The chosen app server computes the response and streams it back through the LB to the user in milliseconds.",
          },
        ],
      },
      scene: {
        kind: "lbal-algos",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · Round Robin",
            html: true,
            text: [
              rpPill("Rule 1 · Round Robin", "info"),
              rpFlow("Req 1 → 2 → 3 → 4", "App 1 → 2 → 3 → 1", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Dealing playing cards around a table: one card to Player 1, one to Player 2, one to Player 3, then back to Player 1.",
              ),
              rpCard(
                "what",
                "Simple, fast, zero guesswork",
                "Round Robin hands requests out in strict rotation. It needs almost zero CPU (Central Processing Unit) tracking on the LB (Load Balancer) and works great when every server is identical and every request is fast.",
              ),
              rpCard(
                "bad",
                "Watch out for unequal work",
                "If App 2 catches a slow 12-second report export, Round Robin still keeps dealing it new clicks — causing a queue while App 1 and App 3 sit half idle.",
              ),
            ].join(""),
          },
          {
            label: "2 · Weighted",
            html: true,
            text: [
              rpPill("Rule 2 · Weighted", "warn"),
              rpFlow("Weights 3 : 2 : 1", "App 1 gets 50% of traffic", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Carrying grocery bags home with friends: the strongest friend carries 3 bags, the medium friend carries 2, and the smallest friend carries 1.",
              ),
              rpCard(
                "what",
                "Match traffic to server hardware",
                "When your pool mixes large and small machines (for example during a hardware upgrade), you assign weights like <code>3x</code>, <code>2x</code>, and <code>1x</code> so the LB (Load Balancer) sends proportionally more requests to the stronger server.",
              ),
              rpCard(
                "good",
                "Great for canary deploys too",
                "Teams also use weights to send 5% of traffic to a brand-new code version while 95% stays on the proven version.",
              ),
            ].join(""),
          },
          {
            label: "3 · Least Conn.",
            html: true,
            text: [
              rpPill("Rule 3 · Least Connections", "ok"),
              rpFlow("App 2 busy (7 open)", "Route to App 3 (1 open)", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Picking the shortest supermarket checkout line. If Lane 2 has someone with a giant full cart, you walk straight to Lane 3 instead.",
              ),
              rpCard(
                "what",
                "Counts live open requests",
                "Instead of blind turns, the LB (Load Balancer) tracks how many active TCP (Transmission Control Protocol) or HTTP (Hypertext Transfer Protocol) connections each server currently holds, and picks the lowest number.",
              ),
              rpCard(
                "good",
                "Protects fast clicks from slow exports",
                "When slow report exports or long chat sockets pile up on one server, Least Connections automatically steers quick user clicks to the cooler servers.",
              ),
            ].join(""),
          },
          {
            label: "4 · IP Hash",
            html: true,
            text: [
              rpPill("Rule 4 · IP Hash", "info"),
              rpFlow("hash(client IP) % 3", "User A → always App 1", "warn"),
              rpCard(
                "tip",
                "Think of it like…",
                "Sorting airport check-in desks by last name: A–H always walk to Desk 1, I–P to Desk 2, Q–Z to Desk 3.",
              ),
              rpCard(
                "what",
                "Deterministic routing from client IP",
                "The LB (Load Balancer) computes a hash of the user's IP (Internet Protocol) address modulo the number of servers so the same client lands on the same backend machine every time.",
              ),
              rpCard(
                "bad",
                "Corporate Wi-Fi hotspot trap",
                "If 500 employees share one office IP (Internet Protocol) address, IP Hash dumps all 500 onto one server while the other servers stay empty — and adding a server reshuffles almost everyone.",
              ),
            ].join(""),
          },
        ],
      },
      learned: 3,
    },

    /* ========================================================================
     * STEP 3 — SESSIONS (TECHNIQUE, lb-stateless, 4 moments)
     * ====================================================================== */
    {
      short: "Sessions",
      tag: "TECHNIQUE",
      title: "Why Users Keep Getting Logged Out (and How to Fix It)",
      show: [],
      metrics: {},
      text: [
        "Adding more servers behind a LB (Load Balancer) creates a classic beginner bug: login sessions trapped inside one server's memory.",
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Stateless Login Flow With a Shared Session Store",
        subtitle: "See how moving sessions to Redis lets any server handle any user click without random logouts.",
        chain: [
          "Login on App 1",
          "Save sid in Redis",
          "Next click → App 2",
          "App 2 reads Redis ✓",
        ],
        items: [
          {
            label: "1. User logs in on App 1",
            detail: "App 1 verifies the password and generates a random session ID cookie (for example <code>sid=42</code>).",
          },
          {
            label: "2. Write session to shared Redis",
            detail: "Instead of keeping <code>sid=42</code> in App 1's local RAM (Random Access Memory), App 1 saves it in a shared Redis store.",
          },
          {
            label: "3. Next click lands on App 2",
            detail: "The LB (Load Balancer) routes the user's next HTTP (Hypertext Transfer Protocol) click to App 2 with the same cookie.",
          },
          {
            label: "4. App 2 verifies in ~1 ms",
            detail: "App 2 looks up <code>sid=42</code> in shared Redis in ~1 ms and serves the page — zero logouts even if App 1 restarts!",
          },
        ],
      },
      scene: {
        kind: "lbal-stateless",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · Logged Out Trap",
            html: true,
            text: [
              rpPill("Problem · Random Logouts", "bad"),
              rpFlow("Login App 1 → Click App 2", "2 in 3 clicks logged out!", "bad"),
              rpCard(
                "tip",
                "Think of it like…",
                "Checking your coat at Counter 1, getting a ticket, and walking up to Counter 2 later — Counter 2 has no idea who you are because your coat is locked behind Counter 1.",
              ),
              rpCard(
                "what",
                "Local memory is invisible to other servers",
                "When Priya logs in on App 1 and App 1 stores her session in its own RAM (Random Access Memory), her next click routed by the LB (Load Balancer) to App 2 fails with a login prompt.",
              ),
              rpCard(
                "bad",
                "Scales badly as you add servers",
                "With 3 app servers, 2 out of 3 requests hit a server that does not recognize the user.",
              ),
            ].join(""),
          },
          {
            label: "2 · Sticky Sessions",
            html: true,
            text: [
              rpPill("Workaround · Sticky Cookie", "warn"),
              rpFlow("LB sets sticky cookie", "Priya pinned to App 1", "warn"),
              rpCard(
                "tip",
                "Think of it like…",
                "Assigning each customer to one specific bank teller forever. Even if three other tellers are free, you must wait in your assigned teller's line.",
              ),
              rpCard(
                "what",
                "How sticky sessions work",
                "An L7 LB (Load Balancer) adds an affinity cookie to the HTTP (Hypertext Transfer Protocol) response so every future click from Priya goes straight back to App 1.",
              ),
              rpCard(
                "bad",
                "Two big production flaws",
                "First, power users overload their pinned server while other servers sit idle. Second, if App 1 crashes or restarts for a deploy, every user pinned to App 1 gets logged out immediately.",
              ),
            ].join(""),
          },
          {
            label: "3 · Shared Store",
            html: true,
            text: [
              rpPill("Best Practice · Shared Store", "ok"),
              rpFlow("App 1 & App 2 → Redis", "~1 ms session lookup ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Putting every hotel guest's keycard record in one central front-desk computer so any staff member at any counter can help you instantly.",
              ),
              rpCard(
                "what",
                "Externalize session state",
                "Every app server writes and reads login sessions in one shared in-memory store (usually Redis). Looking up a session key takes around 1 millisecond.",
              ),
              rpCard(
                "good",
                "Works with every routing algorithm",
                "Because any app server can verify <code>sid=42</code> from Redis, your LB (Load Balancer) is free to route every click to the least busy server.",
              ),
            ].join(""),
          },
          {
            label: "4 · Stateless Servers",
            html: true,
            text: [
              rpPill("Goal · Stateless Pool", "ok"),
              rpFlow("Zero state in server RAM", "Scale & deploy freely ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Identical taxi cabs in a city fleet. You do not care which cab picks you up because your destination and payment live in the app, not in one specific car.",
              ),
              rpCard(
                "what",
                "What stateless really means",
                "A stateless app server keeps zero user-specific data in its own RAM (Random Access Memory) between requests. All durable data lives in the database and sessions live in Redis.",
              ),
              rpCard(
                "good",
                "Unlocks auto-scaling & zero-downtime deploys",
                "You can spin up App 4 during a rush or restart App 1 for a security patch without logging out a single customer.",
              ),
            ].join(""),
          },
        ],
      },
      learned: 4,
    },

    /* ========================================================================
     * STEP 4 — HEALTH & BACKUP (TECHNIQUE, lb-health, 4 moments)
     * ====================================================================== */
    {
      short: "Health & Backup",
      tag: "TECHNIQUE",
      title: "Surviving Crashes, Deploys, and Load Balancer Failures",
      show: [],
      metrics: {},
      text: [
        "Spreading traffic is only half the story. Real production systems survive crashed servers, mid-day deploys, and even a dead LB (Load Balancer).",
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-End Failover & Zero-SPOF Protection",
        subtitle: "Watch how heartbeats protect both the app server pool and the LB (Load Balancer) tier itself.",
        chain: [
          "Ping GET /health",
          "Evict dead server",
          "Drain on deploy",
          "Standby LB failover",
        ],
        items: [
          {
            label: "1. Active health probes",
            detail: "Every 5 seconds the LB (Load Balancer) sends an HTTP (Hypertext Transfer Protocol) <code>GET /health</code> ping and expects HTTP 200 (OK).",
          },
          {
            label: "2. Evict crashed server",
            detail: "After 2–3 failed probes, the crashed server is removed from rotation so user error rates drop from 33% back to ~0.1%.",
          },
          {
            label: "3. Graceful connection draining",
            detail: "During deploys, the LB stops new traffic to the updating box while letting in-flight requests finish cleanly.",
          },
          {
            label: "4. Active-Passive LB pair",
            detail: "A Standby LB watches the Primary with heartbeats and takes over its VIP (Virtual Internet Protocol) address in seconds, removing the LB as a SPOF (Single Point Of Failure).",
          },
        ],
      },
      scene: {
        kind: "lbal-health",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · Heartbeat Ping",
            html: true,
            text: [
              rpPill("Health Check · Every 5 s", "ok"),
              rpFlow("LB → GET /health", "App replies 200 OK ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A lifeguard calling out to swimmers every few minutes and getting a thumbs-up back so they spot trouble immediately.",
              ),
              rpCard(
                "what",
                "Shallow vs deep health checks",
                "The LB (Load Balancer) pings an HTTP (Hypertext Transfer Protocol) endpoint like <code>GET /health</code> every 5 seconds. Good health endpoints check that the app process is responsive without overloading the database.",
              ),
              rpCard(
                "why",
                "Thresholds prevent false alarms",
                "Requiring 2–3 consecutive failures before eviction prevents a single tiny network hiccup from kicking out a healthy server.",
              ),
            ].join(""),
          },
          {
            label: "2 · Server Crashes",
            html: true,
            text: [
              rpPill("Crash · Auto-Eviction", "bad"),
              rpFlow("App 3 dies → 2 misses", "Errors drop 33% → 0.1%", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A highway GPS app seeing a blocked lane ahead and automatically rerouting cars onto the two open lanes before they hit a dead end.",
              ),
              rpCard(
                "what",
                "What happens without vs with checks",
                "Without health checks, 1 out of 3 users (33%) keeps hitting dead App 3 and seeing HTTP 502 (Bad Gateway). With health checks on, App 3 is pulled out of the pool in seconds and errors vanish.",
              ),
              rpCard(
                "why",
                "Always plan N+1 spare capacity",
                "When 1 of 3 servers dies in a 3,600 req/s rush, the remaining 2 servers jump from 1,200 req/s to 1,800 req/s each — N+1 headroom keeps them healthy until a replacement boots.",
              ),
            ].join(""),
          },
          {
            label: "3 · Safe Drain",
            html: true,
            text: [
              rpPill("Deploy · Graceful Drain", "warn"),
              rpFlow("0 new calls to App 2", "In-flight calls finish ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A coffee shop flipping the door sign to Closed at 8 PM: no new customers walk in, but everyone already inside gets to finish their drink peacefully.",
              ),
              rpCard(
                "what",
                "Never kill mid-flight checkouts",
                "Before restarting App 2 for a deploy, the LB (Load Balancer) marks it as draining: zero new HTTP (Hypertext Transfer Protocol) requests go there, while existing in-flight calls get up to 30 seconds to finish.",
              ),
              rpCard(
                "good",
                "Rolling updates with zero user errors",
                "Drain App 2, update it, wait for <code>GET /health</code> to return HTTP 200 (OK), then repeat on App 1 and App 3.",
              ),
            ].join(""),
          },
          {
            label: "4 · Backup LB",
            html: true,
            text: [
              rpPill("Redundancy · Zero SPOF", "ok"),
              rpFlow("Primary LB heartbeat → Standby", "Standby takes VIP < 3 s", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Having a co-pilot in an airplane cockpit: both watch the instruments, and if the lead pilot cannot fly, the co-pilot grabs the controls seamlessly.",
              ),
              rpCard(
                "what",
                "Do not let the LB become a SPOF",
                "Putting every user behind one LB (Load Balancer) creates a new SPOF (Single Point Of Failure). An Active-Passive pair runs heartbeats between Primary and Standby; if Primary stops answering, Standby claims the shared VIP (Virtual Internet Protocol) address in seconds.",
              ),
              rpCard(
                "good",
                "Managed cloud LBs do this automatically",
                "Cloud load balancers (such as AWS ALB/NLB or GCP Cloud Load Balancing) run multiple redundant nodes across availability zones behind DNS (Domain Name System) automatically.",
              ),
            ].join(""),
          },
        ],
      },
      learned: 5,
    },

    /* ========================================================================
     * STEP 5 — CHOOSE (SOLUTION, lb-choose, 4 moments)
     * ====================================================================== */
    {
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the Right Load Balancer Setup for 4 Real Workloads",
      show: [],
      metrics: {},
      text: [
        "Click each real-world scenario to see whether it calls for L7 HTTP, L4 TCP, Round Robin, Least Connections, or Multi-Region Geo-DNS.",
      ],
      scene: {
        kind: "lbal-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · Equal API",
            html: true,
            text: [
              rpPill("Pick · L7 HTTP + Round Robin", "info"),
              rpFlow("Uniform ~15 ms API calls", "L7 ALB + Round Robin ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A fast-food drive-thru where every single customer orders the exact same burger — simple turn-taking between identical windows keeps everyone moving at top speed.",
              ),
              rpCard(
                "good",
                "Why L7 + Round Robin wins",
                "An L7 HTTP (Hypertext Transfer Protocol) LB (Load Balancer) handles TLS (Transport Layer Security) termination and path routing (<code>/api</code> vs <code>/static</code>), while Round Robin spreads fast identical requests with zero overhead.",
              ),
              rpCard(
                "why",
                "When to switch later",
                "If you later add slow 10-second report endpoints onto the same servers, switch the rule to Least Connections.",
              ),
            ].join(""),
          },
          {
            label: "2 · Heavy Exports",
            html: true,
            text: [
              rpPill("Pick · L7 HTTP + Least Conn.", "ok"),
              rpFlow("20 ms clicks + 12 s exports", "L7 + Least Connections ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Airport security where one traveler has five bags to inspect — sending everyone else to the shorter open lanes prevents a massive backlog.",
              ),
              rpCard(
                "good",
                "Why Least Connections wins",
                "Counting open HTTP (Hypertext Transfer Protocol) connections keeps fast user clicks away from any server bogged down rendering heavy PDF or CSV exports.",
              ),
              rpCard(
                "why",
                "Pro production tip",
                "Enable graceful connection draining so mid-day code deploys never cut off a 12-second download halfway through.",
              ),
            ].join(""),
          },
          {
            label: "3 · Live Chat",
            html: true,
            text: [
              rpPill("Pick · L4 TCP + Least Conn.", "warn"),
              rpFlow("Persistent WebSocket/TCP", "L4 NLB + Least Conn. ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A highway toll booth that waves E-ZPass cars straight through without opening their trunks — pure speed for millions of continuous trips.",
              ),
              rpCard(
                "good",
                "Why L4 TCP wins",
                "An L4 LB (Load Balancer) routes raw TCP (Transmission Control Protocol) packets by IP (Internet Protocol) and port at wire speed without inspecting every chat message, while Least Connections keeps open sockets balanced.",
              ),
              rpCard(
                "why",
                "Keep chat state out of server RAM",
                "Store online presence and message pub/sub in shared Redis so reconnecting users can land on any healthy chat server.",
              ),
            ].join(""),
          },
          {
            label: "4 · Global App",
            html: true,
            text: [
              rpPill("Pick · Geo-DNS + Regional LBs", "info"),
              rpFlow("Tokyo · London · New York", "Geo-DNS → Local LB Pair ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Calling a global delivery chain: your phone automatically connects to the nearest city's kitchen instead of shipping a pizza across an ocean.",
              ),
              rpCard(
                "good",
                "Why Geo-DNS + Active-Passive LBs win",
                "Geo-DNS (Domain Name System) routes each user to the closest region's redundant LB (Load Balancer) pair, slashing cross-ocean latency and removing any single region as a SPOF (Single Point Of Failure).",
              ),
              rpCard(
                "why",
                "DNS caching nuance",
                "Because browsers cache DNS (Domain Name System) answers for minutes, always run Active-Passive LBs inside each region for instant sub-3-second failover.",
              ),
            ].join(""),
          },
        ],
      },
      learned: 5,
    },

    /* ========================================================================
     * STEP 6 — INTERVIEW (RECAP, lb-interview, 5 moments)
     * ====================================================================== */
    {
      short: "Interview",
      tag: "RECAP",
      title: "Explain Load Balancers Clearly on an Interview Whiteboard",
      show: [],
      metrics: {},
      text: [
        "Walk the interviewer through one clean 3-branch diagram: Routing Rules, Stateless Sessions, and Health Checks + Redundant LB Backup.",
      ],
      scene: {
        kind: "lbal-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "Full flow",
            html: true,
            text: [
              rpPill("Interview · Full Flow", "ok"),
              rpFlow("Users → Redundant LB", "Stateless Apps + Redis ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A three-part safety net at a busy airport: smart gate assignment (Routing), central passenger lookup (Stateless Redis), and runway checks with a backup tower (Health & Backup LB).",
              ),
              rpCard(
                "what",
                "What interviewers listen for",
                "Name the layer (L4 TCP vs L7 HTTP), pick an algorithm with a reason, keep app servers stateless via shared Redis, and explicitly remove the LB (Load Balancer) as a SPOF (Single Point Of Failure).",
              ),
              rpCard(
                "good",
                "30-second structure",
                "Use the copyable 30-second pitch on the stage to practice a crisp, natural delivery without memorizing toy numbers.",
              ),
            ].join(""),
          },
          {
            label: "Q1 · Algorithms",
            html: true,
            text: [
              rpPill("Q1 · Routing Rules", "info"),
              rpFlow("Uniform API vs Mixed Exports", "Round Robin → Least Conn.", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Dealing cards when every card is identical (Round Robin) versus walking to the shortest checkout lane when some carts are huge (Least Connections).",
              ),
              rpCard(
                "what",
                "How to answer cleanly",
                "Start with Round Robin for identical servers and uniform fast HTTP (Hypertext Transfer Protocol) requests. Switch to Weighted for mixed hardware sizes, Least Connections when slow requests mix with fast clicks, and mention IP (Internet Protocol) Hash's office-Wi-Fi hotspot caveat.",
              ),
            ].join(""),
          },
          {
            label: "Q2 · Sticky vs Shared",
            html: true,
            text: [
              rpPill("Q2 · Stateless Sessions", "warn"),
              rpFlow("Sticky Cookie → Shared Redis", "Zero logouts on crash ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping guest bookings in one shared hotel computer instead of scribbling them on one receptionist's personal notepad.",
              ),
              rpCard(
                "what",
                "How to answer cleanly",
                "Explain that sticky sessions cause uneven server load and log pinned users out if a box crashes. Storing login sessions in a shared Redis store (~1 ms lookup) makes app servers stateless so you can scale or restart any server safely.",
              ),
            ].join(""),
          },
          {
            label: "Q3 · Health Failover",
            html: true,
            text: [
              rpPill("Q3 · Health & Drain", "ok"),
              rpFlow("GET /health + Drain", "Zero user errors ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Testing every bridge lane before opening it and letting cars already on the bridge finish crossing before closing a lane for maintenance.",
              ),
              rpCard(
                "what",
                "How to answer cleanly",
                "Configure active HTTP (Hypertext Transfer Protocol) <code>GET /health</code> checks every 5 seconds with a 2–3 failure threshold, keep N+1 spare capacity headroom, and use connection draining during deploys so in-flight requests finish cleanly.",
              ),
            ].join(""),
          },
          {
            label: "Q4 · LB Backup",
            html: true,
            text: [
              rpPill("Q4 · Zero SPOF", "ok"),
              rpFlow("Primary LB + Standby LB", "Shared VIP failover < 3 s", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Having a backup power generator that kicks in automatically within seconds if the main power line goes dark.",
              ),
              rpCard(
                "what",
                "How to answer cleanly",
                "Call out that a single LB (Load Balancer) is a SPOF (Single Point Of Failure). Fix it with an Active-Passive LB pair sharing a VIP (Virtual Internet Protocol) address via heartbeats — or managed multi-zone cloud LBs behind Geo-DNS (Domain Name System).",
              ),
            ].join(""),
          },
        ],
      },
      learned: 6,
    },
  ],
};
