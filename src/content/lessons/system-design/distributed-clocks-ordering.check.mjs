// Checks for the core-concepts-first Time & Ordering lesson (6-step / 30-moment gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/distributed-clocks-ordering.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { clocksOrderingLesson as L } from "./distributed-clocks-ordering.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "distributed-clocks-ordering.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 17 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "distributed-clocks-ordering",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "distributed-clocks-ordering");
  assert.equal(L.title, "Time & Ordering");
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
      short: "Clock Types",
      tag: "PROBLEM",
      kind: "clocks-pillars",
      labels: ["1 · Wall Clock Drift", "2 · Lamport Clock", "3 · Vector Clocks"],
    },
    {
      short: "Lamport Clock",
      tag: "TECHNIQUE",
      kind: "clocks-lamport",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Local Tick",
        "4 · Send Rule",
        "5 · Receive max+1",
        "6 · Happens-Before",
        "7 · Concurrent Gap",
      ],
    },
    {
      short: "Vector & HLC",
      tag: "TECHNIQUE",
      kind: "clocks-vector",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Array [A,B,C]",
        "4 · Causal Arrow",
        "5 · Conflict Detect",
        "6 · Merge Max",
        "7 · HLC Hybrid",
      ],
    },
    {
      short: "Real Systems",
      tag: "TECHNIQUE",
      kind: "clocks-systems",
      labels: ["1/4 · NTP Wall Clocks", "2/4 · Lamport / Raft Term", "3/4 · Vector Clocks", "4/4 · TrueTime & HLC"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "clocks-choose",
      labels: ["Shopping Cart Merge", "Log Event Ordering", "Global Bank Ledger", "Simple Cron Job"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "clocks-interview",
      labels: ["Full flow", "Q1 · Why Not NTP?", "Q2 · Lamport Limit", "Q3 · Vector Size", "Q4 · TrueTime vs HLC"],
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

ok("every required acronym is spelled out with its full form", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "NTP (Network Time Protocol)",
    "HLC (Hybrid Logical Clock)",
    "GPS (Global Positioning System)",
    "LWW (Last-Write-Wins)",
    "CRDT (Conflict-free Replicated Data Type)",
    "UTC (Coordinated Universal Time)",
    "TTL (Time To Live)",
    "DB (Database)",
    "ms (milliseconds)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
