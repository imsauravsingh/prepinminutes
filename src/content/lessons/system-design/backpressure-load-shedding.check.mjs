// Checks for the core-concepts-first Backpressure, Load Shedding & Graceful Degradation lesson (6-step gold standard) + all preserved exports & sims.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/backpressure-load-shedding.check.mjs
import assert from "node:assert/strict";
import {
  backpressureLoadSheddingLesson as L,
  MODEL as M,
  UNBOUNDED_SIM as U,
  BOUNDED_SIM as B,
  SHED_SIM as S,
  STORM_SIM as T,
} from "./backpressure-load-shedding.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const num = (s) => parseFloat(s);

ok("lesson metadata preserves slug, title, level, minutes, and sets noLegend: true", () => {
  assert.equal(L.slug, "backpressure-load-shedding");
  assert.equal(L.title, "Backpressure, Load Shedding & Graceful Degradation");
  assert.equal(L.level, "Intermediate");
  assert.equal(L.minutes, 14);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and moment counts", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    { short: "3 Pillars", tag: "PROBLEM", kind: "backpressure-pillars", moments: 3 },
    { short: "Queue Limits", tag: "TECHNIQUE", kind: "backpressure-queues", moments: 4 },
    { short: "Backpressure", tag: "TECHNIQUE", kind: "backpressure-signal", moments: 4 },
    { short: "Shed & Degrade", tag: "TECHNIQUE", kind: "backpressure-shed", moments: 4 },
    { short: "Choose", tag: "SOLUTION", kind: "backpressure-choose", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "backpressure-interview", moments: 5 },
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
    ["1 · Bounded Queues", "2 · Backpressure", "3 · Load Shedding"],
  );
  assert.deepEqual(
    L.steps[1].scene.moments.map((m) => m.label),
    ["1 · Unbounded Flood", "2 · Bounded (Cap 200)", "3 · Drop Policies", "4 · LIFO (Fresh First)"],
  );
  assert.deepEqual(
    L.steps[2].scene.moments.map((m) => m.label),
    ["1 · Bounded Buffer", "2 · Pull / Credits", "3 · TCP Window", "4 · Controlled vs Public"],
  );
  assert.deepEqual(
    L.steps[3].scene.moments.map((m) => m.label),
    ["1 · Priority Tiers", "2 · Kill Switch", "3 · Stale Fallback", "4 · Retry Storm Fix"],
  );
  assert.deepEqual(
    L.steps[4].scene.moments.map((m) => m.label),
    ["1 · Checkout overload", "2 · Recs slow", "3 · Export batch flood", "4 · Public API spike"],
  );
  assert.deepEqual(
    L.steps[5].scene.moments.map((m) => m.label),
    ["Full flow", "Q1 · Backpressure vs Shed", "Q2 · Why Bound Queues", "Q3 · Retry Storms", "Q4 · Graceful Degrade"],
  );
});

ok("Steps 2–4 include flowOverview with exact chain strips", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, ["150/s hits 100/s", "Cap queue at 200", "Drop stale / excess", "Keep goodput 100%"]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, ["Buffer fills", "Send pause / credits", "Sender slows", "Edge sheds public"]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, ["Spot wait spike", "Shed low priority", "Flip kill switch", "Serve stale + calm retries"]);
  for (const idx of [1, 2, 3]) {
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("clean copy hygiene: no '3D' jargon, no backticks in HTML, valid rpPill tones, Think of it like analogies, empty show/metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene?.moments ?? []) {
      assert.ok(m.html, `${s.short} -> ${m.label} html should be true`);
      assert.ok(!m.text.includes("`"), `literal backtick in ${s.short} -> ${m.label}`);
      assert.ok(m.text.includes("Think of it like…"), `missing analogy in ${s.short} -> ${m.label}`);
    }
  }
});

ok("key domain numbers & plain-English terms preserved in lesson copy", () => {
  const full = JSON.stringify(L.steps);
  for (const needle of [
    "150/s",
    "100/s",
    "3 s",
    "9 s",
    "0/s",
    "200",
    "2.0 s",
    "50/s",
    "400",
    "4.0 s",
    "1,000",
    "100 rows",
    "10 credits",
    "prefetch",
    "TCP receive window",
    "33.3%",
    "20 ms",
    "207 ms",
    "60 ms",
    "174 ms",
    "40% headroom",
    "80 + 80 = 160/s",
    "1.5×",
    "goodput",
    "LIFO",
    "FIFO",
    "metastable",
    "503 Retry-After",
    "Auto Scaling & Elasticity",
    "Observability: Logging, Metrics & Distributed Tracing",
  ]) {
    assert.ok(full.includes(needle), `missing key number/term in lesson copy: ${needle}`);
  }
});

