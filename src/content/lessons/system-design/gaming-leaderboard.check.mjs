// Checks for the Gaming Leaderboard Practice lesson (8-step gold standard incl. interactive What Is It? & isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/gaming-leaderboard.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { gamingLeaderboardLesson as L } from "./gaming-leaderboard.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "gaming-leaderboard.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 18 min, noLegend: true, 9 nodes, and valid links", () => {
  assert.ok(
    rawSource.includes('\n  slug: "gaming-leaderboard",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "gaming-leaderboard",
    "first 2-space slug match must be gaming-leaderboard for ready.check.mjs",
  );
  assert.equal(L.slug, "gaming-leaderboard");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");

  const expectedNodeIds = ["players", "lb", "game", "board", "redis", "replica", "db", "cache", "archive"];
  const nodeIds = new Set(L.nodes.map((x) => x.id));
  assert.equal(L.nodes.length, 9, "9 isometric system diagram nodes");
  for (const id of expectedNodeIds) {
    assert.ok(nodeIds.has(id), `missing node id: ${id}`);
  }

  const validColors = new Set(["crowd", "lb", "server", "cache", "db", "dns", "cdn"]);
  const validIcons = new Set(["users", "route", "server", "key", "db", "layers", "globe"]);
  for (const node of L.nodes) {
    assert.ok(validColors.has(node.color), `invalid pastel token ${node.color} on ${node.id}`);
    if (node.icon) assert.ok(validIcons.has(node.icon), `invalid icon ${node.icon} on ${node.id}`);
    if (node.captionIcon) assert.ok(validIcons.has(node.captionIcon), `invalid captionIcon ${node.captionIcon} on ${node.id}`);
  }

  assert.ok(L.links.length >= 9, "isometric system diagram links present");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a: ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link.b: ${link.b}`);
  }
});

ok("8 core-concepts-first steps with interactive What Is It? and System Diagram (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "lb-intro",
      labels: ["1 · The Pain", "2 · Win a Match", "3 · Live Jump", "4 · Rival Alert"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "lb-pillars",
      labels: ["1 · Score Update (Write)", "2 · Rank & Top-10 (Read)"],
    },
    {
      short: "Scope & Sorted Set",
      tag: "TECHNIQUE",
      kind: "lb-sizing",
      labels: [
        "1 · Scope",
        "2 · 5M DAU · 2.5K QPS",
        "3 · 650 MB RAM",
        "4 · Why SQL Fails",
        "5 · Redis Sorted Set",
        "6 · O(log N) Commands",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · Game API",
        "3 · Board Svc",
        "4 · Redis",
        "5 · Replicas",
        "6 · SQL DB",
        "7 · Archive",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "lb-architecture",
      labels: [
        "1 · Server-Side Scoring",
        "2 · Redis ZINCRBY",
        "3 · Top-10 & Around Me",
        "4 · Profile Cache",
        "5 · HA & Failover",
        "6 · Rebuild from SQL",
      ],
    },
    {
      short: "Scale & Fairness",
      tag: "TECHNIQUE",
      kind: "lb-tradeoffs",
      labels: [
        "1/4 · Fixed Sharding",
        "2/4 · Hash Sharding",
        "3/4 · Tie-Breaking",
        "4/4 · Anti-Cheat & Seasons",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "lb-choose",
      labels: ["Global Live Board", "Friends Leaderboard", "Massive 500M Sharded", "Monthly Season Reset"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "lb-interview",
      labels: ["Full flow", "Q1 · Why Not SQL", "Q2 · 500M Players", "Q3 · Redis Crashes", "Q4 · Tie-Breaking"],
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
      assert.ok(s.explains && nodeIds.has(s.explains), `step ${i + 1} valid explains node`);
      assert.ok(s.show.length === 9, `step ${i + 1} shows all 9 isometric nodes`);
      s.show.forEach((id) => assert.ok(nodeIds.has(id), `unknown node ${id}`));
      assert.deepEqual(
        s.focus?.map((f) => f.label),
        exp.focusLabels,
        `step ${i + 1} focus labels`,
      );
      for (const f of s.focus ?? []) {
        assert.equal(f.html, true, `focus ${f.label} html: true`);
        assert.ok(f.text.includes("<small>Think of it like…</small>"), `focus ${f.label} analogy`);
        assert.ok(f.text.includes('data-kind="what"'), `focus ${f.label} why-added card`);
        assert.ok(f.text.includes('data-kind="bad"'), `focus ${f.label} drawback/trade-off card`);
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} valid explains node`);
        f.view.show?.forEach((id) => assert.ok(nodeIds.has(id), `unknown focus node ${id}`));
        for (const fl of f.view.flows ?? []) {
          assert.ok(nodeIds.has(fl.from), `unknown flow.from ${fl.from} in ${f.label}`);
          assert.ok(nodeIds.has(fl.to), `unknown flow.to ${fl.to} in ${f.label}`);
        }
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
    "QPS (Queries Per Second)",
    "DAU (Daily Active Users)",
    "SQL (Structured Query Language)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
    "p99 (99th percentile)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "JSON (JavaScript Object Notation)",
    "TTL (Time To Live)",
    "SPOF (Single Point of Failure)",
    "HA (High Availability)",
    "WAL (Write-Ahead Log)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
