// Checks for the core-concepts-first Distributed Locks lesson (6-step / 29-moment gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/distributed-locks-fencing.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { distributedLocksLesson as L } from "./distributed-locks-fencing.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "distributed-locks-fencing.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 16 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "distributed-locks-fencing",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "distributed-locks-fencing");
  assert.equal(L.title, "Distributed Locks");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 16);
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
      kind: "locks-pillars",
      labels: ["1 · Distributed Lock", "2 · Fencing Token"],
    },
    {
      short: "Leases & Traps",
      tag: "TECHNIQUE",
      kind: "locks-leases",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Acquire Lease",
        "4 · TTL Expiry",
        "5 · Crash Safety",
        "6 · GC Pause Bug",
        "7 · Split Brain",
      ],
    },
    {
      short: "Fencing Tokens",
      tag: "TECHNIQUE",
      kind: "locks-fencing",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Token 33",
        "4 · Token 34",
        "5 · Reject Old 33",
        "6 · Keep Alive",
        "7 · Efficiency vs Correct",
      ],
    },
    {
      short: "Real Systems",
      tag: "TECHNIQUE",
      kind: "locks-systems",
      labels: [
        "1/4 · Redis SET NX",
        "2/4 · Redlock Debate",
        "3/4 · etcd / ZooKeeper",
        "4/4 · DB Row / Advisory",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "locks-choose",
      labels: [
        "Avoid Duplicate Email",
        "Ledger Debit Safety",
        "Single Leader Election",
        "DB Inventory Update",
      ],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "locks-interview",
      labels: [
        "Full flow",
        "Q1 · GC Pause Bug",
        "Q2 · Redlock Critique",
        "Q3 · Efficiency vs Safe",
        "Q4 · Crash Release",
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

ok("every required acronym full form and core concept is spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "TTL (Time To Live)",
    "GC (Garbage Collection)",
    "NX (Not Exists)",
    "PX (Expire in Milliseconds)",
    "CAS (Compare-And-Swap)",
    "NTP (Network Time Protocol)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "DB (Database)",
    "SQL (Structured Query Language)",
    "ms (milliseconds)",
    "Token 33",
    "Token 34",
    "Redlock",
    "etcd",
    "ZooKeeper",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or phrase: ${phrase}`);
  }
});

console.log(`\nPASS: ${n} checks`);
