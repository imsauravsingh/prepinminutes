// Checks for the Latency vs Throughput lesson: the maths behind every number and its PrepSim specs.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/latency-vs-throughput.check.mjs
import assert from "node:assert/strict";
import { latencyThroughputLesson as L, BATCH_SIM } from "./latency-vs-throughput.ts";
import { validateSim } from "../../../components/sim/validate.ts";
import { kitchen, runCount, runWatch } from "../../../components/workflow/orderRules.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const num = (s) => Number(String(s).replace(/[^0-9.]/g, ""));
ok("overview: compare, latency and throughput parts; numbers follow one kitchen", () => {
  const parts = L.steps[0].overview.workflow;
  assert.deepEqual(
    parts.map((p) => p.scene.kind),
    ["race-wait", "order-watch", "order-count"],
  );
  const [cmp, watch, count] = parts.map((p) => p.scene);
  // moments: quiet 2 workers, rush 2 workers, rush 4 workers, the same again as the result
  const cases = [kitchen(2, 4, 2, 10), kitchen(2, 4, 2, 30), kitchen(2, 4, 4, 30), kitchen(2, 4, 4, 30)];
  cases.forEach((k, i) => {
    const [time, rate] = cmp.steps[i].lanes.map((l) => l.meter);
    assert.equal(time.value, k.total);
    assert.equal(rate.value, k.done);
  });
  assert.deepEqual(cases.map((k) => k.busy), [1, 2, 3, 3]);
  const rush = runWatch(watch, { rush: true, workers: 2, pay: 4 });
  assert.deepEqual([rush.ahead, rush.wait, rush.total], [10, 30, 36]);
  assert.equal(runWatch(watch, { rush: true, workers: 4, pay: 4 }).total, 6);
  assert.equal(runWatch(watch, { rush: false, workers: 2, pay: 2 }).total, 4);
  for (const arrive of count.arrivals)
    for (const workers of count.workers) {
      const r = runCount(count, { arrive, workers });
      assert.ok(Number.isInteger(r.done) && Number.isInteger(r.busy) && Number.isInteger(r.total) && r.busy <= workers);
      assert.deepEqual(r.at(60), { finished: r.done, line: r.ahead });
    }
  const G = L.steps[0].overview.infographic;
  assert.deepEqual(
    G.panels.map((p) => p.kind),
    ["split", "split", "when"],
  );
});
ok("4 steps: overview first; one engine per step", () => {
  assert.equal(L.steps.length, 4);
  assert.deepEqual(
    L.steps.map((s) => (s.overview ? "overview" : s.sim ? "prepsim:" + s.sim.kind : "board:" + s.board.mode)),
    ["overview", "board:columns", "prepsim:live", "board:flip"],
  );
  for (const st of L.steps) assert.ok(!(st.board && st.sim));
});
ok("learned never goes down; no diagram steps are left", () => {
  let last = 0;
  for (const st of L.steps) {
    assert.deepEqual(st.show, []);
    assert.ok(st.learned >= last && st.learned <= L.learn.length);
    last = st.learned;
  }
});
ok("every PrepSim spec is valid", () => {
  for (const s of [BATCH_SIM]) assert.deepEqual(validateSim(s), [], s.title);
  for (const st of L.steps) if (st.sim) assert.deepEqual(validateSim(st.sim), []);
});
ok("table: 7 rows, 2 columns, times ascend, memory ~5,000x faster than a datacentre hop, cross-region ~100 ms", () => {
  const b = L.steps[1].board;
  assert.equal(b.compare.rows.length, 7);
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 7);
  assert.equal(b.compare.notes.length, 7);
  const unit = { ns: 1, µs: 1e3, ms: 1e6 };
  const t = b.cards
    .filter((x) => x.col === "t")
    .map((x) => {
      const m = x.text.match(/^([\d.]+) (ns|µs|ms)/);
      return Number(m[1]) * unit[m[2]];
    });
  assert.deepEqual(t, [100, 1e5, 5e5, 1e6, 5e6, 1e7, 1e8]);
  assert.deepEqual(
    t,
    [...t].sort((a, b) => a - b),
  );
  assert.equal(t[2] / t[0], 5000);
  assert.equal(t[6], 1e8);
  assert.match(b.compare.notes[2], /about 5,000 times/);
  assert.match(L.steps[1].note.title + L.steps[1].note.text, /orders of magnitude/i);
});
ok("batching: per-item time and capacity follow the stated model and rise together", () => {
  const gap = 10; // 100 items/s
  const call = (b) => 5 + b;
  const perItem = (b) => ((b - 1) / 2) * gap + call(b);
  const cap = (b) => (1000 * b) / call(b);
  const ms = (id) => BATCH_SIM.paths.find((p) => p.id === id).ms;
  assert.deepEqual([1, 10, 100].map(perItem), [6, 60, 600]);
  assert.deepEqual([ms("b1"), ms("b10"), ms("b100")], [6, 60, 600]);
  assert.deepEqual(
    [1, 10, 100].map((b) => Math.round(cap(b))),
    [167, 667, 952],
  );
  assert.ok(cap(1) < cap(10) && cap(10) < cap(100) && perItem(1) < perItem(10) && perItem(10) < perItem(100));
  const sw = (id) => BATCH_SIM.switches.find((s) => s.id === id);
  assert.match(sw("b10").note, /667/);
  assert.match(sw("b100").note, /952/);
  assert.deepEqual(sw("b100").weights, { b1: 0, b10: 0, b100: 1 });
  assert.ok(BATCH_SIM.counters.some((c) => c.value === "avg" && c.warnAbove > ms("b10") && c.warnAbove < ms("b100")));
});
ok("flip: cards cover definitions and the trade; next-topic cards", () => {
  const c = L.steps[3].board.cards;
  assert.equal(c.length, 5);
  const txt = c.map((x) => x.back).join(" ");
  for (const re of [/milliseconds/, /Batching/, /user-facing/, /target/, /Add workers/]) assert.match(txt, re);
});
ok("upgraded right-panel copy covers Little's Law, tail latency, full forms, and zero raw backticks", () => {
  const all = JSON.stringify(L);
  assert.doesNotMatch(all, /`/);
  for (const re of [
    /rp-pill/,
    /rp-flow/,
    /rp-card/,
    /Little's Law/,
    /p50/,
    /p95/,
    /p99/,
    /RPS \(Requests Per Second\)/,
    /QPS \(Queries Per Second\)/,
    /RTT \(Round-Trip Time\)/,
    /SLA \(Service Level Agreement\)/,
    /SLO \(Service Level Objective\)/,
    /IOPS \(Input\/Output Operations Per Second\)/,
    /CPU \(Central Processing Unit\)/,
  ])
    assert.match(all, re);
});
ok("every objective is on screen", () => {
  const all = JSON.stringify(L);
  for (const re of [/milliseconds/, /per second/, /orders of magnitude/, /Batching/, /user-facing/])
    assert.match(all, re);
  assert.equal(num(L.minutes), 10);
});
console.log(`${n} checks passed`);
