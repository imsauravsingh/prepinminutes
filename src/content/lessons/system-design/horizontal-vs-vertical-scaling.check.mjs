// Checks for the core-concepts-first Horizontal vs Vertical Scaling lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/horizontal-vs-vertical-scaling.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { scalingLesson as L, SCALING_INFOGRAPHIC } from "./horizontal-vs-vertical-scaling.ts";
import { challenge } from "../../../components/lessons/rules/scaling.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "horizontal-vs-vertical-scaling.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Beginner level, 15 min, noLegend: true, and preserved SCALING_INFOGRAPHIC", () => {
  assert.ok(
    rawSource.includes('\n  slug: "horizontal-vs-vertical-scaling",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "horizontal-vs-vertical-scaling");
  assert.equal(L.title, "Horizontal vs Vertical Scaling");
  assert.equal(L.level, "Beginner");
  assert.equal(L.minutes, 15);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length === 6, "6 learn bullets present");
  assert.equal(SCALING_INFOGRAPHIC.slug, "horizontal-vs-vertical-scaling");
  assert.equal(SCALING_INFOGRAPHIC.panels.length, 3);
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and 24 moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    {
      short: "Scale Up vs Out",
      tag: "PROBLEM",
      kind: "scaling-pillars",
      labels: ["1 · Scale Up", "2 · Scale Out"],
    },
    {
      short: "Scale Up",
      tag: "TECHNIQUE",
      kind: "scaling-up",
      labels: ["1 · Small Box", "2 · Upgrade RAM/CPU", "3 · Hardware Ceiling", "4 · Single Failure"],
    },
    {
      short: "Scale Out",
      tag: "TECHNIQUE",
      kind: "scaling-out",
      labels: ["1 · Add Copies", "2 · Load Balancer", "3 · Stateless Rule", "4 · One Box Dies", "5 · Auto Grow"],
    },
    {
      short: "Capacity Plan",
      tag: "TECHNIQUE",
      kind: "scaling-plan",
      labels: ["1 · 5K RPS Goal", "2 · 4× Medium (10×)", "3 · Lose One (83%)", "4 · 3× Large (18×)"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "scaling-choose",
      labels: ["1 · Early DB", "2 · Flash Sale", "3 · Nightly Job", "4 · Global API"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "scaling-interview",
      labels: ["Full flow", "Q1 · Difference", "Q2 · Stateless", "Q3 · Limits", "Q4 · Hybrid Plan"],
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

ok("Steps 2–4 include flowOverview with chain strips and >= 4 items", () => {
  for (const idx of [1, 2, 3]) {
    const fo = L.steps[idx].flowOverview;
    assert.equal(fo?.buttonLabel, "View full flow", `step ${idx + 1} buttonLabel`);
    assert.ok(Array.isArray(fo?.chain) && fo.chain.length >= 4, `step ${idx + 1} chain`);
    assert.ok((fo?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 24 moments open with rpPill + rpFlow + 'Think of it like…' fresher-first analogy", () => {
  let count = 0;
  for (const s of L.steps) {
    for (const m of s.scene?.moments ?? []) {
      count++;
      assert.equal(m.html, true, `${s.short} / ${m.label} html: true`);
      assert.ok(m.text.includes('class="rp-pill"'), `missing rpPill in ${s.short} / ${m.label}`);
      assert.ok(m.text.includes('class="rp-flow"'), `missing rpFlow in ${s.short} / ${m.label}`);
      assert.ok(
        m.text.includes("<small>Think of it like…</small>"),
        `missing Think of it like… analogy in ${s.short} / ${m.label}`,
      );
      const tipIdx = m.text.indexOf("<small>Think of it like…</small>");
      const whatIdx = m.text.indexOf('data-kind="what"');
      assert.ok(whatIdx === -1 || tipIdx < whatIdx, `analogy must appear before 'what' card in ${s.short} / ${m.label}`);
    }
  }
  assert.equal(count, 24, "total moment count across 6 steps");
});

ok("capacity challenge math matches scaling rules (5000 / 6000 = 83%, 4×2.5 = 10x, 3×6 = 18x)", () => {
  const pass = [];
  for (const size of ["s", "m", "l"]) {
    for (const servers of [1, 2, 3, 4]) {
      if (challenge({ traffic: 5000, budget: 20, size, servers }).met) pass.push(`${size}${servers}`);
    }
  }
  assert.deepEqual(pass.sort(), ["l3", "m4"]);
  assert.equal(Math.round((5000 / 6000) * 100), 83);
  assert.equal(4 * 2.5, 10);
  assert.equal(3 * 6, 18);

  const planJson = JSON.stringify(L.steps[3]);
  assert.match(planJson, /83%/);
  assert.match(planJson, /10x/);
  assert.match(planJson, /18x/);
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks, valid rpPill tones only, empty show/metrics, monotonic learned", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  assert.doesNotMatch(fullJson.toLowerCase(), /\b(llm|rag|gpt|embedding)\b/);

  let prev = 0;
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    assert.ok(s.learned >= prev && s.learned <= L.learn.length, `${s.short} learned monotonic`);
    prev = s.learned;
    for (const m of s.scene?.moments ?? []) {
      assert.ok(!m.text.includes("`"), `literal backtick found in ${s.short} / ${m.label}`);
    }
  }
  assert.equal(prev, L.learn.length);
});

ok("full forms for all acronyms are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "CPU (Central Processing Unit)",
    "RAM (Random Access Memory)",
    "SPOF (Single Point Of Failure)",
    "LB (Load Balancer)",
    "RPS (Requests Per Second)",
    "DB (Database)",
    "API (Application Programming Interface)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
