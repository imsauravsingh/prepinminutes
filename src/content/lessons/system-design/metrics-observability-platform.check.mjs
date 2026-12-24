// Checks for the Metrics & Monitoring (Prometheus / Datadog) Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/metrics-observability-platform.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { metricsObservabilityPlatformLesson as L } from "./metrics-observability-platform.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "metrics-observability-platform.ts"), "utf8");

/* ---------- Metadata & Isometric Nodes ---------- */

ok("lesson metadata has exact slug line first, Practice level, 18 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "metrics-observability-platform",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "metrics-observability-platform",
    "first 2-space slug match must be metrics-observability-platform for ready.check.mjs",
  );
  assert.equal(L.slug, "metrics-observability-platform");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("9 isometric nodes with required IDs, cylinder size 0.84, and valid links", () => {
  const expectedIds = ["servers", "collector", "queue", "tsdb", "rollup", "query", "cache", "dash", "alert"];
  assert.equal(L.nodes.length, 9, "9 isometric system diagram nodes");
  const nodeMap = new Map(L.nodes.map((node) => [node.id, node]));
  for (const id of expectedIds) {
    assert.ok(nodeMap.has(id), `missing node ${id}`);
  }
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder node ${node.id} must have size 0.84`);
    }
  }
  assert.ok(L.links.length >= 8, "links present");
  for (const link of L.links) {
    assert.ok(nodeMap.has(link.a), `unknown link.a ${link.a}`);
    assert.ok(nodeMap.has(link.b), `unknown link.b ${link.b}`);
  }
});

/* ---------- Sizing Math Sanity Checks ---------- */

ok("sizing math matches 10M pts/sec, Gorilla ~1.73 TB/day, and ~22 TB/yr rolled-up storage", () => {
  const hosts = 100_000;
  const metricsPerHost = 1_000;
  const intervalSec = 10;
  const ptsPerSec = (hosts * metricsPerHost) / intervalSec;
  assert.equal(ptsPerSec, 10_000_000);

  const ptsPerDay = ptsPerSec * 86_400;
  assert.equal(ptsPerDay, 864_000_000_000);

  const rawTbPerDay = (ptsPerDay * 16) / 1e12;
  assert.ok(Math.abs(rawTbPerDay - 13.824) < 0.05);

  const gorillaTbPerDay = (ptsPerDay * 2) / 1e12;
  assert.ok(Math.abs(gorillaTbPerDay - 1.728) < 0.02);

  const hot7d = gorillaTbPerDay * 7; // ~12.1 TB
  const warm30d = (gorillaTbPerDay / 6) * 30; // ~8.64 TB
  const cold365d = (gorillaTbPerDay / 360) * 365; // ~1.75 TB
  const totalRolledUp = hot7d + warm30d + cold365d;
  assert.ok(totalRolledUp > 21 && totalRolledUp < 24, `expected ~22.4 TB, got ${totalRolledUp}`);
});

/* ---------- 8-Step Gold-Standard Structure ---------- */

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "met-intro",
      labels: ["1 · The Pain", "2 · Spike Happens", "3 · Live Graph Jumps", "4 · Alert Fires"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "met-pillars",
      labels: ["1 · Collect & Store (TSDB)", "2 · Query & Alert (Dashboards)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "met-sizing",
      labels: ["1 · Scope", "2 · 10M Writes/s", "3 · Write-Heavy", "4 · Storage Math", "5 · Rollups", "6 · Query & Alert"],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: ["1 · Map", "2 · Collector", "3 · Queue", "4 · TSDB", "5 · Rollup", "6 · Query", "7 · Alerts"],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "met-architecture",
      labels: ["1 · Pull & Push", "2 · Kafka Buffer", "3 · Sharded TSDB", "4 · Rollup Workers", "5 · Query & Cache", "6 · Alert Pipeline"],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "met-tradeoffs",
      labels: ["1/4 · Pull vs Push", "2/4 · Cardinality", "3/4 · Compression & TTL", "4/4 · Meta-Monitoring"],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "met-choose",
      labels: ["Microservices Fleet", "Short-Lived Jobs", "Global SaaS Dashboards", "Strict SLO Alerting"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "met-interview",
      labels: ["Full flow", "Q1 · Pull vs Push", "Q2 · High Cardinality", "Q3 · Storage Cost", "Q4 · Missed Alerts"],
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
      assert.ok(s.show.length > 0, `step ${i + 1} shows isometric nodes`);
      s.show.forEach((id) => assert.ok(nodeIds.has(id), `unknown node ${id}`));
      assert.deepEqual(
        s.focus?.map((f) => f.label),
        exp.focusLabels,
        `step ${i + 1} focus labels`,
      );
      for (const f of s.focus ?? []) {
        assert.equal(f.html, true, `focus ${f.label} html: true`);
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} valid explains node`);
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
    "TSDB (Time-Series Database)",
    "CPU (Central Processing Unit)",
    "RAM (Random Access Memory)",
    "SLO (Service Level Objective)",
    "SLA (Service Level Agreement)",
    "QPS (Queries Per Second)",
    "DB (Database)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "JSON (JavaScript Object Notation)",
    "TTL (Time To Live)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "PB (petabytes)",
    "ms (milliseconds)",
    "p99 (99th percentile)",
    "SPOF (Single Point of Failure)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
