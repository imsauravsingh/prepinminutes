// Checks for the core-concepts-first Auto Scaling & Elasticity lesson (6-step gold standard)
// + preserved simulation, constants, and engine-demo exports.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/auto-scaling-elasticity.check.mjs
import assert from "node:assert/strict";
import {
  autoScalingLesson as L,
  AUTO_SCALING_DEMO as DEMO,
  COST,
  FORMULA as F,
  LAG,
  FLAP,
  CONN,
  NO_HEADROOM_SIM as A,
  HEADROOM_SIM as B,
  FLAP_SIM as P,
} from "./auto-scaling-elasticity.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const desired = (cur, metric, target) => Math.ceil(Math.round(cur * metric * 1e6) / Math.round(target * 1e6));
const all = (x) => JSON.stringify(x);

ok("lesson metadata preserves slug, title, level, minutes, and sets noLegend: true", () => {
  assert.equal(L.slug, "auto-scaling-elasticity");
  assert.equal(L.title, "Auto Scaling & Elasticity");
  assert.equal(L.level, "Intermediate");
  assert.equal(L.minutes, 12);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 5);
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    { short: "3 Pillars", tag: "PROBLEM", kind: "scale-pillars", moments: 3 },
    { short: "Scaling Formula", tag: "TECHNIQUE", kind: "scale-formula", moments: 4 },
    { short: "Lag & Flapping", tag: "TECHNIQUE", kind: "scale-lag", moments: 4 },
    { short: "Limits & Drain", tag: "TECHNIQUE", kind: "scale-limits", moments: 4 },
    { short: "Choose", tag: "SOLUTION", kind: "scale-choose", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "scale-interview", moments: 5 },
  ];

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
  });

  assert.deepEqual(
    L.steps[0].scene.moments.map((m) => m.label),
    ["1 · Elastic vs Fixed", "2 · Formula & Lag", "3 · Limits & Safety"],
  );
  assert.deepEqual(
    L.steps[1].scene.moments.map((m) => m.label),
    ["1 · Fixed vs Elastic", "2 · Desired Formula", "3 · Pick Right Metric", "4 · Scheduled vs Reactive"],
  );
  assert.deepEqual(
    L.steps[2].scene.moments.map((m) => m.label),
    ["1 · 210 s Scale-Up Lag", "2 · Headroom (50%)", "3 · Flapping Thrash", "4 · Scale In Slowly"],
  );
  assert.deepEqual(
    L.steps[3].scene.moments.map((m) => m.label),
    ["1 · DB Pool Ceiling", "2 · Pooler Fix", "3 · Graceful Drain", "4 · Pod vs Node Scale"],
  );
  assert.deepEqual(
    L.steps[4].scene.moments.map((m) => m.label),
    ["1 · Flash sale (20:00)", "2 · Order worker backlog", "3 · Random traffic spike", "4 · DB-bound API"],
  );
  assert.deepEqual(
    L.steps[5].scene.moments.map((m) => m.label),
    ["Full flow", "Q1 · Formula & Metric", "Q2 · Why Headroom", "Q3 · Stop Flapping", "Q4 · DB Cap & Drain"],
  );
});

ok("Steps 2–4 include flowOverview with exact chain strips", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, [
    "Measure load",
    "Compute desired pods",
    "Check 0.1 tolerance",
    "Schedule known peaks",
  ]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, [
    "Keep 50% headroom",
    "Absorb 210 s lag",
    "Scale out fast",
    "5 min window scale-in",
  ]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, [
    "Check DB conn cap",
    "Add pooler / max cap",
    "Drain in-flight calls",
    "Scale nodes if full",
  ]);
  for (const idx of [1, 2, 3]) {
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks, valid rpPill tones, Think of it like… analogies", () => {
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
      assert.ok(m.text.includes("Think of it like…"), `missing analogy in ${s.short}/${m.label}`);
    }
  }
  const lower = fullJson.toLowerCase();
  for (const term of [
    "elasticity",
    "hysteresis",
    "cooldown",
    "tolerance",
    "headroom",
    "connection pooler",
    "graceful drain",
    "cold start",
  ]) {
    assert.ok(lower.includes(term), `missing plain-English term: ${term}`);
  }
});

ok("exact auto scaling numbers preserved in lesson copy", () => {
  const full = all(L);
  for (const token of [
    "480 instance-hours",
    "128 instance-hours",
    "73% less",
    "ceil(current × metric / target)",
    "0.1 tolerance",
    "15",
    "12",
    "210 s",
    "16,800",
    "0 lost",
    "50%",
    "700",
    "500",
    "12 ↔ 9",
    "5 min",
    "min 4, max 14",
    "200",
    "150",
    "max 14",
    "pool 7",
    "300",
    "29",
  ]) {
    assert.ok(full.includes(token), `missing key token: ${token}`);
  }
});