ok("preserved UNBOUNDED_SIM: queue = 50 x t, wait = queue / 100, goodput 0 from 9 s", () => {
  assert.equal(U.frames.length, 7);
  const rate = M.arrival - M.service;
  for (const f of U.frames) {
    const t = num(f.vars.t);
    assert.equal(num(f.vars.queue), rate * t);
    assert.equal(num(f.vars.wait), (rate * t) / M.service);
    const a = t / (M.arrival / M.service);
    const servedWait = (rate * a) / M.service;
    assert.equal(num(f.vars.good) === 0, servedWait >= M.timeoutS - 1e-9, `t=${t}`);
  }
  assert.equal(num(U.frames[0].vars.queue), 0);
  assert.equal(num(U.frames[5].vars.t), 9);
  assert.equal(num(U.frames[3].vars.queue), 300);
  assert.equal(num(U.frames[3].vars.wait), 3);
  assert.equal(num(U.frames[6].vars.queue), 500);
});

ok("preserved BOUNDED_SIM: cap 200 gives 2.0 s and 50/s refused; cap 400 gives 4.0 s past timeout", () => {
  assert.equal(B.frames.length, 6);
  assert.equal(M.cap / M.service, 2);
  assert.ok(M.cap / M.service < M.timeoutS && M.bigCap / M.service > M.timeoutS);
  const last = B.frames.at(-1).vars;
  assert.equal(num(last.queue), M.bigCap);
  assert.equal(num(last.wait), M.bigCap / M.service);
  assert.equal(num(B.frames[3].vars.rej), M.arrival - M.service);
  assert.equal(num(B.frames[4].vars.wait), 2);
  assert.equal(num(B.frames[4].vars.good), M.service);
  for (const f of B.frames.slice(0, 5)) assert.ok(num(f.vars.queue) <= M.cap);
});

const w = (sw) => ({ ...Object.fromEntries(S.paths.map((p) => [p.id, p.weight])), ...(sw?.weights ?? {}) });
const m = (sw) => ({ ...Object.fromEntries(S.paths.map((p) => [p.id, p.ms])), ...(sw?.ms ?? {}) });
const stat = (sw) => {
  const ww = w(sw);
  const mm = m(sw);
  const tot = Object.values(ww).reduce((a, b) => a + b, 0);
  const avg = S.paths.reduce((a, p) => a + ww[p.id] * mm[p.id], 0) / tot;
  const pct = (id) => (ww[id] / tot) * 100;
  return { tot, avg, ww, late: pct("late"), rej: pct("rejected"), stale: pct("stale") };
};

ok("preserved SHED_SIM: 150 = 60 + 40 + 50; off all late; shedding 100 served, 33.3% rejected; kill switch 0 rejected; degrade 174 ms & 40% headroom", () => {
  assert.equal(M.checkout + M.browse + M.recs, M.arrival);
  const off = stat();
  assert.equal(off.tot, 150);
  assert.equal(off.late, 100);
  assert.equal(off.avg, 5000);
  const shed = stat(S.switches.find((x) => x.id === "shed"));
  assert.equal(shed.tot, 150);
  assert.equal(shed.ww.checkout + shed.ww.browse, M.service);
  assert.equal(shed.ww.rejected, M.recs);
  assert.equal(shed.rej.toFixed(1), "33.3");
  assert.equal(shed.late, 0);
  assert.equal(Math.round(shed.avg), 207);
  const kill = stat(S.switches.find((x) => x.id === "kill"));
  assert.equal(kill.tot, 100);
  assert.equal(kill.rej, 0);
  assert.equal(kill.avg, 300);
  const deg = stat(S.switches.find((x) => x.id === "degrade"));
  assert.equal(deg.tot, 100);
  assert.equal(deg.stale, 40);
  assert.equal(Math.round(deg.avg), 174);
  assert.equal(100 - deg.tot * 0.6, 40);
});

ok("preserved STORM_SIM: 80 + 80 = 160 > 100 stays down; fixes bring load to 80", () => {
  assert.equal(T.frames.length, 7);
  assert.equal(M.freshAfterSale + M.retries, 160);
  assert.ok(160 > M.service);
  for (const f of T.frames) {
    assert.equal(num(f.vars.fresh) + num(f.vars.retry), num(f.vars.total));
  }
  assert.equal(num(T.frames[1].vars.total), 160);
  assert.match(T.frames[2].note, /60 a second/);
  assert.ok(num(T.frames[3].vars.total) < M.service);
  assert.match(JSON.stringify(T.frames), /jitter/);
});

ok("all 4 preserved sim specs pass validateSim", () => {
  for (const s of [U, B, S, T]) assert.deepEqual(validateSim(s), []);
});

console.log(`${n} checks passed`);
