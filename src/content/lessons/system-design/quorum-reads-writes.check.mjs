// Checks for the core-concepts-first Quorum Reads & Writes lesson (6-step / 28-moment gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/quorum-reads-writes.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { quorumReadsWritesLesson as L } from "./quorum-reads-writes.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "quorum-reads-writes.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 16 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "quorum-reads-writes",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "quorum-reads-writes");
  assert.equal(L.title, "Quorum Reads & Writes");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 16);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and 28 moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    {
      short: "Core Idea",
      tag: "PROBLEM",
      kind: "quorum-pillars",
      labels: ["1 · Quorum Rule", "2 · Sloppy & Repair"],
    },
    {
      short: "Voting Math",
      tag: "TECHNIQUE",
      kind: "quorum-voting",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Write (W=2)",
        "4 · Read (R=2)",
        "5 · Strong (W+R>N)",
        "6 · Stale (W+R<=N)",
        "7 · Edge Cases",
      ],
    },
    {
      short: "Repairs",
      tag: "TECHNIQUE",
      kind: "quorum-repair",
      labels: [
        "1 · Why Repair",
        "2 · Read Repair",
        "3 · Anti-Entropy",
        "4 · Sloppy Quorum",
        "5 · Hinted Handoff",
        "6 · Failures",
      ],
    },
    {
      short: "Real Configs",
      tag: "TECHNIQUE",
      kind: "quorum-configs",
      labels: [
        "1/4 · Balanced (N=3,W=2,R=2)",
        "2/4 · Fast Reads (W=3,R=1)",
        "3/4 · Fast Writes (W=1,R=3)",
        "4/4 · Real DBs",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "quorum-choose",
      labels: ["Bank Balance", "Product Catalog", "Sensor Ingest", "Node Outage"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "quorum-interview",
      labels: ["Full flow", "Q1 · W+R>N?", "Q2 · Sloppy Risk", "Q3 · Repair Types", "Q4 · Tail Latency"],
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
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow", `step ${idx + 1} buttonLabel`);
    assert.ok((L.steps[idx].flowOverview?.chain?.length ?? 0) >= 4, `step ${idx + 1} flowOverview chain`);
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 28 moments open with a 'Think of it like…' fresher-first analogy before 'what' card", () => {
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
  assert.equal(count, 28, "total moment count across 6 steps");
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

ok("every required acronym full form and core quorum concept is spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "N (total replicas)",
    "W (write quorum)",
    "R (read quorum)",
    "LWW (Last-Write-Wins)",
    "CRDT (Conflict-free Replicated Data Type)",
    "DB (Database)",
    "RTT (Round-Trip Time)",
    "SLA (Service Level Agreement)",
    "ms (milliseconds)",
    "HTTP (Hypertext Transfer Protocol)",
    "API (Application Programming Interface)",
    "IoT (Internet of Things)",
    "N=3",
    "W=2",
    "R=2",
    "W=3",
    "R=1",
    "W=1",
    "R=3",
    "Merkle tree",
    "read repair",
    "anti-entropy",
    "sloppy quorum",
    "hinted handoff",
    "LOCAL_QUORUM",
    "p99",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or concept: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
