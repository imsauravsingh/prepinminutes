// Checks for the core-concepts-first Threads & Concurrency lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/os-concurrency-primitives.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { concurrencyLesson as L } from "./os-concurrency-primitives.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "os-concurrency-primitives.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 18 min, and noLegend: true", () => {
  assert.ok(rawSource.includes('\n  slug: "os-concurrency-primitives",\n'), "exact 2-space indent slug line required");
  assert.equal(L.slug, "os-concurrency-primitives");
  assert.equal(L.title, "Threads & Concurrency");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and 29 moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    {
      short: "Core Models",
      tag: "PROBLEM",
      kind: "conc-pillars",
      labels: ["1 · Process vs Thread", "2 · Concurrency vs Parallel", "3 · Async Event Loop"],
    },
    {
      short: "Sync Tools",
      tag: "TECHNIQUE",
      kind: "conc-primitives",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Mutex Lock",
        "4 · Semaphore (K)",
        "5 · Read-Write Lock",
        "6 · Atomic CAS",
        "7 · Condition Var",
      ],
    },
    {
      short: "Classic Bugs",
      tag: "TECHNIQUE",
      kind: "conc-bugs",
      labels: [
        "1 · Race Condition",
        "2 · Lost Update",
        "3 · Deadlock Cycle",
        "4 · 4 Coffman Rules",
        "5 · Livelock/Starve",
        "6 · Lock Ordering",
      ],
    },
    {
      short: "Real Runtimes",
      tag: "TECHNIQUE",
      kind: "conc-models",
      labels: ["1/4 · OS Thread Pool", "2/4 · Event Loop (Node)", "3/4 · Goroutines (Go)", "4/4 · Lock-Free / Actor"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "conc-choose",
      labels: ["I/O-Heavy Web API", "Video Encoding (CPU)", "100k Chat Sockets", "Shared Counter"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "conc-interview",
      labels: ["Full flow", "Q1 · Mutex vs Sem", "Q2 · Deadlock Fix", "Q3 · Threads vs Async", "Q4 · False Sharing"],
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
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
    assert.ok((L.steps[idx].flowOverview?.chain?.length ?? 0) >= 4, `step ${idx + 1} flowOverview chain`);
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 29 moments open with a 'Think of it like…' fresher-first analogy", () => {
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
  assert.equal(count, 29, "total moment count across 6 steps");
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

ok("full forms for all required acronyms are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "OS (Operating System)",
    "CPU (Central Processing Unit)",
    "I/O (Input/Output)",
    "CAS (Compare-And-Swap)",
    "RAM (Random Access Memory)",
    "KB (kilobytes)",
    "MB (megabytes)",
    "API (Application Programming Interface)",
    "DB (Database)",
    "ms (milliseconds)",
    "IPC (Inter-Process Communication)",
    "GIL (Global Interpreter Lock)",
    "FIFO (First-In, First-Out)",
    "TCP (Transmission Control Protocol)",
    "64-byte",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
