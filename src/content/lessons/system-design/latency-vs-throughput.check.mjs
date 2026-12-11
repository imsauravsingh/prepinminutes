// Checks for the Latency vs Throughput lesson: the maths behind every number and its PrepSim specs.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/latency-vs-throughput.check.mjs
import assert from "node:assert/strict";
import { latencyThroughputLesson as L, PERCENTILE_SIM, BATCH_SIM, REQUEST_TIMES } from "./latency-vs-throughput.ts";
import { validateSim } from "../../../components/sim/validate.ts";
import { latencyRules as R } from "../../../components/lessons/rules/latency.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const num = (s) => Number(String(s).replace(/[^0-9.]/g, ""));
/** Nearest-rank percentile of a sorted list. */
const pctl = (xs, p) => [...xs].sort((a, b) => a - b)[Math.ceil((p / 100) * xs.length) - 1];
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

ok("8 steps; engines in the order the contract asks; one engine per step", () => {
  assert.equal(L.steps.length, 8);
  assert.deepEqual(
    L.steps.map((s) => (s.sim ? "prepsim:" + s.sim.kind : s.board ? "board:" + s.board.mode : s.config ? "tryit" : "diagram")),
    ["diagram", "tryit", "tryit", "prepsim:trace", "board:columns", "prepsim:live", "board:pick", "board:flip"],
  );
  for (const st of L.steps) assert.ok([!!st.board, !!st.sim, !!st.focus].filter(Boolean).length <= 1);
});
ok("every shown node and flow endpoint exists; learned never goes down", () => {
  const ids = new Set(L.nodes.map((x) => x.id));
  let last = 0;
  for (const st of L.steps) {
    st.show.forEach((id) => assert.ok(ids.has(id), id));
    for (const f of [...(st.flows ?? []), ...(st.focus ?? []).flatMap((x) => x.view.flows ?? [])])
      assert.ok(ids.has(f.from) && ids.has(f.to));
    assert.ok(st.learned >= last && st.learned <= L.learn.length);
    last = st.learned;
  }
});
ok("phone: at most 3 floating labels in any diagram view", () => {
  const count = (v) =>
    (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;
  for (const st of L.steps.filter((s) => s.show.length && !s.config)) {
    assert.ok(count(st) <= 3, st.title);
    for (const f of st.focus ?? []) assert.ok(count({ ...st, ...f.view, captions: {} }) <= 3, f.id);
  }
  // Try It steps: users caption + server caption + overload badge
  assert.ok(Object.keys(L.steps[2].captions).length + 1 <= 3);
});
ok("every PrepSim spec is valid", () => {
  for (const s of [PERCENTILE_SIM, BATCH_SIM]) assert.deepEqual(validateSim(s), [], s.title);
  for (const st of L.steps) if (st.sim) assert.deepEqual(validateSim(st.sim), []);
});
ok("step 1 text: latency in ms and throughput in req/s; bandwidth is not throughput", () => {
  assert.match(L.steps[0].text.join(" "), /milliseconds/);
  assert.match(L.steps[0].text.join(" "), /finish per second/);
  assert.match(L.steps[0].note.text, /Bandwidth is the size of the pipe/);
  const f = L.steps[0].focus;
  assert.equal(f.length, 3);
  assert.ok(f[0].view.flows.some((x) => /ms/.test(x.label)));
  assert.match(f[0].view.badges.server.text, /done \/ s/);
  // throughput = workers / latency: 8 / 0.04 = 200; 1 / 0.01 = 100; 100 / 0.2 = 500
  assert.equal(8 / 0.04, 200);
  assert.equal(1 / 0.01, 100);
  assert.equal(100 / 0.2, 500);
});
ok("trace: 20 times; mean 101, p50 40, p95 400 (nearest rank); mean above p50 and far below p95", () => {
  assert.equal(REQUEST_TIMES.length, 20);
  assert.deepEqual(
    [...REQUEST_TIMES],
    [...REQUEST_TIMES].sort((a, b) => a - b),
  );
  assert.equal(
    REQUEST_TIMES.reduce((a, b) => a + b, 0),
    2014,
  );
  assert.equal(Math.round(mean(REQUEST_TIMES)), 101);
  assert.equal(pctl(REQUEST_TIMES, 50), 40);
  assert.equal(pctl(REQUEST_TIMES, 95), 400);
  assert.ok(mean(REQUEST_TIMES) > 40 && mean(REQUEST_TIMES) < 400 / 2);
  assert.equal(REQUEST_TIMES.filter((x) => x < mean(REQUEST_TIMES)).length, 18);
  assert.equal(REQUEST_TIMES.filter((x) => x > 400).length, 1); // 1 in 20 is slower than p95
});
ok("trace frames match the data; dropping the 900 ms request moves the mean, not p50", () => {
  const f = PERCENTILE_SIM.frames;
  assert.equal(f[1].vars.mean, "101 ms");
  assert.equal(f[2].vars.p50, "40 ms");
  assert.equal(REQUEST_TIMES[f[2].tapeHot], 40);
  assert.equal(f[3].vars.p95, "400 ms");
  assert.equal(REQUEST_TIMES[f[3].tapeHot], 400);
  const less = REQUEST_TIMES.slice(0, 19);
  assert.equal(f[4].tape.length, 19);
  assert.equal(f[4].vars.mean, `${Math.round(mean(less))} ms`);
  assert.equal(pctl(less, 50), 40);
  assert.equal(f[4].vars.p50, "40 ms");
  assert.ok(mean(REQUEST_TIMES) - mean(less) > 40);
  f.forEach((x) => x.tape && assert.deepEqual(x.tape, x.tape.map(String)));
  assert.ok(f.at(-1).note.includes("p99") && /SLO/.test(f.at(-1).note));
});
ok("try it steps: configs use the latency rules; starting views match the rules", () => {
  assert.equal(L.config.rules, "latency");
  const s2 = L.steps[1].config.set;
  const v2 = R.resolve(L.steps[1], s2, R.initRuntime(s2));
  assert.deepEqual(v2.view.metrics.flight, ["4.0", "good"]);
  const s3 = L.steps[2].config.set;
  const v3 = R.resolve(L.steps[2], s3, R.initRuntime(s3));
  assert.deepEqual(v3.view.metrics, L.steps[2].metrics);
  assert.match(L.steps[2].changed.join(" "), /Simplified, illustrative/);
  assert.match(L.steps[2].note.title, /headroom/i);
  assert.match(L.steps[1].text.join(" "), /2,000 × 0\.05 = <b>100 in flight/);
});
ok("table: 7 rows, 2 columns, times ascend, memory ~5,000x faster than a datacentre hop, cross-region ~100 ms", () => {
  const b = L.steps[4].board;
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
  assert.match(L.steps[4].note.title + L.steps[4].note.text, /orders of magnitude/i);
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
ok("pick: 4 scenarios with the right side first; checkout and email carry a nuance", () => {
  const pick = L.steps[6].board;
  const side = Object.fromEntries(pick.options.map((o) => [o.id, o.verdict.split(" first")[0]]));
  assert.deepEqual(side, { checkout: "Latency", logs: "Throughput", video: "Latency", email: "Throughput" });
  assert.match(JSON.stringify(pick.options[0]), /receipt email can be batched/);
  assert.ok(pick.options.every((o) => o.verdict.length > 30 && o.rows.length >= 3));
  assert.match(L.steps[6].text.join(" "), /Decide in your head first/);
});
ok("flip: 4 answer cards cover definitions, Little's Law, headroom, percentiles and the trade; next-topic cards", () => {
  const c = L.steps[7].board.cards;
  assert.equal(c.length, 7);
  const txt = c.map((x) => x.back).join(" ");
  for (const re of [/milliseconds/, /Little|in flight/, /60-70%/, /p95/, /Batching/, /SLO|p99/, /auto|Add workers/i])
    assert.match(txt, re);
  assert.match(c[1].back, /100 in flight/);
});
ok("every objective is on screen", () => {
  const all = JSON.stringify(L);
  for (const re of [/Little's Law/, /Keep headroom/, /p50/, /p95/, /orders of magnitude/, /Batching/, /user-facing/])
    assert.match(all, re);
  assert.equal(num(L.minutes), 10);
});
console.log(`${n} checks passed`);
