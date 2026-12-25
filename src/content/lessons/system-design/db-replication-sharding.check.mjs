// Checks for the core-concepts-first Replication & Sharding lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/db-replication-sharding.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { replShardLesson as L } from "./db-replication-sharding.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "db-replication-sharding.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 18 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "db-replication-sharding",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "db-replication-sharding");
  assert.equal(L.title, "Replication & Sharding");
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
      short: "Replication vs Sharding",
      tag: "PROBLEM",
      kind: "replshard-pillars",
      labels: ["1 · Replication", "2 · Sharding"],
    },
    {
      short: "Replication",
      tag: "TECHNIQUE",
      kind: "replshard-replication",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Sync Write",
        "4 · Async Write",
        "5 · Read Lag",
        "6 · Topologies (1/3) — Single-Leader",
        "6 · Topologies (2/3) — Multi-Leader",
        "6 · Topologies (3/3) — Leaderless",
      ],
    },
    {
      short: "Sharding",
      tag: "TECHNIQUE",
      kind: "replshard-sharding",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Range Shard",
        "4 · Hash Shard",
        "5 · Hot Shard",
        "6 · Strategies (1/3) — Range-Based",
        "6 · Strategies (2/3) — Hash-Based",
        "6 · Strategies (3/3) — Geo / Directory",
      ],
    },
    {
      short: "Real World",
      tag: "TECHNIQUE",
      kind: "replshard-together",
      labels: ["1 · Combining Both", "2 · Cross-Shard Joins", "3 · Rebalancing"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "replshard-choose",
      labels: ["Read-Heavy Blog", "10 TB Orders Table", "Global Social App", "Multi-Tenant SaaS"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "replshard-interview",
      labels: ["Full flow", "Q1 · Lag Fix", "Q2 · Hot Shard", "Q3 · Shard Key", "Q4 · Cross-Shard TX"],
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

ok("Steps 2–4 include flowOverview with end-to-end chain strips and >=4 items", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, [
    "User writes",
    "Leader WAL",
    "Sync or Async copy",
    "Followers apply",
    "Reads scale & failover",
  ]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, [
    "App request",
    "Read shard key",
    "Router picks shard",
    "Hit 1 of N shards",
    "Watch hot keys",
  ]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, [
    "App request",
    "Route to shard",
    "Replicate inside shard",
    "Avoid cross-shard joins",
    "Rebalance with vnodes",
  ]);
  for (const idx of [1, 2, 3]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 30 moments open with a 'Think of it like…' fresher-first analogy", () => {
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

ok("full forms and realistic illustrative numbers are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "WAL (Write-Ahead Log)",
    "RPO (Recovery Point Objective)",
    "RTO (Recovery Time Objective)",
    "LWW (Last-Write-Wins)",
    "CDC (Change Data Capture)",
    "2PC (Two-Phase Commit)",
    "TPS (Transactions Per Second)",
    "SLA (Service Level Agreement)",
    "TB (terabytes)",
    "GB (gigabytes)",
    "ms (milliseconds)",
    "DB (database)",
    "SQL (Structured Query Language)",
    "LSN (Log Sequence Number)",
    "CRDT (Conflict-free Replicated Data Type)",
    "GDPR (General Data Protection Regulation)",
    "SaaS (Software as a Service)",
    "CPU (Central Processing Unit)",
    "10 TB (terabytes)",
    "50 GB (gigabytes)",
    "W + R &gt; N",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or illustrative number: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
