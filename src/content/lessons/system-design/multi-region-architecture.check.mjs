// Checks for the core-concepts-first Multi-Region Design lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/multi-region-architecture.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { multiRegionLesson as L } from "./multi-region-architecture.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "multi-region-architecture.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 18 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "multi-region-architecture",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "multi-region-architecture");
  assert.equal(L.title, "Multi-Region Design");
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
      short: "Topologies",
      tag: "PROBLEM",
      kind: "mr-pillars",
      labels: ["1 · Active-Passive", "2 · Active-Active", "3 · Cell / Geo-Pin"],
    },
    {
      short: "Traffic & Flow",
      tag: "TECHNIQUE",
      kind: "mr-active",
      labels: [
        "1 · What",
        "2 · Why",
        "3 · Geo DNS",
        "4 · Anycast Edge",
        "5 · Write Home",
        "6 · Cross-Region",
        "7 · Failover",
      ],
    },
    {
      short: "Data & Conflicts",
      tag: "TECHNIQUE",
      kind: "mr-data",
      labels: [
        "1 · Replication",
        "2 · Async Conflicts",
        "3 · CRDT / LWW",
        "4 · Geo-Pinning",
        "5 · GDPR Rules",
        "6 · Spanner/HLC",
      ],
    },
    {
      short: "Real Patterns",
      tag: "TECHNIQUE",
      kind: "mr-patterns",
      labels: [
        "1/4 · Active-Passive",
        "2/4 · Follow-the-Sun",
        "3/4 · Active-Active",
        "4/4 · Cell Architecture",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "mr-choose",
      labels: ["Global Social Feed", "EU Banking SaaS", "Regional E-Commerce", "Global Chat App"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "mr-interview",
      labels: [
        "Full flow",
        "Q1 · Active-Active",
        "Q2 · Write Conflict",
        "Q3 · Data Residency",
        "Q4 · Speed of Light",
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

ok("all required acronyms are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "DNS (Domain Name System)",
    "CDN (Content Delivery Network)",
    "BGP (Border Gateway Protocol)",
    "CRDT (Conflict-free Replicated Data Type)",
    "LWW (Last-Write-Wins)",
    "GDPR (General Data Protection Regulation)",
    "HLC (Hybrid Logical Clock)",
    "RTT (Round-Trip Time)",
    "RTO (Recovery Time Objective)",
    "RPO (Recovery Point Objective)",
    "APAC (Asia-Pacific)",
    "ms (milliseconds)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
