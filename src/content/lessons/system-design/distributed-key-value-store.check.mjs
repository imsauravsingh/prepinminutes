// Checks for the Key-Value Store (Dynamo) Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/distributed-key-value-store.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { distributedKeyValueStoreLesson as L } from "./distributed-key-value-store.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "distributed-key-value-store.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 20 min, noLegend: true, and 9 isometric nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "distributed-key-value-store",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "distributed-key-value-store",
    "first 2-space slug match must be distributed-key-value-store for ready.check.mjs",
  );
  assert.equal(L.slug, "distributed-key-value-store");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 20);
  assert.equal(L.noLegend, true);
  assert.deepEqual(
    L.nodes.map((x) => x.id),
    ["clients", "lb", "coord", "gossip", "wal", "merkle", "nodeA", "nodeB", "nodeC"],
    "exact 9 isometric system diagram nodes",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder node ${node.id} must have size: 0.84`);
    }
  }
  const nodeIds = new Set(L.nodes.map((x) => x.id));
  assert.ok(L.links.length >= 8, "system diagram links present");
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
      kind: "dyn-intro",
      labels: ["1 · The Pain", "2 · Save a Key", "3 · Copy to 3 Servers", "4 · Server Dies, Still Works!"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "dyn-pillars",
      labels: ["1 · Consistent Hashing (Split)", "2 · Quorum Copies (Survive Crash)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "dyn-sizing",
      labels: [
        "1 · Scope & API",
        "2 · 100K QPS Traffic",
        "3 · 30 TB Storage (3×)",
        "4 · Quorum Math (N/W/R)",
        "5 · Virtual Nodes (Ring)",
        "6 · LSM-Tree Write Speed",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: ["1 · Map", "2 · Coord", "3 · Node A", "4 · Node B", "5 · Node C", "6 · Gossip", "7 · Merkle"],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "dyn-architecture",
      labels: [
        "1 · Hash Ring & Vnodes",
        "2 · Quorum Write (W=2)",
        "3 · WAL & LSM-Tree Disk",
        "4 · Quorum Read (R=2)",
        "5 · Sloppy Quorum & Handoff",
        "6 · Gossip & Merkle Sync",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "dyn-tradeoffs",
      labels: [
        "1/4 · CAP: AP vs CP",
        "2/4 · LWW vs Vector Clocks",
        "3/4 · LSM-Tree vs B-Tree",
        "4/4 · Read Repair vs Merkle",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "dyn-choose",
      labels: ["Shopping Cart (AP)", "Bank Balance (CP)", "Session & Cache Store", "High-Write Telemetry"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "dyn-interview",
      labels: ["Full flow", "Q1 · Node Crashes", "Q2 · Stale Read", "Q3 · Split Conflict", "Q4 · Add Node"],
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
    "WAL (Write-Ahead Log)",
    "SSTable (Sorted String Table)",
    "LSM-tree (Log-Structured Merge-tree)",
    "LWW (Last-Write-Wins)",
    "CAP (Consistency, Availability, Partition Tolerance)",
    "QPS (Queries Per Second)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
    "TTL (Time To Live)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "ms (milliseconds)",
    "p99 (99th percentile)",
    "SPOF (Single Point of Failure)",
    "HA (High Availability)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

ok("quorum and storage math invariants hold", () => {
  const N = 3;
  const W = 2;
  const R = 2;
  assert.ok(W + R > N, "strong quorum overlap W + R > N");
  assert.equal(10 * N, 30, "10 TB raw × 3 replicas = 30 TB total");
  assert.equal(50_000 * N, 150_000, "50K writes/s × 3 replicas = 150K internal writes/s");
});

console.log(`${n} checks passed`);
