// Checks for the core-concepts-first CAP & PACELC Theorems lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/cap-pacelc-theorems.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { capPacelcLesson as L } from "./cap-pacelc-theorems.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "cap-pacelc-theorems.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 14 min, and noLegend: true", () => {
  assert.ok(rawSource.includes('\n  slug: "cap-pacelc-theorems",\n'), 'exact 2-space indent slug line required by ready.check.mjs');
  assert.equal(L.slug, "cap-pacelc-theorems");
  assert.equal(L.title, "CAP & PACELC Theorems");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 14);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    {
      short: "CAP vs PACELC",
      tag: "PROBLEM",
      kind: "cap-pillars",
      labels: ["1 · CAP Theorem", "2 · PACELC Theorem"],
    },
    {
      short: "CAP Theorem",
      tag: "TECHNIQUE",
      kind: "cap-theorem",
      labels: [
        "1 · What Is CAP Theorem? (C, A & P Explained)",
        "2 · Why & Where We Use CAP (And How to Choose a DB)",
        "3 · Scenario 1: Healthy Network (No Split)",
        "4 · Scenario 2: Network Partition Hits (P)",
        "5 · Scenario 3: Choose CP (Consistency Over Availability)",
        "6 · Scenario 4: Choose AP (Availability Over Consistency)",
        "7 · CAP DBs (1/3) — CP Databases (Strong on Splits)",
        "7 · CAP DBs (2/3) — AP Databases (Always Available)",
        "7 · CAP DBs (3/3) — 1-Node & Tunable Databases",
      ],
    },
    {
      short: "PACELC",
      tag: "TECHNIQUE",
      kind: "cap-pacelc",
      labels: [
        "1 · What Is PACELC & Why CAP Needs It",
        "2 · Normal-Day Trade-off: Latency (5 ms) vs Consistency (120 ms)",
        "3 · PC / EC (Strong Consistency Always)",
        "4 · PA / EL (Fast Latency Always)",
        "5 · Hybrids: PC / EL & PA / EC (Tunable Databases)",
        "6 · PACELC DBs (1/4) — PC / EC (Strong Always)",
        "6 · PACELC DBs (2/4) — PA / EL (Fast Always)",
        "6 · PACELC DBs (3/4) — PC / EL (Split-Safe, Fast Normal)",
        "6 · PACELC DBs (4/4) — PA / EC (Tunable Hybrids)",
      ],
    },
    {
      short: "Real World",
      tag: "TECHNIQUE",
      kind: "cap-nuance",
      labels: ['1 · Why "CA" Doesn\'t Exist', "2 · CAP C ≠ ACID C", "3 · Per-Operation Tuning", "4 · Real DB Matrix"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "cap-choose",
      labels: ["1 · Bank Ledger", "2 · Shopping Cart", "3 · Product Catalog", "4 · Seat Booking"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "cap-interview",
      labels: ["Full flow", "Q1 · Why Not CA?", "Q2 · CAP C vs ACID C", "Q3 · Why PACELC?", "Q4 · Mix CP & AP"],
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

ok("Steps 2–4 include flowOverview with exact chain strips and >=4 items", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, [
    "Understand C, A, P",
    "Copy across DBs",
    "Network split (P)",
    "Pick CP or AP",
    "Heal & reconcile",
  ]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, [
    "Decode P-A-C-E-L-C",
    "If Partition (P)",
    "Pick A or C",
    "Else Normal (E)",
    "Pick Latency or Consistency",
  ]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, [
    "Real network splits",
    "Separate CAP vs ACID",
    "Tune per endpoint",
    "Pick right DB mode",
  ]);
  for (const idx of [1, 2, 3]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 33 moments open with a 'Think of it like…' fresher-first analogy", () => {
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
  assert.equal(count, 33, "total moment count across 6 steps");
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
    "CAP (Consistency, Availability, Partition Tolerance)",
    "PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency)",
    "CP (Consistency + Partition Tolerance)",
    "AP (Availability + Partition Tolerance)",
    "CA (Consistency + Availability)",
    "PC/EC (Partition → Consistency / Else → Consistency)",
    "PA/EL (Partition → Availability / Else → Latency)",
    "PC/EL (Partition → Consistency / Else → Latency)",
    "PA/EC (Partition → Availability / Else → Consistency)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "BASE (Basically Available, Soft state, Eventually consistent)",
    "DB (database)",
    "HTTP 503 (Service Unavailable)",
    "IoT (Internet of Things)",
    "API (Application Programming Interface)",
    "SLA (Service Level Agreement)",
    "LWW (Last Write Wins)",
    "CRDT (Conflict-free Replicated Data Type)",
    "N=3",
    "W=2",
    "R=2",
    "quorum",
    "linearizability",
    "eventual consistency",
    "replication",
    "latency",
    "5 ms",
    "120 ms",
    "200",
    "99.9%",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or illustrative number: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
