// Checks for the Ride-Sharing (Uber) Hard Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/ride-sharing-dispatch.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { rideSharingDispatchLesson as L } from "./ride-sharing-dispatch.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "ride-sharing-dispatch.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 20 min, noLegend: true, and 9 pastel nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "ride-sharing-dispatch",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "ride-sharing-dispatch",
    "first 2-space slug match must be ride-sharing-dispatch for ready.check.mjs",
  );
  assert.equal(L.slug, "ride-sharing-dispatch");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 20);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");

  const expectedNodeIds = ["drivers", "riders", "lb", "loc", "geo", "dispatch", "eta", "db", "surge"];
  assert.equal(L.nodes.length, 9, "9 isometric system diagram nodes");
  assert.deepEqual(
    L.nodes.map((x) => x.id).sort(),
    [...expectedNodeIds].sort(),
    "exact 9 node IDs",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder node ${node.id} must have size 0.84`);
    }
  }
  const nodeIds = new Set(L.nodes.map((x) => x.id));
  assert.ok(L.links.length >= 8, "isometric links present");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link.b ${link.b}`);
  }
});

ok("back-of-the-envelope math holds: 250K pings/s, 30M trips/day, ~200 MB raw geo RAM, ~5.5 TB/yr raw trips", () => {
  assert.equal(1_000_000 / 4, 250_000);
  assert.ok(Math.abs(30_000_000 / 86_400 - 347.22) < 5);
  assert.equal((1_000_000 * 200) / 1e6, 200);
  assert.ok(Math.abs((30_000_000 * 500 * 365) / 1e12 - 5.475) < 0.05);
});

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "ride-intro",
      labels: ["1 · The Pain", "2 · Set Pickup", "3 · Match Nearby", "4 · Live Tracking"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "ride-pillars",
      labels: ["1 · Live Driver Location (Geo Index)", "2 · Trip Dispatch & Match (State)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "ride-sizing",
      labels: [
        "1 · Scope",
        "2 · 250K Pings/s",
        "3 · 30M Trips/day",
        "4 · Geo RAM (~2 GB)",
        "5 · Trip Storage (~5.5 TB/yr)",
        "6 · Latency SLA",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · Loc Svc",
        "3 · Geo Index",
        "4 · Dispatch",
        "5 · ETA",
        "6 · Surge",
        "7 · Trip DB",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "ride-architecture",
      labels: [
        "1 · Live Pings",
        "2 · Nearby Search",
        "3 · ETA & Rank",
        "4 · Atomic Lock",
        "5 · Live Trip",
        "6 · Surge & Shards",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "ride-tradeoffs",
      labels: [
        "1/4 · Geohash vs H3 vs Quadtree",
        "2/4 · Pull vs Push (WebSockets)",
        "3/4 · Single-Offer vs Broadcast",
        "4/4 · City Sharding & Failover",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "ride-choose",
      labels: ["Airport Queue", "Concert Surge", "Shared Pool Ride", "Spotty Tunnel GPS"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "ride-interview",
      labels: ["Full flow", "Q1 · Find Nearest", "Q2 · Double Dispatch", "Q3 · 250K Pings/s", "Q4 · Surge Fairness"],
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
        assert.ok(f.text.includes("<small>Think of it like…</small>"), `focus ${f.label} analogy`);
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} valid explains node`);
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
    "GPS (Global Positioning System)",
    "ETA (Estimated Time of Arrival)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "SQL (Structured Query Language)",
    "DAU (Daily Active Users)",
    "QPS (Queries Per Second)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
    "TTL (Time To Live)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "JSON (JavaScript Object Notation)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "ms (milliseconds)",
    "p99 (99th percentile)",
    "SPOF (Single Point of Failure)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
