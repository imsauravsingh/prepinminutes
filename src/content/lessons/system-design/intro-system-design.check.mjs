// Checks for the 2-page "Intro to System Design" lesson (Page 1: What Is It · Page 2: 87-topic Categorized Roadmap)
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

ok("lesson metadata matches 2-page contract (What Is It + Roadmap)", () => {
  assert.equal(L.slug, "intro-system-design");
  assert.equal(L.title, "Intro to System Design");
  assert.equal(L.level, "Beginner");
  assert.ok(L.minutes > 0 && L.minutes <= 5);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.equal(L.learn.length, 3);
});

ok("2 steps (9 moments total): What Is It (3) + Roadmap (6 categories = 87 topics)", () => {
  assert.equal(L.steps.length, 2);
  const expected = [
    { short: "What Is It", tag: "PROBLEM", kind: "intro-comic-what", moments: 3 },
    { short: "Roadmap", tag: "SOLUTION", kind: "intro-roadmap", moments: 6 },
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
  assert.equal(totalMoments, 9);

  assert.deepEqual(
    L.steps[0].scene.moments.map((m) => m.label),
    ["1 · 1 Friend", "2 · 500 Friends", "3 · The Big Idea"],
  );
  assert.deepEqual(
    L.steps[1].scene.moments.map((m) => m.label),
    ["01 · Foundations", "02 · Scaling & Cache", "03 · APIs & Data", "04 · Reliability", "05 · Distributed", "06 · Practice"],
  );
});

ok("Page 1 keeps zero premature technical terms; Page 2 has categorized roadmap with full forms", () => {
  const page1Json = all(L.steps[0]);
  for (const term of ["Load Balancer", "Database", "Cache", "Queue", "DNS", "HTTP", "TCP", "Kafka", "Sharding", "CAP"]) {
    assert.ok(!new RegExp(`\\b${term}\\b`, "i").test(page1Json), `Page 1 has premature term: ${term}`);
  }
  const page2Json = all(L.steps[1]);
  for (const fullForm of [
    "DNS (Domain Name System)",
    "TCP (Transmission Control Protocol)",
    "HTTP (HyperText Transfer Protocol)",
    "CDN (Content Delivery Network)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "CAP (Consistency, Availability, Partition Tolerance)",
    "SLA (Service Level Agreement)",
  ]) {
    assert.ok(page2Json.includes(fullForm), `Page 2 missing full form: ${fullForm}`);
  }
});

ok("no meta-labels (comic, fresher, plain English, jargon, starter guide) or literal backticks", () => {
  const cleaned = all(L).replace(/intro-comic-what/g, "");
  for (const meta of ["comic-book", "comic", "fresher", "plain english", "jargon", "starter guide", "Watch It Grow"]) {
    assert.ok(!new RegExp(`\\b${meta}\\b`, "i").test(cleaned), `found disallowed label: ${meta}`);
  }
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(cleaned), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    for (const m of s.scene.moments) {
      assert.equal(m.html, true, `${s.short}/${m.label} html should be true`);
      assert.ok(!m.text.includes("`"), `literal backtick in ${s.short}/${m.label}`);
      assert.ok(m.text.includes("rp-pill"), `missing rpPill in ${s.short}/${m.label}`);
      assert.ok(m.text.includes("rp-flow"), `missing rpFlow in ${s.short}/${m.label}`);
    }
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
