// Checks for the core-concepts-first B-Trees vs LSM-Trees lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/storage-engines-lsm-trees.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { lsmTreesLesson as L } from "./storage-engines-lsm-trees.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "storage-engines-lsm-trees.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 18 min, and noLegend: true", () => {
  assert.ok(rawSource.includes('\n  slug: "storage-engines-lsm-trees",\n'), 'exact 2-space indent slug line required by ready.check.mjs');
  assert.equal(L.slug, "storage-engines-lsm-trees");
  assert.equal(L.title, "B-Trees vs LSM-Trees");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    {
      short: "B-Tree vs LSM-Tree",
      tag: "PROBLEM",
      kind: "lsm-pillars",
      labels: ["1 · B-Tree", "2 · LSM-Tree"],
    },
    {
      short: "B-Tree Engine",
      tag: "TECHNIQUE",
      kind: "lsm-btree",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Read Path",
        "4 · In-Place Write",
        "5 · Page Split",
        "6 · WAL Safety",
        "7 · B-Tree DBs",
      ],
    },
    {
      short: "LSM-Tree Engine",
      tag: "TECHNIQUE",
      kind: "lsm-engine",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · MemTable",
        "4 · Flush",
        "5 · Compaction",
        "6 · Bloom Read",
        "7 · Tombstone",
        "8 · LSM DBs",
      ],
    },
    {
      short: "Amplification",
      tag: "TECHNIQUE",
      kind: "lsm-tradeoffs",
      labels: [
        "1/4 · Write Amplification",
        "2/4 · Read Amplification",
        "3/4 · Space Amplification",
        "4/4 · Real DB Matrix",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "lsm-choose",
      labels: ["Order Lookups", "IoT Sensor Stream", "Time-Series Logs", "Mixed OLTP App"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "lsm-interview",
      labels: ["Full flow", "Q1 · Fast Writes", "Q2 · Bloom Filter", "Q3 · Compaction", "Q4 · Tombstone Trap"],
    },
  ];

  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
    assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
    assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
    assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
    assert.deepEqual(
      s.scene?.moments?.map((m) => m.label),
      exp.labels,
      `step ${i + 1} moment labels`,
    );
  });
});

ok("Steps 2–4 include flowOverview with exact chain strips and >=4 items", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, [
    "Balanced pages",
    "3–4 hop read",
    "Append WAL",
    "In-place update",
    "Split if full",
  ]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, [
    "WAL + MemTable",
    "Flush L0 SSTable",
    "Compact levels",
    "Bloom filter read",
    "Reclaim tombstones",
  ]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, [
    "Measure Write Amp",
    "Measure Read Amp",
    "Measure Space Amp",
    "Pick engine & compaction",
  ]);
  for (const idx of [1, 2, 3]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 30 moments open with a 'Think of it like…' fresher-first analogy", () => {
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
  assert.equal(count, 30, "total moment count across 6 steps");
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks in HTML, valid rpPill tones only, empty show/metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene?.moments ?? []) {
      assert.ok(!m.text.includes("`"), `literal backtick found in ${s.short} / ${m.label}`);
    }
  }
});

ok("full forms and realistic illustrative numbers are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "LSM-Tree (Log-Structured Merge-Tree)",
    "SSTable (Sorted String Table)",
    "WAL (Write-Ahead Log)",
    "RAM (Random Access Memory)",
    "SSD (Solid State Drive)",
    "HDD (Hard Disk Drive)",
    "I/O (Input/Output)",
    "KB (kilobytes)",
    "MB (megabytes)",
    "GB (gigabytes)",
    "OLTP (Online Transaction Processing)",
    "IoT (Internet of Things)",
    "RUM (Read, Update, Memory overhead)",
    "ms (milliseconds)",
    "MemTable",
    "Bloom filter",
    "tombstone",
    "compaction",
    "64 MB",
    "8 KB",
    "16 KB",
    "0.5 ms",
    "1 ms",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or illustrative number: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
