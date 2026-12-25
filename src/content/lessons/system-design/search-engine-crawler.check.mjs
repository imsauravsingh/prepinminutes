// Checks for the Search Engine & Web Crawler Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/search-engine-crawler.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { searchEngineCrawlerLesson as L } from "./search-engine-crawler.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "search-engine-crawler.ts"), "utf8");

/* ---------- Metadata & Isometric Topology ---------- */

ok("lesson metadata has exact slug line first, Practice level, 18 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "search-engine-crawler",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "search-engine-crawler",
    "first 2-space slug match must be search-engine-crawler for ready.check.mjs",
  );
  assert.equal(L.slug, "search-engine-crawler");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.equal(L.nodes.length, 9, "9 isometric system diagram nodes");
  const expectedIds = ["web", "dns", "frontier", "fetcher", "parser", "dedup", "index", "ranker", "query"];
  assert.deepEqual(
    L.nodes.map((x) => x.id),
    expectedIds,
    "exact 9 isometric node IDs",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder node ${node.id} must have size 0.84`);
    }
  }
  const nodeIds = new Set(expectedIds);
  assert.ok(L.links.length >= 9, "isometric links present");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link.b ${link.b}`);
  }
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

/* ---------- 8-Step Core-Concepts-First Structure ---------- */

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "se-intro",
      labels: ["1 · The Pain", "2 · Type Query", "3 · Ranked Results", "4 · Open Best Page"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "se-pillars",
      labels: ["1 · Web Crawler (Discover)", "2 · Inverted Index (Find Fast)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "se-sizing",
      labels: [
        "1 · Scope",
        "2 · 1B Pages / Mo",
        "3 · 400 Pages/s",
        "4 · 150 TB Storage",
        "5 · Inverted Index",
        "6 · 100K Query QPS",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · Frontier",
        "3 · Fetcher",
        "4 · Parser",
        "5 · Dedup",
        "6 · Index",
        "7 · Query",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "se-architecture",
      labels: [
        "1 · Seed & Frontier",
        "2 · Politeness & DNS",
        "3 · Fetch & Parse",
        "4 · Dedup & Traps",
        "5 · Sharded Index",
        "6 · Query & Rank",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "se-tradeoffs",
      labels: ["1/4 · BFS vs DFS", "2/4 · Politeness", "3/4 · Doc vs Term Shard", "4/4 · Freshness"],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "se-choose",
      labels: ["Breaking News", "Docs & Code Search", "E-Commerce Catalog", "Global Web Index"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "se-interview",
      labels: ["Full flow", "Q1 · Avoid Loops", "Q2 · Don't Crash Sites", "Q3 · Scale Index", "Q4 · Ranking Quality"],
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
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} explains target`);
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

/* ---------- Fresher-First Analogy, Copy Hygiene & Full-Form Rules ---------- */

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
    "DNS (Domain Name System)",
    "BFS (Breadth-First Search)",
    "URL (Uniform Resource Locator)",
    "HTML (HyperText Markup Language)",
    "DOM (Document Object Model)",
    "QPS (Queries Per Second)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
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

/* ---------- Back-of-the-envelope Math Checks ---------- */

ok("crawl rate and storage sizing math are consistent", () => {
  const secondsPerMonth = 30 * 86400; // 2,592,000
  const pagesPerSec = 1e9 / secondsPerMonth;
  assert.ok(Math.abs(pagesPerSec - 400) < 20, `expected ~400 pages/s, got ${pagesPerSec}`);
  const monthlyRawTB = (1e9 * 150e3) / 1e12;
  assert.equal(monthlyRawTB, 150, "1B pages × 150 KB = 150 TB/month");
});

console.log(`${n} checks passed`);
