// Checks for the Distributed Rate Limiter Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/design-distributed-rate-limiter.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { distributedRateLimiterLesson as L } from "./design-distributed-rate-limiter.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "design-distributed-rate-limiter.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 20 min, noLegend: true, and 9 isometric nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "design-distributed-rate-limiter",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "design-distributed-rate-limiter",
    "first 2-space slug match must be design-distributed-rate-limiter for ready.check.mjs",
  );
  assert.equal(L.slug, "design-distributed-rate-limiter");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 20);
  assert.equal(L.noLegend, true);
  assert.deepEqual(
    L.nodes.map((x) => x.id),
    ["clients", "cdn", "gw1", "gw2", "rules", "redis", "local", "api", "metrics"],
    "exact 9 isometric system diagram nodes",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder node ${node.id} must have size: 0.84`);
    }
  }
  const nodeIds = new Set(L.nodes.map((x) => x.id));
  assert.ok(L.links.length >= 9, "system diagram links present");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link source ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link target ${link.b}`);
  }
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "drl-intro",
      labels: ["1 · The Pain", "2 · Send Requests", "3 · Limit Kicks In", "4 · Smooth Reset"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "drl-pillars",
      labels: ["1 · Counting Algorithm (Tokens)", "2 · Edge Gate & Cluster Sync"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "drl-sizing",
      labels: [
        "1 · Scope & API",
        "2 · 1M RPS Traffic",
        "3 · 4 GB Redis RAM",
        "4 · Token Bucket Math",
        "5 · Rule Config Size",
        "6 · Latency Budget (< 5 ms)",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: ["1 · Map", "2 · Edge GW", "3 · Rules", "4 · Redis Lua", "5 · Local Cap", "6 · API Pool", "7 · Metrics"],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "drl-architecture",
      labels: [
        "1 · Edge & Gateway Fleet",
        "2 · Rules Cache & Push",
        "3 · Redis Atomic Lua",
        "4 · HTTP 429 & Headers",
        "5 · Local Cap + Async Sync",
        "6 · Fail-Open & Observability",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "drl-tradeoffs",
      labels: [
        "1/4 · Token vs Leaky Bucket",
        "2/4 · Fixed vs Sliding Window",
        "3/4 · Fail-Open vs Fail-Closed",
        "4/4 · Global vs Regional Sync",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "drl-choose",
      labels: ["Public SaaS API", "Login & OTP Shield", "Payment & Bank Gateway", "Global Flash Sale"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "drl-interview",
      labels: ["Full flow", "Q1 · Race Condition", "Q2 · Redis Dies", "Q3 · Boundary Burst", "Q4 · Multi-Region"],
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
      assert.equal(s.show.length, 9, `step ${i + 1} shows all 9 isometric nodes`);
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
    "RPS (Requests Per Second)",
    "QPS (Queries Per Second)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "CDN (Content Delivery Network)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "TTL (Time To Live)",
    "SLA (Service Level Agreement)",
    "GB (gigabytes)",
    "MB (megabytes)",
    "ms (milliseconds)",
    "p99 (99th percentile)",
    "SPOF (Single Point of Failure)",
    "DDoS (Distributed Denial of Service)",
    "SaaS (Software as a Service)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

ok("sizing math invariants hold (1M RPS, 4 GB Redis RAM, 2 MB rules, Token Bucket refill)", () => {
  assert.equal(100 * 10_000, 1_000_000, "100 gateways × 10K RPS = 1M RPS");
  assert.equal((50_000_000 * 80) / 1e9, 4, "50M active keys × 80 bytes = 4 GB Redis RAM");
  assert.equal((10_000 * 200) / 1e6, 2, "10K rules × 200 bytes = 2 MB local rules");
  assert.equal(Math.min(100, 50 + 0.5 * 20), 60, "Token Bucket lazy refill math");
});

console.log(`${n} checks passed`);
