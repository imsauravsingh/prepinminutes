// Checks for the News Feed (Twitter/X) Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/social-news-feed.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { socialNewsFeedLesson as L } from "./social-news-feed.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "social-news-feed.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 18 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "social-news-feed",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "social-news-feed",
    "first 2-space slug match must be social-news-feed for ready.check.mjs",
  );
  assert.equal(L.slug, "social-news-feed");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.equal(L.nodes.length, 9, "9 isometric system diagram nodes");
  assert.deepEqual(
    L.nodes.map((x) => x.id),
    ["users", "lb", "post", "feed", "queue", "fanout", "inbox", "graph", "db"],
    "exact 9 isometric node IDs",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") assert.equal(node.size, 0.84, `cylinder ${node.id} size should be 0.84`);
  }
  assert.ok(L.links.length >= 9, "isometric system diagram links present");
  const nodeIds = new Set(L.nodes.map((x) => x.id));
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `link.a unknown node ${link.a}`);
    assert.ok(nodeIds.has(link.b), `link.b unknown node ${link.b}`);
  }
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("back-of-the-envelope sizing math is consistent", () => {
  // 100M posts/day ≈ 1,157/s (~1.2K avg), 5x peak ≈ 5,787/s (~6K peak)
  const avgWriteQps = 1e8 / 86400;
  assert.ok(Math.abs(avgWriteQps - 1200) < 100);
  assert.ok(Math.abs(avgWriteQps * 5 - 6000) < 300);

  // 500M DAU * 10 reads/day = 5B reads/day ≈ 57,870/s (~60K avg), 5x peak ≈ 289K (~300K peak)
  const avgReadQps = 5e9 / 86400;
  assert.ok(Math.abs(avgReadQps - 60000) < 3000);
  assert.ok(Math.abs(avgReadQps * 5 - 300000) < 15000);

  // 100M posts/day * 1 KB * 365 ≈ 36.5 TB (~40 TB/yr)
  const yearlyTb = (1e8 * 1000 * 365) / 1e12;
  assert.ok(yearlyTb > 35 && yearlyTb < 41);

  // 500M users * 500 post IDs * 8 B = 2 TB raw (~4-5 TB with Redis overhead + replicas)
  const rawInboxTb = (5e8 * 500 * 8) / 1e12;
  assert.equal(rawInboxTb, 2);
});

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "feed-intro",
      labels: ["1 · The Pain", "2 · Post Update", "3 · Timeline Updates", "4 · Scroll & Like"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "feed-pillars",
      labels: ["1 · Fan-Out on Write (Push)", "2 · Fan-Out on Read (Pull)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "feed-sizing",
      labels: [
        "1 · Scope",
        "2 · 500M DAU · 6K W/s",
        "3 · 300K Peak R/s",
        "4 · 40 TB / Year",
        "5 · 5 TB Inbox RAM",
        "6 · 100M Celebrity",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · Post API",
        "3 · Fan-Out",
        "4 · Inbox RAM",
        "5 · Graph DB",
        "6 · Feed Svc",
        "7 · Post DB",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "feed-architecture",
      labels: [
        "1 · Basic SQL Join",
        "2 · Push Inbox Cache",
        "3 · Celebrity Bottleneck",
        "4 · Hybrid Push + Pull",
        "5 · Hydrate & Rank",
        "6 · Shards & Failover",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "feed-tradeoffs",
      labels: [
        "1/4 · Hybrid Threshold",
        "2/4 · Cursor Pagination",
        "3/4 · Media & CDN",
        "4/4 · Ranking & Latency",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "feed-choose",
      labels: ["Friends-Only App", "Celebrity / Global News", "Brand-New Startup", "Algorithmic For-You"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "feed-interview",
      labels: ["Full flow", "Q1 · Celebrity Problem", "Q2 · Push vs Pull", "Q3 · Pagination", "Q4 · Ranking Latency"],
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
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} has valid explains node`);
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
    "SQL (Structured Query Language)",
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
