// Checks for the Collaborative Editor (Docs) Hard Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/collaborative-document-editor.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { collaborativeDocumentEditorLesson as L } from "./collaborative-document-editor.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "collaborative-document-editor.ts"), "utf8");

ok("lesson metadata has exact 2-space slug line first, Practice level, 20 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "collaborative-document-editor",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "collaborative-document-editor",
    "first 2-space slug match must be collaborative-document-editor for ready.check.mjs",
  );
  assert.equal(L.slug, "collaborative-document-editor");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 20);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("9 pastel isometric nodes (cylinders size 0.84) and valid grid links", () => {
  const expectedIds = ["maya", "leo", "lb", "ws", "engine", "presence", "oplog", "snap", "db"];
  assert.deepEqual(
    L.nodes.map((node) => node.id),
    expectedIds,
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder ${node.id} must have size 0.84`);
    }
  }
  const nodeIds = new Set(expectedIds);
  assert.ok(L.links.length >= 8, "links connect all nodes");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a: ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link.b: ${link.b}`);
  }
});

ok("back-of-the-envelope math is internally consistent", () => {
  // 50M DAU * (15 min / 1440 min) ≈ 520K steady; ~4x peak ≈ 2M sockets
  const steadySockets = 50e6 * (15 / 1440);
  assert.ok(steadySockets > 500_000 && steadySockets < 550_000);
  assert.ok(Math.abs(steadySockets * 4 - 2e6) < 150_000);
  // 2M sockets * 10 KB = 20 GB RAM; 2M / 50K per server = 40 servers
  assert.equal((2e6 * 10e3) / 1e9, 20);
  assert.equal(2e6 / 50_000, 40);
  // 10M active docs/day * 500 ops/doc * 100 B = 500 GB/day; * 365 ≈ 182.5 TB/yr raw; / 9 ≈ 20 TB/yr compacted
  const dailyBytes = 10e6 * 500 * 100;
  assert.equal(dailyBytes / 1e9, 500);
  assert.ok(Math.abs((dailyBytes * 365) / 1e12 / 9 - 20) < 1);
});

ok("8 core-concepts-first steps with end-user intro + isometric System Diagram + 31 scene moments + 7 focus views", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "col-intro",
      labels: ["1 · The Pain", "2 · Type Together", "3 · Auto Merge", "4 · Same Final Doc"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "col-pillars",
      labels: ["1 · Live Edit Sync (WebSockets)", "2 · Conflict-Free Merge (OT / CRDT)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "col-sizing",
      labels: [
        "1 · Scope",
        "2 · 50M DAU · QPS",
        "3 · WebSocket RAM",
        "4 · Op Log Storage",
        "5 · Doc Room Limits",
        "6 · Latency Budget",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · Socket Hub",
        "3 · OT/CRDT",
        "4 · Presence",
        "5 · Op Log",
        "6 · Snapshots",
        "7 · Meta DB",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "col-architecture",
      labels: [
        "1 · Sticky Rooms",
        "2 · OT Transform",
        "3 · CRDT Tree",
        "4 · Live Presence",
        "5 · Op Log + Snapshots",
        "6 · Failover & Reconnect",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "col-tradeoffs",
      labels: ["1/4 · OT vs CRDT", "2/4 · Sticky vs Pub/Sub", "3/4 · Hot Viral Doc", "4/4 · Rich Text & Undo"],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "col-choose",
      labels: [
        "Cloud Office (Google Docs)",
        "Offline-First Notes (Notion / Local)",
        "Viral Public Doc (10K Viewers)",
        "Live Code / Whiteboard",
      ],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "col-interview",
      labels: [
        "Full flow",
        "Q1 · Simultaneous Typing",
        "Q2 · OT vs CRDT",
        "Q3 · Offline Reconnect",
        "Q4 · Large Doc History",
      ],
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
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} explains valid node`);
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
    "OT (Operational Transformation)",
    "CRDT (Conflict-Free Replicated Data Type)",
    "P2P (Peer-to-Peer)",
    "DAU (Daily Active Users)",
    "QPS (Queries Per Second)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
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
