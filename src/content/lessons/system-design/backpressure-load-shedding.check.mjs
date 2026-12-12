// Checks for the backpressure lesson: engines, label limits, overload maths, bounded queue, live sim counters, retry storm and recap.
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
const words = (t) => t.trim().split(/\s+/).length;
const num = (s) => parseFloat(s);

ok("8 steps in the owner's pattern, RECAP last, no scene tab, no diagram nodes", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "chapters",
    "exchanges+board:columns",
    "exchanges+explain",
    "prepsim:live",
    "prepsim:trace",
    "compare",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
  assert.equal(L.level, "Intermediate");
  for (const s of L.steps) {
    assert.ok(!s.sceneTab && s.show.length === 0);
    assert.ok(s.text.length >= 1 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 1100, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
});
ok("unbounded trace: queue = 50 x t, wait = queue / 100, goodput 0 from 9 s", () => {
  assert.equal(U.frames.length, 7);
  const rate = M.arrival - M.service;
  for (const f of U.frames) {
    const t = num(f.vars.t);
    assert.equal(num(f.vars.queue), rate * t);
    assert.equal(num(f.vars.wait), (rate * t) / M.service);
    // the request served at time t arrived at a = t / 1.5 and waited 0.5 x a... = rate*a/service
    const a = t / (M.arrival / M.service);
    const servedWait = (rate * a) / M.service;
    assert.equal(num(f.vars.good) === 0, servedWait >= M.timeoutS - 1e-9, `t=${t}`);
  }
  assert.equal(num(U.frames[0].vars.queue), 0);
  assert.equal(num(U.frames[5].vars.t), 9);
  assert.equal(num(U.frames[3].vars.queue), 300);
  assert.equal(num(U.frames[3].vars.wait), 3);
  assert.equal(num(U.frames[6].vars.queue), 500);
  assert.match(U.frames[5].note, /busy/);
  assert.match(L.steps[1].text.join(" "), /9 s/);
});
ok("bounded trace: cap 200 gives 2.0 s and 50/s refused; cap 400 gives 4.0 s past the timeout", () => {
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
ok("columns board: 4 rows x 3 columns, short cells, reveal", () => {
  const b = L.steps[2].board;
  assert.deepEqual(
    b.columns.map((c) => c.label),
    ["Policy", "Helps", "Costs"],
  );
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 4);
  for (const c of b.cards) assert.ok(words(c.text) <= 8, c.text);
  assert.equal(b.compare.rows.length, 4);
  assert.ok(b.compare.reveal && /LIFO/.test(JSON.stringify(b)) && /2\.0 s/.test(JSON.stringify(b)));
});
ok("backpressure cards: buffer, credits, TCP window and prefetch, open internet", () => {
  const e = L.steps[3].explain;
  assert.equal(e.length, 4);
  const all = JSON.stringify(e);
  for (const k of ["bounded buffer", "credits", "TCP", "prefetch", "503"])
    assert.match(all.toLowerCase(), new RegExp(k.toLowerCase()));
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
ok("live sim: 150 = 60 + 40 + 50; off all late; shedding 100 served, 33.3% rejected; kill switch 0 rejected", () => {
  assert.equal(M.checkout + M.browse + M.recs, M.arrival);
  const off = stat();
  assert.equal(off.tot, 150);
  assert.equal(off.late, 100);
  assert.equal(off.avg, 5000);
  assert.ok(off.avg / 1000 > M.timeoutS);
  assert.equal(500 / M.service, 5);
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
  const txt = L.steps[4].text.join(" ") + JSON.stringify(S.switches);
  assert.match(txt, /33\.3%/);
  assert.match(txt, /40% headroom/);
  assert.match(txt, /5,000 ms/);
  assert.match(txt, /Retry-After/);
  assert.match(txt, /queue wait or utilisation/);
  for (const c of S.counters) assert.ok(L.steps[4].text.join(" ").length > 0 && c.label);
  for (const sw of S.switches) assert.ok(L.steps[4].text.join(" ").includes(sw.label), sw.label);
});
ok("retry storm trace: 80 + 80 = 160 > 100 stays down; fixes bring load to 80", () => {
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
  assert.match(L.steps[5].text.join(" "), /7 frames/);
  assert.match(L.steps[5].text.join(" "), /press the arrow/i);
  assert.match(L.steps[1].simChapters[0].instruction, /7 frames/);
  assert.match(L.steps[1].simChapters[1].instruction, /6 frames/);
});
ok("sim specs pass validateSim", () => {
  for (const s of [U, B, S, T]) assert.deepEqual(validateSim(s), []);
});
ok("compare: 4 distinct cases; recap names the load test and next topics by title", () => {
  const c = L.steps[6].compare.cases;
  assert.equal(c.length, 4);
  assert.equal(new Set(c.map((x) => x.title)).size, 4);
  for (const x of c) if (x.exchange) assert.ok(x.exchange.messages);
  const r = L.steps[7];
  assert.deepEqual(
    r.explain.map((x) => x.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  const all = JSON.stringify(r);
  assert.match(all, /1\.5x capacity/);
  assert.match(all, /checkout goodput stays at 100%/);
  assert.match(all, /Auto Scaling & Elasticity/);
  assert.match(all, /Observability: Logging, Metrics & Distributed Tracing/);
  assert.equal(r.exchanges.length, 3);
  assert.ok(r.exchanges[0].wide);
});
ok("overview: 4 options, 4 stages, one comparison with 2 cases", () => {
  const o = L.steps[0].overview;
  assert.equal(o.options.length, 4);
  assert.equal(o.stages.length, 4);
  assert.equal(o.comparisons[0].cases.length, 2);
  assert.ok(L.steps.every((s) => s.learned <= L.learn.length));
});
console.log(`${n} checks passed`);
