// Checks for the Fraud Detection Hard Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/fraud-risk-detection.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { fraudRiskDetectionLesson as L } from "./fraud-risk-detection.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "fraud-risk-detection.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 20 min, noLegend: true, and 9 isometric nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "fraud-risk-detection",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "fraud-risk-detection",
    "first 2-space slug match must be fraud-risk-detection for ready.check.mjs",
  );
  assert.equal(L.slug, "fraud-risk-detection");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 20);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");

  const expectedNodeIds = ["tx", "lb", "risk", "rules", "velocity", "features", "ml", "queue", "review"];
  assert.deepEqual(
    L.nodes.map((node) => node.id),
    expectedNodeIds,
    "exact 9 isometric system diagram nodes",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder node ${node.id} must have size 0.84`);
    }
  }
  const nodeIds = new Set(expectedNodeIds);
  assert.ok(L.links.length >= 8, "isometric links present");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link.b ${link.b}`);
  }
});

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "frd-intro",
      labels: ["1 · The Pain", "2 · Card Swipe", "3 · Instant Check", "4 · Safe or Blocked"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "frd-pillars",
      labels: ["1 · Live Rules & Signals (Fast)", "2 · ML Risk Score & Review (Smart)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "frd-sizing",
      labels: [
        "1 · Scope",
        "2 · 15K Peak QPS",
        "3 · 50 ms Budget",
        "4 · 12 GB Velocity",
        "5 · 4 TB History",
        "6 · 3 Decisions",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · Risk API",
        "3 · Rules",
        "4 · Velocity",
        "5 · Features",
        "6 · ML Scorer",
        "7 · Review",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "frd-architecture",
      labels: [
        "1 · Fast Rules",
        "2 · Redis Velocity",
        "3 · Feature Store",
        "4 · ML Scorer",
        "5 · Shadow & Canary",
        "6 · Feedback Loop",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "frd-tradeoffs",
      labels: [
        "1/4 · Rules vs ML",
        "2/4 · False Blocks vs Missed Fraud",
        "3/4 · Sync vs Async Checks",
        "4/4 · Fail-Open vs Fail-Closed",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "frd-choose",
      labels: [
        "Card-Not-Present Checkout",
        "Instant Bank Transfer",
        "New Account Promo Abuse",
        "High-Value Wire Transfer",
      ],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "frd-interview",
      labels: ["Full flow", "Q1 · Under 50 ms", "Q2 · False Blocks", "Q3 · New Scam", "Q4 · Scorer Down"],
    },
  ];

  const nodeIds = new Set(L.nodes.map((x) => x.id));
  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    if (exp.focusLabels) {
      assert.equal(s.promoteFocus, true, `step ${i + 1} promoteFocus`);
      assert.equal(s.autoPlay, true, `step ${i + 1} autoPlay`);
      assert.equal(s.zoom, 0.78, `step ${i + 1} zoom`);
      assert.ok(s.show.length === 9, `step ${i + 1} shows all 9 isometric nodes`);
      s.show.forEach((id) => assert.ok(nodeIds.has(id), `unknown node ${id}`));
      assert.deepEqual(
        s.focus?.map((f) => f.label),
        exp.focusLabels,
        `step ${i + 1} focus labels`,
      );
      for (const f of s.focus ?? []) {
        assert.equal(f.html, true, `focus ${f.label} html: true`);
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} valid explains`);
        assert.ok(f.text.includes("<small>Think of it like…</small>"), `focus ${f.label} analogy`);
        f.view.show?.forEach((id) => assert.ok(nodeIds.has(id), `unknown focus node ${id}`));
      }
    } else {
      assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
      assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
      assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
      assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
      assert.deepEqual(
        s.scene?.moments?.map((m) => m.label),
        exp.labels,
        `step ${i + 1} moment labels`,
      );
    }
  });
});

ok("Steps 3–6 include flowOverview with chain strips and >=4 items", () => {
  for (const idx of [2, 3, 4, 5]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
    assert.ok((L.steps[idx].flowOverview?.chain?.length ?? 0) >= 4, `step ${idx + 1} flowOverview chain`);
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 31 scene moments open with a 'Think of it like…' fresher-first analogy", () => {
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
  assert.equal(count, 31, "total scene moment count across 7 bespoke steps");
});

ok("back-of-the-envelope sizing math checks out", () => {
  // 150M tx/day ÷ 86,400 s ≈ 1,736 avg QPS; 8-9x peak ≈ 15K QPS
  const avgQps = 150e6 / 86400;
  assert.ok(avgQps > 1700 && avgQps < 1800, "avg QPS ~1,750");
  // 20M active entities × 600 B = 12 GB Redis velocity RAM
  assert.equal((20e6 * 600) / 1e9, 12, "12 GB Redis velocity");
  // 150M/day × 365 × 75 B ≈ 4.1 TB raw yearly history
  const yearlyTb = (150e6 * 365 * 75) / 1e12;
  assert.ok(yearlyTb > 4.0 && yearlyTb < 4.2, "~4 TB raw yearly history");
  // Latency budget: 5 + 8 + 20 + 5 = 38 ms < 50 ms
  assert.ok(5 + 8 + 20 + 5 < 50, "sub-50 ms budget");
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks in HTML, valid rpPill tones only, empty metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    if (!s.focus) assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene?.moments ?? []) {
      assert.ok(!m.text.includes("`"), `literal backtick found in ${s.short} / ${m.label}`);
    }
    for (const f of s.focus ?? []) {
      assert.ok(!f.text.includes("`"), `literal backtick found in focus ${f.label}`);
    }
  }
});

ok("all required acronyms and full forms are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "ML (Machine Learning)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "JSON (JavaScript Object Notation)",
    "TTL (Time To Live)",
    "QPS (Queries Per Second)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "ms (milliseconds)",
    "p99 (99th percentile)",
    "SPOF (Single Point of Failure)",
    "SMS (Short Message Service)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
