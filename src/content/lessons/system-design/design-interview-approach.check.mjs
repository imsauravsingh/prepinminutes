// Checks for the core-concepts-first Interview Approach lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/design-interview-approach.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { interviewApproachLesson as L } from "./design-interview-approach.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "design-interview-approach.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Practice level, 15 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "design-interview-approach",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "design-interview-approach");
  assert.equal(L.title, "Interview Approach");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 15);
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
      short: "The 4-Step Map",
      tag: "PROBLEM",
      kind: "approach-pillars",
      labels: ["1 · Requirements First", "2 · Draw & Scale"],
    },
    {
      short: "45-Min Playbook",
      tag: "TECHNIQUE",
      kind: "approach-minutes",
      labels: [
        "1 · What",
        "2 · Min 0–5 Scope",
        "3 · Min 5–10 Scale",
        "4 · Min 10–15 API",
        "5 · Min 15–30 HLD",
        "6 · Min 30–40 Deep",
        "7 · Min 40–45 Wrap",
      ],
    },
    {
      short: "Estimation Cheat",
      tag: "TECHNIQUE",
      kind: "approach-sizing",
      labels: [
        "1 · Why Math",
        "2 · QPS Formula",
        "3 · Storage",
        "4 · 80/20 Cache",
        "5 · Latencies",
        "6 · Round Easy",
      ],
    },
    {
      short: "Level Signals",
      tag: "TECHNIQUE",
      kind: "approach-signals",
      labels: [
        "1/4 · Requirements",
        "2/4 · High-Level Design",
        "3/4 · Deep Dives",
        "4/4 · Trade-Offs",
      ],
    },
    {
      short: "Common Traps",
      tag: "SOLUTION",
      kind: "approach-choose",
      labels: [
        "Jumping to Boxes",
        "Skipping Trade-Offs",
        "Over-Engineering",
        "Silent Thinking",
      ],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "approach-interview",
      labels: [
        "Full flow",
        "Q1 · Ask First",
        "Q2 · MVP → Scale",
        "Q3 · Pick 2 Deep",
        "Q4 · Handle Stuck",
      ],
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
    "0–5 Scope",
    "5–10 Scale",
    "10–15 API",
    "15–30 HLD",
    "30–40 Deep",
    "40–45 Wrap",
  ]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, [
    "Start from DAU",
    "Compute QPS",
    "Size Storage",
    "Size 80/20 Cache",
    "Check Latency",
  ]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, [
    "1. Requirements",
    "2. High-Level Design",
    "3. Deep Dives",
    "4. Trade-Offs",
  ]);
  for (const idx of [1, 2, 3]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 28 moments open with a 'Think of it like…' fresher-first analogy", () => {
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

ok("all required acronyms and full forms are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "API (Application Programming Interface)",
    "HLD (High-Level Design)",
    "MVP (Minimum Viable Product)",
    "QPS (Queries Per Second)",
    "DAU (Daily Active Users)",
    "RAM (Random Access Memory)",
    "SSD (Solid State Drive)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
    "FR (Functional Requirement)",
    "NFR (Non-Functional Requirement)",
    "TB (Terabytes)",
    "GB (Gigabytes)",
    "MB (Megabytes)",
    "ms (milliseconds)",
    "SPOF (Single Point of Failure)",
    "P99 (99th Percentile)",
    "LRU (Least Recently Used)",
    "TTL (Time to Live)",
    "CDN (Content Delivery Network)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
