// Checks for the core-concepts-first Distributed SQL (NewSQL) lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/distributed-newsql-databases.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { distributedSqlLesson as L } from "./distributed-newsql-databases.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "distributed-newsql-databases.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 18 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "distributed-newsql-databases",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "distributed-newsql-databases");
  assert.equal(L.title, "Distributed SQL");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and 30 moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    {
      short: "3 Pillars",
      tag: "PROBLEM",
      kind: "newsql-pillars",
      labels: ["1 · Sharded SQL", "2 · Consensus Replication", "3 · Global Transactions"],
    },
    {
      short: "How It Works",
      tag: "TECHNIQUE",
      kind: "newsql-architecture",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · SQL Layer",
        "4 · Range Split",
        "5 · Raft Write",
        "6 · Cross-Node TX (1/3) — 2PC Prepare",
        "6 · Cross-Node TX (2/3) — Atomic Commit",
        "6 · Cross-Node TX (3/3) — Read Timestamp",
      ],
    },
    {
      short: "Time & Reads",
      tag: "TECHNIQUE",
      kind: "newsql-clocks",
      labels: [
        "1 · Clock Drift",
        "2 · TrueTime",
        "3 · Hybrid Clock",
        "4 · Follower Reads",
        "5 · Geo-Partition",
        "6 · Isolation",
      ],
    },
    {
      short: "Real DBs",
      tag: "TECHNIQUE",
      kind: "newsql-dbs",
      labels: ["1/4 · Google Spanner", "2/4 · CockroachDB", "3/4 · TiDB", "4/4 · YugabyteDB"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "newsql-choose",
      labels: ["Global Payments", "Multi-Region SaaS", "Simple Startup App", "High-Churn IoT Logs"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "newsql-interview",
      labels: ["Full flow", "Q1 · vs Sharded PG", "Q2 · Why Raft?", "Q3 · TrueTime vs HLC", "Q4 · Latency Cost"],
    },
  ];

  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
    assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
    assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
    assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
    assert.deepEqual(
      s.scene?.moments?.map((m) => m.label),
      exp.labels,
      `step ${i + 1} moment labels`,
    );
  });
});

ok("Steps 2–4 include flowOverview with chain strips and >=4 items", () => {
  for (const idx of [1, 2, 3]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
    assert.ok((L.steps[idx].flowOverview?.chain?.length ?? 0) >= 4, `step ${idx + 1} flowOverview chain`);
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 30 moments open with a 'Think of it like…' fresher-first analogy before 'what'", () => {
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
  assert.equal(count, 30, "total moment count across 6 steps");
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks in HTML, valid rpPill tones only, empty show/metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene?.moments ?? []) {
      assert.ok(!m.text.includes("`"), `literal backtick found in ${s.short} / ${m.label}`);
    }
  }
});

ok("all required full forms and realistic illustrative numbers are present", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "SQL (Structured Query Language)",
    "HLC (Hybrid Logical Clock)",
    "2PC (Two-Phase Commit)",
    "GPS (Global Positioning System)",
    "NTP (Network Time Protocol)",
    "MVCC (Multi-Version Concurrency Control)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "OLTP (Online Transaction Processing)",
    "OLAP (Online Analytical Processing)",
    "RPO (Recovery Point Objective)",
    "RTO (Recovery Time Objective)",
    "RTT (Round-Trip Time)",
    "ms (milliseconds)",
    "TB (terabytes)",
    "GB (gigabytes)",
    "MB (megabytes)",
    "KV (Key-Value)",
    "SaaS (Software as a Service)",
    "IoT (Internet of Things)",
    "GDPR (General Data Protection Regulation)",
    "SSI (Serializable Snapshot Isolation)",
    "HTAP (Hybrid Transactional/Analytical Processing)",
    "PG (PostgreSQL)",
    "64 MB",
    "TrueTime",
    "Multi-Raft",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or term: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
