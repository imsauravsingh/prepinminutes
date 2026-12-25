// Checks for the Job Scheduler & Workflows Hard Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/distributed-workflow-scheduler.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { distributedWorkflowSchedulerLesson as L } from "./distributed-workflow-scheduler.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "distributed-workflow-scheduler.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 20 min, noLegend: true, and 9 isometric nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "distributed-workflow-scheduler",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "distributed-workflow-scheduler",
    "first 2-space slug match must be distributed-workflow-scheduler for ready.check.mjs",
  );
  assert.equal(L.slug, "distributed-workflow-scheduler");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 20);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");

  const expectedNodeIds = ["clients", "api", "db", "sched", "queue", "worker1", "worker2", "dlq", "alerts"];
  assert.deepEqual(
    L.nodes.map((node) => node.id),
    expectedNodeIds,
    "exact 9 isometric system diagram nodes",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder node ${node.id} must have size 0.84`);
    }
  }
  const nodeIds = new Set(expectedNodeIds);
  assert.ok(L.links.length >= 8, "isometric links present");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link.b ${link.b}`);
  }
});

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "sch-intro",
      labels: ["1 · The Pain", "2 · Schedule a Job", "3 · Step Runs on Time", "4 · Auto-Retry & Done"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "sch-pillars",
      labels: ["1 · Timed Trigger (Durable Queue)", "2 · Step Workflow (DAG & Retry)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "sch-sizing",
      labels: [
        "1 · Scope",
        "2 · 50K Peak QPS",
        "3 · Time Buckets",
        "4 · 18 TB History",
        "5 · 32 GB Hot RAM",
        "6 · SLA & Jitter",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: ["1 · Map", "2 · API", "3 · Job DB", "4 · Scheduler", "5 · Queue", "6 · Workers", "7 · DLQ"],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "sch-architecture",
      labels: [
        "1 · Job Submission",
        "2 · Time-Bucket Lease",
        "3 · Queue Dispatch",
        "4 · Worker Heartbeat",
        "5 · DAG Unlock",
        "6 · Retry & DLQ",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "sch-tradeoffs",
      labels: [
        "1/4 · Polling vs Time Wheel",
        "2/4 · At-Least-Once vs Exactly-Once",
        "3/4 · Leader vs Partitioned Leases",
        "4/4 · Cron vs Event DAG",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "sch-choose",
      labels: ["Monthly Billing Run", "Nightly Data Pipeline", "Order Checkout Timeout", "10M Email Backfill"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "sch-interview",
      labels: [
        "Full flow",
        "Q1 · Scheduler Crashes",
        "Q2 · Duplicate Runs",
        "Q3 · Stuck Worker",
        "Q4 · Giant Backfill",
      ],
    },
  ];

  const nodeIds = new Set(L.nodes.map((x) => x.id));
  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    if (exp.focusLabels) {
      assert.equal(s.promoteFocus, true, `step ${i + 1} promoteFocus`);
      assert.equal(s.autoPlay, true, `step ${i + 1} autoPlay`);
      assert.equal(s.zoom, 0.78, `step ${i + 1} zoom`);
      assert.ok(s.show.length === 9, `step ${i + 1} shows all 9 isometric nodes`);
      s.show.forEach((id) => assert.ok(nodeIds.has(id), `unknown node ${id}`));
      assert.deepEqual(
        s.focus?.map((f) => f.label),
        exp.focusLabels,
        `step ${i + 1} focus labels`,
      );
      for (const f of s.focus ?? []) {
        assert.equal(f.html, true, `focus ${f.label} html: true`);
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} valid explains`);
        assert.ok(f.text.includes("<small>Think of it like…</small>"), `focus ${f.label} analogy`);
        f.view.show?.forEach((id) => assert.ok(nodeIds.has(id), `unknown focus node ${id}`));
      }
    } else {
      assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
      assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
      assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
      assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
      assert.deepEqual(
        s.scene?.moments?.map((m) => m.label),
        exp.labels,
        `step ${i + 1} moment labels`,
      );
    }
  });
});

ok("Steps 3–6 include flowOverview with chain strips and >=4 items", () => {
  for (const idx of [2, 3, 4, 5]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
    assert.ok((L.steps[idx].flowOverview?.chain?.length ?? 0) >= 4, `step ${idx + 1} flowOverview chain`);
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 31 scene moments open with a 'Think of it like…' fresher-first analogy", () => {
  let count = 0;
  for (const s of L.steps) {
    for (const m of s.scene?.moments ?? []) {
      count++;
      assert.equal(m.html, true, `${s.short} / ${m.label} html: true`);
      assert.ok(
        m.text.includes("<small>Think of it like…</small>"),
        `missing Think of it like… analogy in ${s.short} / ${m.label}`,
      );
      const tipIdx = m.text.indexOf("<small>Think of it like…</small>");
      const whatIdx = m.text.indexOf('data-kind="what"');
      assert.ok(whatIdx === -1 || tipIdx < whatIdx, `analogy must appear before 'what' card in ${s.short} / ${m.label}`);
    }
  }
  assert.equal(count, 31, "total scene moment count across 7 bespoke steps");
});

ok("back-of-the-envelope sizing math checks out", () => {
  // 500M jobs/day ÷ 86,400 s ≈ 5,787 avg QPS; 8-9x :00 spike ≈ 50K peak QPS
  const avgQps = 500e6 / 86400;
  assert.ok(avgQps > 5700 && avgQps < 5900, "avg QPS ~5,787");
  // 50,000 peak QPS ÷ 64 shards ≈ 781 jobs/shard/sec
  const perShard = 50000 / 64;
  assert.ok(perShard > 780 && perShard < 782, "~781 jobs/shard/sec");
  // 500M/day × 365 × 100 B = 18.25 TB raw yearly history
  const yearlyTb = (500e6 * 365 * 100) / 1e12;
  assert.equal(yearlyTb, 18.25, "18.25 TB raw yearly history");
  // 500M/day × 7 × 100 B = 350 GB hot 7-day DB
  assert.equal((500e6 * 7 * 100) / 1e9, 350, "350 GB hot 7-day DB");
  // 64M active leases & idempotency keys × 500 B = 32 GB hot RAM
  assert.equal((64e6 * 500) / 1e9, 32, "32 GB hot RAM");
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks in HTML, valid rpPill tones only, empty metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    if (!s.focus) assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene?.moments ?? []) {
      assert.ok(!m.text.includes("`"), `literal backtick found in ${s.short} / ${m.label}`);
    }
    for (const f of s.focus ?? []) {
      assert.ok(!f.text.includes("`"), `literal backtick found in focus ${f.label}`);
    }
  }
});

ok("all required acronyms and full forms are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "DAG (Directed Acyclic Graph)",
    "DLQ (Dead-Letter Queue)",
    "TTL (Time To Live)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "SQL (Structured Query Language)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "JSON (JavaScript Object Notation)",
    "QPS (Queries Per Second)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "ms (milliseconds)",
    "p99 (99th percentile)",
    "SPOF (Single Point of Failure)",
    "HA (High Availability)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