ok("preserved AUTO_SCALING_DEMO has full metadata and topology exchange diagrams for engines/src/exchange.tsx", () => {
  assert.equal(DEMO.slug, "auto-scaling-elasticity");
  assert.equal(DEMO.title, "Auto Scaling & Elasticity");
  assert.equal(DEMO.level, "Intermediate");
  assert.equal(DEMO.minutes, 12);
  assert.ok(DEMO.metricsSpec.length >= 3 && DEMO.learn.length >= 5);
  const topoSteps = DEMO.steps.filter((s) => s.exchanges?.some((e) => e.topology));
  assert.ok(topoSteps.length >= 3, "expected loop, conn, and recap topology steps in DEMO");
  assert.ok(DEMO.steps.some((s) => s.exchanges?.some((e) => e.name === "The control loop" && e.topology)));
  assert.ok(DEMO.steps.some((s) => s.exchanges?.some((e) => e.name === "Database connections" && e.topology)));
  assert.ok(DEMO.steps.some((s) => s.exchanges?.some((e) => e.wide && e.topology)));
});

ok("preserved COST math: 480 vs 128 instance-hours, 73% less", () => {
  const fixed = COST.peak * COST.hours;
  const elastic = COST.normal * (COST.hours - COST.peakHours) + COST.peak * COST.peakHours;
  assert.equal(fixed, 480);
  assert.equal(elastic, 128);
  assert.equal(Math.round((1 - elastic / fixed) * 100), 73);
});

ok("preserved FORMULA math: 15, 12, 12, tolerance case 1.05 no change", () => {
  assert.equal(desired(F.cpu.current, F.cpu.metric, F.cpu.target), 15);
  assert.equal(desired(F.rps.current, F.rps.metric, F.rps.target), 12);
  assert.equal(desired(F.backlog.current, F.backlog.metric, F.backlog.target), 12);
  const ratio = F.near.metric / F.near.target;
  assert.equal(ratio.toFixed(2), "1.05");
  assert.ok(Math.abs(ratio - 1) <= F.tolerance);
  assert.ok(Math.abs(F.cpu.metric / F.cpu.target - 1) > F.tolerance);
});

ok("preserved LAG & headroom sims: 210 s, 80 (16.7%), 16,800 lost vs 0 lost", () => {
  assert.equal(LAG.metric + LAG.decision + LAG.boot + LAG.warm, 210);
  const cap1 = 4 * LAG.cap;
  const lost = LAG.after - cap1;
  assert.equal(cap1, 400);
  assert.equal(lost, 80);
  assert.equal(((lost / LAG.after) * 100).toFixed(1), "16.7");
  assert.equal(lost * 210, 16800);
  assert.equal(desired(4, 100, 60), 7);
  assert.equal(Math.ceil(LAG.after / (0.6 * LAG.cap)), 8);
  assert.equal(LAG.before / (5 * LAG.cap), 0.48);
  assert.equal(LAG.after / (5 * LAG.cap), 0.96);
  assert.equal(desired(5, 96, 50), 10);
  assert.equal(A.frames.length, 7);
  assert.equal(B.frames.length, 4);
  assert.equal(A.frames[1].vars.lost, "80 (16.7%)");
  assert.ok(B.frames.every((f) => f.vars.lost === "0"));
});

ok("preserved FLAP_SIM & CONN math: 12↔9, 5 min window, 200 > 150, max 14 = 140", () => {
  const [hi, lo] = FLAP.loads;
  assert.equal(Math.ceil(hi / FLAP.target), 12);
  assert.equal(Math.ceil(lo / FLAP.target), 9);
  assert.equal(P.frames.length, 10);
  assert.deepEqual(
    P.frames.slice(0, 4).map((f) => f.vars.pods),
    ["12", "9", "9 (+3 booting)", "9"],
  );
  assert.deepEqual(
    P.frames.slice(4, 8).map((f) => f.vars.pods),
    ["12", "12", "12", "12"],
  );
  assert.ok(FLAP.stepMin * 2 < FLAP.windowMin);
  const [a, b, c] = CONN.maxes.map((m) => m * CONN.pool);
  assert.deepEqual([a, b, c], [200, 150, 140]);
  assert.equal(Math.floor((CONN.limit - 1) / CONN.pool), 14);
  assert.equal(20 * 7, 140);
  assert.equal(Math.floor((300 - 1) / CONN.pool), 29);
});

ok("every preserved sim passes validateSim", () => {
  for (const s of [A, B, P]) {
    const r = validateSim(s);
    assert.deepEqual(r, [], JSON.stringify(r));
  }
});

console.log(`${n} checks passed`);
