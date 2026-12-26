import type { Lesson, LessonStep } from "@/components/lessons/types";
import { introView } from "@/components/lessons/rules/intro-system-design";

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;

const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;

const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/*
 * Preserved isometric PrepFlow demo for engines/src/prepflow-diagram.tsx
 * ("Queues and meters" demo picks a step with both `queues` and `meters`).
 */
export const INTRO_SD_DEMO: Lesson = {
  slug: "intro-system-design",
  title: "Intro to System Design",
  subtitle: "Grow one shop from a single machine to a design you can defend: scope, estimate, build, find what breaks.",
  level: "Beginner",
  minutes: 15,
  nodes: [
    {
      id: "users",
      label: "Users",
      caption: "463 req/s at peak",
      captionIcon: "users",
      shape: "crowd",
      color: "crowd",
      u: 0,
      v: 4,
      size: 1.0,
    },
    {
      id: "mono",
      label: "Server",
      sub: "app + database",
      shape: "box",
      color: "server",
      icon: "server",
      u: 12,
      v: 4,
      size: 1.05,
    },
    { id: "lb", shape: "hex", label: "Load\nBalancer", color: "lb", icon: "split", u: 6, v: 4, size: 0.95 },
    { id: "app", label: "App", shape: "hex", color: "server", icon: "server", u: 12, v: 4, size: 1.0 },
    { id: "app1", label: "App 1", shape: "hex", color: "server", icon: "server", u: 12, v: -1, size: 1.0 },
    { id: "app2", label: "App 2", shape: "hex", color: "server", icon: "server", u: 12, v: 4, size: 1.0 },
    { id: "app3", label: "App 3", shape: "hex", color: "server", icon: "server", u: 12, v: 9, size: 1.0 },
    { id: "db", label: "Database", caption: "products · orders", shape: "cyl", color: "db", icon: "db", u: 19, v: 4, size: 1.0 },
    {
      id: "replica",
      label: "Replica",
      caption: "copy of the database",
      shape: "cyl",
      color: "db",
      icon: "db",
      u: 19,
      v: 12,
      size: 0.85,
    },
    { id: "cache", label: "Cache", sub: "Redis", shape: "hex", color: "cache", icon: "key", u: 19, v: -3, size: 0.9 },
    { id: "queue", label: "Queue", shape: "queue", count: 3, u: 5, v: -6 },
    { id: "worker", label: "Worker", sub: "emails", shape: "hex", color: "server", icon: "clock", u: -1, v: -6, size: 0.85 },
  ],
  links: [
    { a: "users", b: "mono" },
    { a: "users", b: "app" },
    { a: "users", b: "lb" },
    { a: "lb", b: "app1", via: [[9, 4], [9, -1]] },
    { a: "lb", b: "app2" },
    { a: "lb", b: "app3", via: [[9, 4], [9, 9]] },
    { a: "app", b: "db" },
    { a: "app1", b: "db", via: [[17, -1], [17, 4]] },
    { a: "app2", b: "db" },
    { a: "app3", b: "db", via: [[17, 9], [17, 4]] },
    { a: "app", b: "cache", via: [[15, 4], [15, -3]] },
    { a: "app1", b: "cache", via: [[15, -1], [15, -3]] },
    { a: "app", b: "queue", via: [[12, -6]] },
    { a: "app1", b: "queue", via: [[12, -6]] },
    { a: "queue", b: "worker" },
    { a: "db", b: "replica", dash: true },
    { a: "app", b: "replica", via: [[16, 4], [16, 12]] },
    { a: "app2", b: "replica", via: [[16, 4], [16, 12]] },
  ],
  config: {
    rules: "intro-system-design",
    controls: [
      { id: "users", kind: "slider", label: "Daily users", help: "Millions of users a day; peak traffic follows.", values: [0.5, 1, 2, 4, 8], unit: "M" },
      { id: "servers", kind: "stepper", label: "App servers", help: "Two or more need a load balancer in front.", min: 1, max: 3 },
      { id: "cache", kind: "toggle", label: "Cache", help: "Keep hot reads in memory." },
      { id: "queue", kind: "toggle", label: "Queue", help: "Do slow work (emails) later, in a worker." },
      { id: "replica", kind: "toggle", label: "Replica", help: "A live copy that can take over." },
      { id: "dbcrash", kind: "event", label: "Crash the database", icon: "warn" },
      { id: "spike", kind: "event", label: "Traffic spike ×5", icon: "activity" },
    ],
  },
  metricsSpec: [
    { id: "rps", label: "Peak req/s", icon: "activity" },
    { id: "p95", label: "p95 latency", icon: "timer" },
    { id: "err", label: "Errors", icon: "alert" },
    { id: "spof", label: "Single points of failure", icon: "server" },
  ],
  learn: [
    "Agree the scope before drawing boxes",
    "Follow one request end to end",
    "Estimate the load before picking parts",
    "Bottlenecks move: app, then database",
    "The standard blocks: LB, cache, queue, replica",
    "Find and remove single points of failure",
  ],
  steps: [
    base({
      ...introView(
        base({
          short: "Queue",
          tag: "SOLUTION",
          title: "Do slow work later",
          show: ["users"],
          text: [
            "Orders still wait ~350 ms for the confirmation email. Put the email job on a <b class='k'>queue</b> and answer the user right away.",
            "A worker sends emails from the queue at its own pace. p95 drops from 430 ms to 80 ms, and a slow mail server can't slow down checkout.",
          ],
          changed: ["+ Queue + email worker", "~ p95 430 ms → 80 ms"],
          learned: 5,
        }),
        { users: 2, servers: 3, cache: true, queue: true },
      ),
    }),
    base({
      ...introView(
        base({
          short: "Recap",
          tag: "RECAP",
          title: "The design you can defend",
          show: ["users"],
          text: [
            "From one machine to: load balancer, three stateless app servers, a cache, a queue with a worker, and a replicated database.",
          ],
          changed: ["~ Full system: LB → 3 apps → cache · queue · DB + replica"],
          learned: 6,
        }),
        { users: 2, servers: 3, cache: true, queue: true, replica: true },
      ),
    }),
  ],
};

