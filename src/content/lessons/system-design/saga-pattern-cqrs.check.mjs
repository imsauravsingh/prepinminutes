// Checks for the core-concepts-first Sagas & CQRS lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/saga-pattern-cqrs.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { sagaCqrsLesson as L } from "./saga-pattern-cqrs.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "saga-pattern-cqrs.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 18 min, and noLegend: true", () => {
  assert.ok(rawSource.includes('\n  slug: "saga-pattern-cqrs",\n'), "exact 2-space indent slug line required by ready.check.mjs");
  assert.equal(L.slug, "saga-pattern-cqrs");
  assert.equal(L.title, "Sagas & CQRS");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and 29 moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    {
      short: "Two Patterns",
      tag: "PROBLEM",
      kind: "saga-pillars",
      labels: ["1 · Saga Pattern", "2 · CQRS"],
    },
    {
      short: "Saga Pattern",
      tag: "TECHNIQUE",
      kind: "saga-flows",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Happy Path",
        "4 · Step 3 Fails",
        "5 · Compensating Undo",
        "6 · Choreography",
        "7 · Orchestration",
      ],
    },
    {
      short: "CQRS Read/Write",
      tag: "TECHNIQUE",
      kind: "saga-cqrs",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Command Side",
        "4 · Event Projection",
        "5 · Read Side",
        "6 · Read Lag Caveat",
        "7 · Event Sourcing Link",
      ],
    },
    {
      short: "Real Patterns",
      tag: "TECHNIQUE",
      kind: "saga-compare",
      labels: ["1/4 · 2PC vs Saga", "2/4 · Choreography vs Orch", "3/4 · Plain CQRS", "4/4 · CQRS + Event Sourcing"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "saga-choose",
      labels: ["Flight + Hotel Booking", "Order Checkout + Feed", "Single-DB Admin App", "Banking Audit Ledger"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "saga-interview",
      labels: ["Full flow", "Q1 · Why Not 2PC?", "Q2 · Semantic Undo", "Q3 · Choreo vs Orch", "Q4 · CQRS Lag Fix"],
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

ok("all 29 moments open with a 'Think of it like…' fresher-first analogy", () => {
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
  assert.equal(count, 29, "total moment count across 6 steps");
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

ok("every required acronym is spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "CQRS (Command Query Responsibility Segregation)",
    "2PC (Two-Phase Commit)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "CDC (Change Data Capture)",
    "SQL (Structured Query Language)",
    "DB (Database)",
    "API (Application Programming Interface)",
    "UI (User Interface)",
    "DLQ (Dead Letter Queue)",
    "ms (milliseconds)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
