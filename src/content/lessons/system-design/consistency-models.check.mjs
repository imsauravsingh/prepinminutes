// Checks for the core-concepts-first Consistency Models lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/consistency-models.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { consistencyModelsLesson as L } from "./consistency-models.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "consistency-models.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 17 min, and noLegend: true", () => {
  assert.ok(rawSource.includes('\n  slug: "consistency-models",\n'), "exact 2-space indent slug line required by ready.check.mjs");
  assert.equal(L.slug, "consistency-models");
  assert.equal(L.title, "Consistency Models");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 17);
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
      short: "Three Models",
      tag: "PROBLEM",
      kind: "consistency-pillars",
      labels: ["1 · Strong", "2 · Causal", "3 · Eventual"],
    },
    {
      short: "Model Spectrum",
      tag: "TECHNIQUE",
      kind: "consistency-spectrum",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Stale Read",
        "4 · Guarantees (1/5) — Linearizable",
        "4 · Guarantees (2/5) — Sequential",
        "4 · Guarantees (3/5) — Causal",
        "4 · Guarantees (4/5) — Read-Your-Writes",
        "4 · Guarantees (5/5) — Eventual",
      ],
    },
    {
      short: "Session Guarantees",
      tag: "TECHNIQUE",
      kind: "consistency-session",
      labels: [
        "1 · What & Why",
        "2 · Read-Your-Writes",
        "3 · Monotonic Reads",
        "4 · Monotonic Writes",
        "5 · Writes-Follow-Reads",
        "6 · Real Patterns",
      ],
    },
    {
      short: "Real Systems",
      tag: "TECHNIQUE",
      kind: "consistency-systems",
      labels: [
        "1/4 · Linearizable DBs",
        "2/4 · Sequential / Log",
        "3/4 · Causal Systems",
        "4/4 · Eventual Systems",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "consistency-choose",
      labels: ["Bank Balance", "User Profile Edit", "Comment Reply Thread", "View Counter"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "consistency-interview",
      labels: ["Full flow", "Q1 · Strong vs Seq", "Q2 · Own Writes", "Q3 · Why Eventual", "Q4 · Strong Cost"],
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
  assert.deepEqual(L.steps[1].flowOverview?.chain, [
    "Linearizable",
    "Sequential",
    "Causal",
    "Read-Your-Writes",
    "Eventual",
  ]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, [
    "Read-Your-Writes",
    "Monotonic Reads",
    "Monotonic Writes",
    "Writes-Follow-Reads",
    "Enforce via Token",
  ]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, [
    "Linearizable DBs",
    "Sequential Logs",
    "Causal Sessions",
    "Eventual Global Stores",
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

ok("full forms and realistic illustrative concepts are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "CRDT (Conflict-free Replicated Data Type)",
    "LWW (Last-Write-Wins)",
    "ISR (In-Sync Replicas)",
    "RTT (Round-Trip Time)",
    "TTL (Time To Live)",
    "DNS (Domain Name System)",
    "CAP (Consistency, Availability, Partition Tolerance)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "ms (milliseconds)",
    "DB (database)",
    "LSN (Log Sequence Number)",
    "CDN (Content Delivery Network)",
    "UI (User Interface)",
    "SQL (Structured Query Language)",
    "Linearizability",
    "Sequential Consistency",
    "Causal Consistency",
    "Read-Your-Writes",
    "Monotonic Reads",
    "Monotonic Writes",
    "Writes-Follow-Reads",
    "Eventual Consistency",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or concept: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
