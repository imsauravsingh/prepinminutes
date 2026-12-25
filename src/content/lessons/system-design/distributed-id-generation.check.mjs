// Checks for the core-concepts-first Distributed ID Generation lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/distributed-id-generation.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { distributedIdLesson as L } from "./distributed-id-generation.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "distributed-id-generation.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 15 min, and noLegend: true", () => {
  assert.ok(rawSource.includes('\n  slug: "distributed-id-generation",\n'), "exact 2-space indent slug line required");
  assert.equal(L.slug, "distributed-id-generation");
  assert.equal(L.title, "Distributed ID Generation");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 15);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and 28 moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    {
      short: "Core Options",
      tag: "PROBLEM",
      kind: "idgen-pillars",
      labels: ["1 · UUID", "2 · DB Tickets", "3 · Snowflake ID"],
    },
    {
      short: "Snowflake Bits",
      tag: "TECHNIQUE",
      kind: "idgen-snowflake",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Sign & Time (41b)",
        "4 · Region & Node (10b)",
        "5 · Sequence (12b)",
        "6 · Max Scale",
        "7 · Full Example",
      ],
    },
    {
      short: "Failure Modes",
      tag: "TECHNIQUE",
      kind: "idgen-hazards",
      labels: [
        "1 · Clock Drift",
        "2 · Sequence Overflow",
        "3 · Worker ID Reuse",
        "4 · JS 53-bit Limit",
        "5 · ID Guessing",
      ],
    },
    {
      short: "Real Systems",
      tag: "TECHNIQUE",
      kind: "idgen-approaches",
      labels: ["1/4 · UUID v4 / v7", "2/4 · Ticket Server", "3/4 · Snowflake", "4/4 · ULID / KSUID"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "idgen-choose",
      labels: ["Global Orders", "Public Share Link", "Single-DB App", "Distributed Logs"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "idgen-interview",
      labels: [
        "Full flow",
        "Q1 · Clock Moves Back",
        "Q2 · UUID vs B-Tree",
        "Q3 · Why 64-bit?",
        "Q4 · Prevent Leakage",
      ],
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

ok("Steps 2–4 include flowOverview with chain strips and >=4 items", () => {
  for (const idx of [1, 2, 3]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow", `step ${idx + 1} buttonLabel`);
    assert.ok((L.steps[idx].flowOverview?.chain?.length ?? 0) >= 4, `step ${idx + 1} flowOverview chain`);
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 28 moments open with a 'Think of it like…' fresher-first analogy", () => {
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
  assert.equal(count, 28, "total moment count across 6 steps");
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

ok("all required acronyms and illustrative Snowflake scale numbers are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "UUID (Universally Unique Identifier)",
    "ULID (Universally Unique Lexicographically Sortable Identifier)",
    "KSUID (K-Sortable Unique Identifier)",
    "NTP (Network Time Protocol)",
    "JS (JavaScript)",
    "JSON (JavaScript Object Notation)",
    "DB (Database)",
    "DC (Datacenter)",
    "IDOR (Insecure Direct Object Reference)",
    "QPS (Queries Per Second)",
    "ms (milliseconds)",
    "69.7 years",
    "4,096",
    "1,024",
    "53 bits",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or number: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
