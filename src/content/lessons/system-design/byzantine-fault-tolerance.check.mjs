// Checks for the core-concepts-first Byzantine Fault Tolerance lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/byzantine-fault-tolerance.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { bftLesson as L } from "./byzantine-fault-tolerance.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "byzantine-fault-tolerance.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 17 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "byzantine-fault-tolerance",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "byzantine-fault-tolerance");
  assert.equal(L.title, "Byzantine Fault Tolerance");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 17);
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
      short: "Core Idea",
      tag: "PROBLEM",
      kind: "bft-pillars",
      labels: ["1 · Crash vs Byzantine", "2 · 3f+1 Quorum"],
    },
    {
      short: "Generals Problem",
      tag: "TECHNIQUE",
      kind: "bft-generals",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Loyal Agree",
        "4 · Traitor Lies",
        "5 · 3 Nodes Fail",
        "6 · 4 Nodes Pass",
        "7 · 3f+1 Formula",
      ],
    },
    {
      short: "PBFT Phases",
      tag: "TECHNIQUE",
      kind: "bft-pbft",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Pre-Prepare",
        "4 · Prepare (2f+1)",
        "5 · Commit (2f+1)",
        "6 · Reply (f+1)",
        "7 · O(n²) Cost",
      ],
    },
    {
      short: "Real Systems",
      tag: "TECHNIQUE",
      kind: "bft-systems",
      labels: ["1/4 · PBFT / Tendermint", "2/4 · HotStuff O(n)", "3/4 · Nakamoto (PoW)", "4/4 · Raft vs BFT"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "bft-choose",
      labels: ["Private Microservices", "Cross-Bank Settlement", "Open Public Ledger", "Avionics / Space Flight"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "bft-interview",
      labels: ["Full flow", "Q1 · Why 3f+1?", "Q2 · vs Raft 2f+1", "Q3 · O(n²) Wall", "Q4 · Real App Use"],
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

ok("all required acronyms are spelled out with full forms and key concepts appear", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "BFT (Byzantine Fault Tolerance)",
    "PBFT (Practical Byzantine Fault Tolerance)",
    "CFT (Crash Fault Tolerance)",
    "PoW (Proof of Work)",
    "PoS (Proof of Stake)",
    "MAC (Message Authentication Code)",
    "TPS (Transactions Per Second)",
    "ms (milliseconds)",
    "3f + 1",
    "2f + 1",
    "f + 1",
    "O(n²)",
    "HotStuff",
    "Tendermint",
    "Nakamoto",
    "Raft",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or concept: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
