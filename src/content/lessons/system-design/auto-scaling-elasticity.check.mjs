// Checks for the auto scaling lesson: engines, text sizes, and the maths behind every number in the text and the traces.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/auto-scaling-elasticity.check.mjs
import assert from "node:assert/strict";
import {
  autoScalingLesson as L,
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

const ok = (name, fn) => {
  fn();
  console.log("ok -", name);
};
const engine = (s) =>
  [
    s.overview && "overview",
    s.exchanges && "exchanges",
    s.explain && "explain",
    s.compare && "compare",
    s.simChapters && "chapters",
    s.board && `board:${s.board.mode}`,
    s.sim && `prepsim:${s.sim.kind}`,
  ]
    .filter(Boolean)
    .join("+") || "diagram";
const plain = (t) => t.replace(/<[^>]+>/g, "");
const desired = (cur, metric, target) => Math.ceil(Math.round(cur * metric * 1e6) / Math.round(target * 1e6));
const text = (s) => plain(s.text.join(" "));
const all = JSON.stringify(L);

ok("8 steps in the owner's pattern, RECAP last, no sceneTab", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "exchanges+board:columns",
    "exchanges+explain",
    "chapters",
    "prepsim:trace",
    "exchanges+explain",
    "compare",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
  assert.equal(L.level, "Intermediate");
  assert.ok(!all.includes("sceneTab"));
  for (const s of L.steps) {
    assert.ok(s.text.length >= 1 && s.text.length <= 4);
    assert.ok(text(s).length <= 1100, `${s.title} ${text(s).length}`);
  }
});
ok("O1 instance-hours: 480 vs 128, 73% less", () => {
  const fixed = COST.peak * COST.hours;
  const elastic = COST.normal * (COST.hours - COST.peakHours) + COST.peak * COST.peakHours;
  assert.equal(fixed, 480);
  assert.equal(elastic, 128);
  assert.equal(Math.round((1 - elastic / fixed) * 100), 73);
  assert.ok(all.includes("480 instance-hours") && all.includes("128 instance-hours") && all.includes("73% less"));
});
ok("O2 formula: 15, 12, 12, tolerance case no change", () => {
  assert.equal(desired(F.cpu.current, F.cpu.metric, F.cpu.target), 15);
  assert.equal(desired(F.rps.current, F.rps.metric, F.rps.target), 12);
  assert.equal(desired(F.backlog.current, F.backlog.metric, F.backlog.target), 12);
  const ratio = F.near.metric / F.near.target;
  assert.equal(ratio.toFixed(2), "1.05");
  assert.ok(Math.abs(ratio - 1) <= F.tolerance);
  assert.ok(Math.abs(F.cpu.metric / F.cpu.target - 1) > F.tolerance);
  const cards = L.steps[2].explain.map((c) => c.reasoning).join(" ");
  assert.ok(cards.includes("ceil(10 x 90 / 60) = ceil(15.0) = 15") && cards.includes("ceil(4 x 300 / 100) = 12"));
  assert.equal(L.steps[2].explain.length, 4);
});
ok("O3 lag 210 s, unserved 80 (16.7%), 16,800 requests, desired 7 then 8", () => {
  assert.equal(LAG.metric + LAG.decision + LAG.boot + LAG.warm, 210);
  const cap1 = 4 * LAG.cap;
  const lost = LAG.after - cap1;
  assert.equal(cap1, 400);
  assert.equal(lost, 80);
  assert.equal(((lost / LAG.after) * 100).toFixed(1), "16.7");
  assert.equal(lost * 210, 16800);
  assert.equal(LAG.before / cap1, 0.6);
  // CPU is capped at 100%, so the first decision undershoots.
  assert.equal(desired(4, 100, 60), 7);
  assert.equal(Math.ceil(LAG.after / (0.6 * LAG.cap)), 8);
  const u7 = (LAG.after / (7 * LAG.cap)) * 100;
  assert.equal(u7.toFixed(1), "68.6");
  assert.ok(u7 / 60 - 1 > F.tolerance);
  assert.equal(Math.ceil((7 * LAG.after) / (7 * LAG.cap * 0.6)), 8);
  // Headroom: target 50%, 5 instances
  assert.equal(LAG.before / (5 * LAG.cap), 0.48);
  assert.equal(LAG.after / (5 * LAG.cap), 0.96);
  assert.ok(LAG.after <= 5 * LAG.cap);
  assert.equal(desired(5, 96, 50), 10);
  assert.equal(LAG.after / (10 * LAG.cap), 0.48);
  assert.equal(A.frames.length, 7);
  assert.equal(B.frames.length, 4);
  assert.equal(A.frames[1].vars.lost, "80 (16.7%)");
  assert.equal(A.frames[0].vars.load, "240");
  assert.equal(A.frames[1].vars.load, "480");
  assert.ok(B.frames.every((f) => f.vars.lost === "0"));
  assert.ok(/7 frames/.test(L.steps[3].simChapters[0].instruction) && /4 frames/.test(L.steps[3].simChapters[1].instruction));
  for (const c of L.steps[3].simChapters) assert.deepEqual(validateSim(c.sim), []);
});
ok("O4 trace sim valid", () => assert.deepEqual(validateSim(P), []));
ok("O4 flapping: 12 and 9, window holds 12", () => {
  const [hi, lo] = FLAP.loads;
  assert.equal(Math.ceil(hi / FLAP.target), 12);
  assert.equal(Math.ceil(lo / FLAP.target), 9);
  assert.equal(P.frames.length, 10);
  assert.ok(/10 frames/.test(L.steps[4].text.join("")));
  assert.deepEqual(
    P.frames.slice(0, 4).map((f) => f.vars.pods),
    ["12", "9", "9 (+3 booting)", "9"],
  );
  assert.deepEqual(
    P.frames.slice(4, 8).map((f) => f.vars.pods),
    ["12", "12", "12", "12"],
  );
  assert.equal(Math.round(hi / 9), 78);
  assert.equal(135 === 90 + 45, true);
  // window: with 2 min steps every 5 min window holds a 12
  assert.ok(FLAP.stepMin * 2 < FLAP.windowMin);
});
ok("O5 connections: 200 > 150, 150 uses all, 14 gives 140", () => {
  const [a, b, c] = CONN.maxes.map((m) => m * CONN.pool);
  assert.deepEqual([a, b, c], [200, 150, 140]);
  assert.ok(a > CONN.limit && b === CONN.limit && c < CONN.limit);
  assert.equal(Math.floor((CONN.limit - 1) / CONN.pool), 14);
  assert.equal(20 * 7, 140);
  assert.ok(all.includes("20 x 7 = 140"));
  assert.ok(all.includes("min 4, max 14") && !all.includes("min 3"));
  assert.ok(all.includes("cooldown") && all.includes("ceil(8.0) = 8"));
  assert.ok(Math.ceil((7 * (480 / 700) * 100) / 60 - 1e-9) === 8);
  assert.ok(all.includes("29 (290)"));
  assert.equal(L.steps[5].explain.length, 4);
});
ok("O6 compare has 4 distinct scenarios with a message exchange only where given", () => {
  const cs = L.steps[6].compare.cases;
  assert.equal(cs.length, 4);
  assert.equal(new Set(cs.map((c) => c.title)).size, 4);
  for (const c of cs) assert.ok(c.signal && c.bestFit && c.rationale && c.reconsider);
  for (const c of cs) if (c.exchange) assert.ok(c.exchange.messages);
});
ok("recap order and exact next title; board columns have 3 rows each", () => {
  assert.deepEqual(
    L.steps.at(-1).explain.map((c) => c.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  assert.ok(all.includes("Next: Backpressure, Load Shedding & Graceful Degradation."));
  const b = L.steps[1].board;
  for (const col of b.columns) assert.equal(b.cards.filter((c) => c.col === col.id).length, b.compare.rows.length);
  assert.ok(L.steps[1].exchanges[0].takeaway && L.steps[7].exchanges[0].wide);
});
