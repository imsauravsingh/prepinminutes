// Checks for the E-Commerce Platform (Amazon) Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/ecommerce-platform.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ecommercePlatformLesson as L } from "./ecommerce-platform.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "ecommerce-platform.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 18 min, noLegend: true, and 9 isometric nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "ecommerce-platform",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "ecommerce-platform",
    "first 2-space slug match must be ecommerce-platform for ready.check.mjs",
  );
  assert.equal(L.slug, "ecommerce-platform");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");

  const expectedNodeIds = ["users", "cdn", "lb", "catalog", "search", "cart", "order", "pay", "db"];
  assert.deepEqual(
    L.nodes.map((node) => node.id),
    expectedNodeIds,
    "exact 9 isometric system diagram nodes",
  );
  const cylNodes = L.nodes.filter((node) => node.shape === "cyl");
  assert.ok(cylNodes.length >= 1, "at least one cylinder DB node");
  for (const cyl of cylNodes) {
    assert.equal(cyl.size, 0.84, `cylinder ${cyl.id} size must be 0.84`);
  }
  const nodeIds = new Set(L.nodes.map((x) => x.id));
  assert.ok(L.links.length >= 8, "system diagram links present");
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
      kind: "shop-intro",
      labels: ["1 · The Pain", "2 · Add to Cart", "3 · Checkout & Pay", "4 · Order Confirmed"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "shop-pillars",
      labels: ["1 · Catalog & Search (Browse)", "2 · Cart, Stock & Order (Buy)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "shop-sizing",
      labels: [
        "1 · Scope",
        "2 · 100K Browse/s",
        "3 · 500 Orders/s",
        "4 · 10 TB Catalog",
        "5 · 50 GB Cache",
        "6 · 10× Flash Spike",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · CDN",
        "3 · Search",
        "4 · Cart",
        "5 · Order Svc",
        "6 · Payment",
        "7 · Order DB",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "shop-architecture",
      labels: [
        "1 · Browse & CDN",
        "2 · Search Index",
        "3 · Redis Cart",
        "4 · Stock Reserve",
        "5 · Idempotent Pay",
        "6 · Flash Sale Queue",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "shop-tradeoffs",
      labels: ["1/4 · SQL vs NoSQL", "2/4 · Reserve vs Lock", "3/4 · Sync vs Saga", "4/4 · Strong vs Eventual"],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "shop-choose",
      labels: ["Flash Sale Drop", "Global Marketplace", "Digital Goods Store", "Grocery Same-Day"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "shop-interview",
      labels: ["Full flow", "Q1 · Overselling", "Q2 · Double Charge", "Q3 · Search Speed", "Q4 · Flash Sale"],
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
    "DAU (Daily Active Users)",
    "QPS (Queries Per Second)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "SQL (Structured Query Language)",
    "NoSQL (Not Only SQL)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "CDN (Content Delivery Network)",
    "SLA (Service Level Agreement)",
    "TTL (Time To Live)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "JSON (JavaScript Object Notation)",
    "SPOF (Single Point of Failure)",
    "HA (High Availability)",
    "p99 (99th percentile)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "ms (milliseconds)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