export const introSystemDesignLesson: Lesson = {
  slug: "intro-system-design",
  title: "Intro to System Design",
  subtitle: "Understand what System Design is, why it matters, and follow the categorized roadmap across all 87 topics.",
  level: "Beginner",
  minutes: 4,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Understand what System Design is and the problem it solves",
    "See how all 87 topics group into 6 clear categories",
    "Know what each category teaches and what skill it boosts",
  ],
  steps: [
    /* ========================================================================
     * PAGE 1 — WHAT IS IT? (3 moments, zero technical boxes)
     * ====================================================================== */
    {
      short: "What Is It",
      tag: "PROBLEM",
      title: "What is System Design?",
      show: [],
      metrics: {},
      text: [
        "See how an app goes from serving one user smoothly to handling hundreds at the exact same moment.",
      ],
      learned: 1,
      scene: {
        kind: "intro-comic-what",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · 1 Friend",
            html: true,
            text:
              rpPill("Page 1 · Panel 1", "ok") +
              rpFlow("1 Friend Taps", "Works Smoothly!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Making tea for <strong>one friend</strong> in your home kitchen. One stove, one kettle, zero rush.",
              ) +
              rpCard(
                "what",
                "This is normal coding",
                "Riya builds a small college app on her laptop. When one friend opens it, everything feels fast and easy.",
              ),
          },
          {
            label: "2 · 500 Friends",
            html: true,
            text:
              rpPill("Page 1 · Panel 2", "bad") +
              rpFlow("500 Friends at Once", "App Freezes!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Suddenly <strong>500 hungry students</strong> walk into that same home kitchen at 1 PM. One cook gets stuck right away.",
              ) +
              rpCard(
                "why",
                "Not a coding bug!",
                "Her code was totally fine! Building for <strong>1 person</strong> is just very different from serving a big crowd at the exact same second.",
              ),
          },
          {
            label: "3 · The Big Idea",
            html: true,
            text:
              rpPill("Page 1 · Panel 3", "info") +
              rpFlow("1 Cook → Whole Restaurant", "Zero Chaos", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A real café gives everyone one clear job: someone <strong>greets guests</strong>, several <strong>cooks</strong> make food, a <strong>pantry</strong> holds supplies, and <strong>runners</strong> deliver orders.",
              ) +
              rpCard(
                "good",
                "That's System Design!",
                "It's simply <strong>planning the whole setup behind an app</strong> so it stays fast, smooth, and dependable when lots of people show up.",
              ),
          },
        ],
      },
    },

    /* ========================================================================
     * PAGE 2 — ROADMAP (6 categories covering all 87 real topics)
     * ====================================================================== */
    {
      short: "Roadmap",
      tag: "SOLUTION",
      title: "System Design Roadmap (87 Topics in 6 Categories)",
      show: [],
      metrics: {},
      text: [
        "Click any category to see what topics it covers and what engineering skill it boosts.",
      ],
      learned: 3,
      scene: {
        kind: "intro-roadmap",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "01 · Foundations",
            html: true,
            text:
              rpPill("Category 1 of 6 · 10 topics", "warn") +
              rpFlow("Core Basics", "Clear Request Flow & Scoping", "ok") +
              rpCard(
                "what",
                "Topics in this category",
                "Requirements, Estimation, Client–Server, <strong>DNS (Domain Name System)</strong>, <strong>TCP (Transmission Control Protocol)</strong> vs <strong>UDP (User Datagram Protocol)</strong>, <strong>HTTP (HyperText Transfer Protocol)</strong> / HTTPS, Sync vs Async, Latency vs Throughput, Availability, and Redundancy.",
              ) +
              rpCard(
                "good",
                "What this boosts",
                "Gives you a clear mental model for scoping problems, estimating traffic, and tracing every request from start to finish.",
              ),
          },
          {
            label: "02 · Scaling & Cache",
            html: true,
            text:
              rpPill("Category 2 of 6 · 7 topics", "info") +
              rpFlow("Traffic Growth", "Speed & Capacity", "ok") +
              rpCard(
                "what",
                "Topics in this category",
                "Vertical vs Horizontal Scaling, <strong>Load Balancers</strong>, Stateful vs Stateless design, Caching, <strong>CDN (Content Delivery Network)</strong> & Edge Caching, Distributed Caching (Redis), and <strong>SQL (Structured Query Language)</strong> vs NoSQL data modeling.",
              ) +
              rpCard(
                "good",
                "What this boosts",
                "Helps you handle traffic spikes smoothly, remove single-machine bottlenecks, and pick fast storage and caching strategies.",
              ),
          },
          {
            label: "03 · APIs & Data",
            html: true,
            text:
              rpPill("Category 3 of 6 · 11 topics", "ok") +
              rpFlow("Growing Codebase", "Clean Boundaries & Safe Data", "ok") +
              rpCard(
                "what",
                "Topics in this category",
                "<strong>REST (Representational State Transfer)</strong> / GraphQL / gRPC / WebSockets, <strong>API (Application Programming Interface)</strong> Gateway, Serialization, Monolith to Microservices, Message Queues, Pub/Sub, Service Discovery, Storage Systems, Indexing, <strong>ACID (Atomicity, Consistency, Isolation, Durability)</strong>, and Trade-offs.",
              ) +
              rpCard(
                "good",
                "What this boosts",
                "Builds confidence in designing clean service contracts, decoupling slow background work, and keeping database queries fast and safe.",
              ),
          },
          {
            label: "04 · Reliability",
            html: true,
            text:
              rpPill("Category 4 of 6 · 8 topics", "bad") +
              rpFlow("Spikes & Failures", "High Uptime & Security", "ok") +
              rpCard(
                "what",
                "Topics in this category",
                "Rate Limiting, Circuit Breakers & Retries, Auth & Identity, Auto Scaling, Backpressure, Failover, <strong>SLA (Service Level Agreement)</strong> / <strong>SLO (Service Level Objective)</strong> / <strong>SLI (Service Level Indicator)</strong>, and Observability (Logs, Metrics, Tracing).",
              ) +
              rpCard(
                "good",
                "What this boosts",
                "Prepares you to protect APIs from overload or abuse, recover cleanly from outages, and measure system health with real numbers.",
              ),
          },
          {
            label: "05 · Distributed",
            html: true,
            text:
              rpPill("Category 5 of 6 · 22 topics", "info") +
              rpFlow("Many Machines", "Consistency & Global Scale", "ok") +
              rpCard(
                "what",
                "Topics in this category",
                "Replication & Sharding, <strong>CAP (Consistency, Availability, Partition Tolerance)</strong> & PACELC, Consistency Models, Consistent Hashing, B-Trees vs LSM-Trees, Quorums, Distributed IDs, Bloom Filters, Kafka, Sagas & <strong>CQRS (Command Query Responsibility Segregation)</strong>, Raft, Locks, Gossip, Encryption, Multi-Region, and Disaster Recovery.",
              ) +
              rpCard(
                "good",
                "What this boosts",
                "Teaches how large-scale platforms split data across servers and regions while balancing speed, availability, and accuracy.",
              ),
          },
          {
            label: "06 · Practice",
            html: true,
            text:
              rpPill("Category 6 of 6 · 29 topics", "ok") +
              rpFlow("All 5 Categories", "End-to-End Design Mastery", "ok") +
              rpCard(
                "what",
                "Topics in this category",
                "Interview Approach, <strong>Easy</strong> (URL Shortener, Autocomplete, Leaderboard, Notifications, File Upload), <strong>Medium</strong> (Chat, News Feed, E-Commerce, Ticket Booking, Video Streaming, Search Engine, Drive, Metrics), and <strong>Hard</strong> (Uber, Payment Gateway, Dynamo, Fraud Detection, Zoom, Docs, Scheduler, Rate Limiter, Cache, Queue, Webhooks).",
              ) +
              rpCard(
                "good",
                "What this boosts",
                "Turns theory into instinct so you can walk through any open-ended product design interview calmly from requirements to trade-offs.",
              ),
          },
        ],
      },
    },
  ],
};
