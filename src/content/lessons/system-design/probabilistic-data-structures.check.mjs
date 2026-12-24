// Checks for the core-concepts-first Bloom Filters & HyperLogLog lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/probabilistic-data-structures.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { probabilisticLesson as L } from "./probabilistic-data-structures.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "probabilistic-data-structures.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 16 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "probabilistic-data-structures",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "probabilistic-data-structures");
  assert.equal(L.title, "Bloom Filters & HyperLogLog");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 16);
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
      short: "Two Structures",
      tag: "PROBLEM",
      kind: "prob-pillars",
      labels: ["1 · Bloom Filter", "2 · HyperLogLog"],
    },
    {
      short: "Bloom Filter",
      tag: "TECHNIQUE",
      kind: "prob-bloom",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Hash & Set Bits",
        "4 · Definite NO",
        "5 · Maybe YES",
        "6 · False Positives",
        "7 · Delete Limit",
      ],
    },
    {
      short: "HyperLogLog",
      tag: "TECHNIQUE",
      kind: "prob-hll",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Coin-Flip Idea",
        "4 · Leading Zeros",
        "5 · Buckets (m=16k)",
        "6 · Memory Saving",
        "7 · Merging Unions",
      ],
    },
    {
      short: "Real Systems",
      tag: "TECHNIQUE",
      kind: "prob-systems",
      labels: [
        "1/4 · Bloom Filters",
        "2/4 · HyperLogLog",
        "3/4 · Count-Min Sketch",
        "4/4 · T-Digest / Top-K",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "prob-choose",
      labels: ["Check Username", "Unique Daily Users", "Trending Hashtags", "p99 Latency Alert"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "prob-interview",
      labels: [
        "Full flow",
        "Q1 · Delete in Bloom",
        "Q2 · Exact vs Approx",
        "Q3 · HLL Memory Math",
        "Q4 · Merge Shards",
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

ok("Steps 2–4 include flowOverview with exact chain strips and >=4 items", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, [
    "Hash key k times",
    "Flip k bits to 1",
    "Check k bits on read",
    "Any 0 → Definite NO",
    "All 1s → Verify DB",
  ]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, [
    "64-bit hash ID",
    "First 14 bits → bucket",
    "Count leading zeros",
    "Keep MAX per bucket",
    "Harmonic mean / PFMERGE",
  ]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, [
    "Is X in set?",
    "How many unique X?",
    "How often did X occur?",
    "What is p99 / Top-K?",
  ]);
  for (const idx of [1, 2, 3]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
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

ok("full forms and realistic illustrative numbers are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "HLL (HyperLogLog)",
    "DAU (Daily Active Users)",
    "KB (kilobytes)",
    "MB (megabytes)",
    "GB (gigabytes)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "CDN (Content Delivery Network)",
    "SSTable (Sorted String Table)",
    "LSM-Tree (Log-Structured Merge-Tree)",
    "CMS (Count-Min Sketch)",
    "ms (milliseconds)",
    "p99 (99th percentile)",
    "12 KB",
    "16,384",
    "0.81%",
    "9.6 bits",
    "Definite NO",
    "Maybe YES",
    "Counting Bloom Filter",
    "Cuckoo Filter",
    "T-Digest",
    "PFMERGE",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or illustrative number: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
