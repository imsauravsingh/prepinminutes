// Checks for the core-concepts-first Load Balancers lesson (6-step gold standard)
// + preserved LOAD_BALANCERS_DEMO export for PrepFlow & TryIt engines.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/load-balancers-traffic.check.mjs
import assert from "node:assert/strict";
import { loadBalancersLesson as L, LOAD_BALANCERS_DEMO as DEMO } from "./load-balancers-traffic.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const all = (x) => JSON.stringify(x);

ok("lesson metadata preserves slug, title, level, minutes, and sets noLegend: true", () => {
  assert.equal(L.slug, "load-balancers-traffic");
  assert.equal(L.title, "Load Balancers");
  assert.equal(L.level, "Beginner");
  assert.equal(L.minutes, 15);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 5);
});

ok("6 core-concepts-first steps (23 moments) with exact shorts, tags, scene kinds, and moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    { short: "Two Jobs", tag: "PROBLEM", kind: "lbal-pillars", moments: 2 },
    { short: "Routing Rules", tag: "TECHNIQUE", kind: "lbal-algos", moments: 4 },
    { short: "Sessions", tag: "TECHNIQUE", kind: "lbal-stateless", moments: 4 },
    { short: "Health & Backup", tag: "TECHNIQUE", kind: "lbal-health", moments: 4 },
    { short: "Choose", tag: "SOLUTION", kind: "lbal-choose", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "lbal-interview", moments: 5 },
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

  assert.equal(totalMoments, 23, "total moments should be 23");

  assert.deepEqual(
    L.steps[0].scene.moments.map((m) => m.label),
    ["1 · Split Traffic", "2 · Health Checks"],
  );
  assert.deepEqual(
    L.steps[1].scene.moments.map((m) => m.label),
    ["1 · Round Robin", "2 · Weighted", "3 · Least Conn.", "4 · IP Hash"],
  );
  assert.deepEqual(
    L.steps[2].scene.moments.map((m) => m.label),
    ["1 · Logged Out Trap", "2 · Sticky Sessions", "3 · Shared Store", "4 · Stateless Servers"],
  );
  assert.deepEqual(
    L.steps[3].scene.moments.map((m) => m.label),
    ["1 · Heartbeat Ping", "2 · Server Crashes", "3 · Safe Drain", "4 · Backup LB"],
  );
  assert.deepEqual(
    L.steps[4].scene.moments.map((m) => m.label),
    ["1 · Equal API", "2 · Heavy Exports", "3 · Live Chat", "4 · Global App"],
  );
  assert.deepEqual(
    L.steps[5].scene.moments.map((m) => m.label),
    ["Full flow", "Q1 · Algorithms", "Q2 · Sticky vs Shared", "Q3 · Health Failover", "Q4 · LB Backup"],
  );
});

ok("Steps 2–4 include flowOverview with chain strips and >= 4 items", () => {
  for (const idx of [1, 2, 3]) {
    const fo = L.steps[idx].flowOverview;
    assert.ok(fo, `step ${idx + 1} flowOverview`);
    assert.ok(Array.isArray(fo.chain) && fo.chain.length >= 4, `step ${idx + 1} flowOverview.chain >= 4`);
    assert.ok(Array.isArray(fo.items) && fo.items.length >= 4, `step ${idx + 1} flowOverview.items >= 4`);
  }
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks, valid rpPill tones, Think of it like… in every moment", () => {
  const fullJson = all(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/`/.test(fullJson), "found literal backtick in lesson JSON");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");

  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    for (const m of s.scene.moments) {
      assert.equal(m.html, true, `${s.short} -> ${m.label} html should be true`);
      assert.ok(m.text.includes('class="rp-pill"'), `${s.short} -> ${m.label} missing rpPill`);
      assert.ok(m.text.includes('class="rp-flow"'), `${s.short} -> ${m.label} missing rpFlow`);
      assert.ok(m.text.includes("Think of it like…"), `${s.short} -> ${m.label} missing Think of it like…`);
    }
  }
});

ok("full forms are spelled out for all core acronyms", () => {
  const fullJson = all(L);
  for (const fullForm of [
    "LB (Load Balancer)",
    "IP (Internet Protocol)",
    "SPOF (Single Point Of Failure)",
    "TLS (Transport Layer Security)",
    "TCP (Transmission Control Protocol)",
    "HTTP (Hypertext Transfer Protocol)",
    "DNS (Domain Name System)",
  ]) {
    assert.ok(fullJson.includes(fullForm), `missing full form: ${fullForm}`);
  }
});

ok("LOAD_BALANCERS_DEMO preserves nodes, links, config, metricsSpec, and engine-required steps", () => {
  assert.equal(DEMO.slug, "load-balancers-traffic");
  assert.ok(DEMO.nodes.length >= 9, "DEMO nodes preserved");
  assert.ok(DEMO.links.length >= 13, "DEMO links preserved");
  assert.equal(DEMO.config?.rules, "load-balancers");
  assert.ok((DEMO.config?.controls?.length ?? 0) >= 6, "DEMO controls preserved");
  assert.equal(DEMO.metricsSpec.length, 4, "DEMO metricsSpec preserved");

  // Matches engines/src/prepflow-diagram.tsx predicates
  assert.ok(DEMO.steps.some((s) => (s.flows?.length ?? 0) > 0), "DEMO has flows");
  assert.ok(
    DEMO.steps.some((s) => Object.values(s.state ?? {}).includes("busy")),
    "DEMO has busy state",
  );
  assert.ok(
    DEMO.steps.some((s) => Object.values(s.state ?? {}).includes("down")),
    "DEMO has down state",
  );

  // Matches engines/src/try-it.tsx predicate
  assert.ok(
    DEMO.steps.some((s) => Boolean(s.config?.try)),
    "DEMO has config.try steps",
  );
});

console.log(`\n${n} checks passed.`);
