// Checks for the upgraded Intro to System Design lesson (6-step white-stage gold standard)
// + preserved INTRO_SD_DEMO export for engines/src/prepflow-diagram.tsx.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/intro-system-design.check.mjs
import assert from "node:assert/strict";
import {
  introSystemDesignLesson as L,
  INTRO_SD_DEMO as DEMO,
} from "./intro-system-design.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const all = (x) => JSON.stringify(x);

ok("lesson metadata matches contract (Beginner, 15 min, noLegend, empty nodes/links/metricsSpec)", () => {
  assert.equal(L.slug, "intro-system-design");
  assert.equal(L.title, "Intro to System Design");
  assert.equal(L.level, "Beginner");
  assert.equal(L.minutes, 15);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 6);
});

ok("6 core-concepts-first steps (25 moments total) with exact shorts, tags, scene kinds, and moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    { short: "Core Idea", tag: "PROBLEM", kind: "intro-sd-pillars", moments: 2 },
    { short: "Grow It Step by Step", tag: "TECHNIQUE", kind: "intro-sd-growth", moments: 5 },
    { short: "Five Pillars", tag: "TECHNIQUE", kind: "intro-sd-blueprint", moments: 5 },
    { short: "One Request", tag: "TECHNIQUE", kind: "intro-sd-flow", moments: 4 },
    { short: "Choose", tag: "SOLUTION", kind: "intro-sd-choose", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "intro-sd-interview", moments: 5 },
  ];

  let totalMoments = 0;
  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
    assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
    assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
    assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
    assert.equal(s.scene?.moments?.length, exp.moments, `step ${i + 1} moments.length`);
    assert.ok(s.learned <= L.learn.length, `step ${i + 1} learned <= learn.length`);
    totalMoments += s.scene.moments.length;
  });
  assert.equal(totalMoments, 25);

  assert.deepEqual(
    L.steps[0].scene.moments.map((m) => m.label),
    ["1 · Building Blocks", "2 · Growing Traffic"],
  );
  assert.deepEqual(
    L.steps[1].scene.moments.map((m) => m.label),
    ["1 · One Machine", "2 · Separate DB", "3 · Add Cache", "4 · Add Queue", "5 · Add Backup"],
  );
  assert.deepEqual(
    L.steps[2].scene.moments.map((m) => m.label),
    ["1 · Scope", "2 · Estimate", "3 · Read vs Write", "4 · Speed & Cache", "5 · Failures"],
  );
  assert.deepEqual(
    L.steps[3].scene.moments.map((m) => m.label),
    ["1 · User Clicks", "2 · Edge & LB", "3 · Server & Cache", "4 · Saved & Reply"],
  );
  assert.deepEqual(
    L.steps[4].scene.moments.map((m) => m.label),
    ["1 · Day-1 Startup", "2 · Viral App", "3 · Bank App", "4 · Video App"],
  );
  assert.deepEqual(
    L.steps[5].scene.moments.map((m) => m.label),
    ["Full flow", "Q1 · Start", "Q2 · Scale", "Q3 · Bottleneck", "Q4 · Failures"],
  );
});

ok("Steps 2–4 include flowOverview with chain[] and >= 4 items", () => {
  for (const idx of [1, 2, 3]) {
    const fo = L.steps[idx].flowOverview;
    assert.ok(fo, `step ${idx + 1} missing flowOverview`);
    assert.ok(Array.isArray(fo.chain) && fo.chain.length >= 4, `step ${idx + 1} flowOverview.chain >= 4`);
    assert.ok(Array.isArray(fo.items) && fo.items.length >= 4, `step ${idx + 1} flowOverview.items >= 4`);
  }
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks, valid rpPill tones, Think of it like… + full forms", () => {
  const fullJson = all(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene.moments) {
      assert.equal(m.html, true, `${s.short}/${m.label} html should be true`);
      assert.ok(!m.text.includes("`"), `literal backtick in ${s.short}/${m.label}`);
      assert.ok(m.text.includes("rp-pill"), `missing rpPill in ${s.short}/${m.label}`);
      assert.ok(m.text.includes("rp-flow"), `missing rpFlow in ${s.short}/${m.label}`);
      assert.ok(m.text.includes("Think of it like…"), `missing analogy in ${s.short}/${m.label}`);
    }
  }
  for (const fullForm of [
    "DB (Database)",
    "LB (Load Balancer)",
    "CDN (Content Delivery Network)",
    "DNS (Domain Name System)",
    "QPS (Queries Per Second)",
    "SLA (Service Level Agreement)",
    "SPOF (Single Point of Failure)",
  ]) {
    assert.ok(fullJson.includes(fullForm), `missing full form: ${fullForm}`);
  }
});

ok("preserved INTRO_SD_DEMO retains nodes, links, metricsSpec, and step with queues and meters for engines/src/prepflow-diagram.tsx", () => {
  assert.equal(DEMO.slug, "intro-system-design");
  assert.ok(DEMO.nodes.length >= 10, "expected isometric nodes in DEMO");
  assert.ok(DEMO.links.length >= 15, "expected isometric links in DEMO");
  assert.ok(DEMO.metricsSpec.length >= 4, "expected metricsSpec in DEMO");
  const hasQueuesAndMeters = DEMO.steps.some((s) => s.queues && s.meters);
  assert.ok(hasQueuesAndMeters, "expected a step with both queues and meters in INTRO_SD_DEMO");
});

console.log(`${n} checks passed`);
