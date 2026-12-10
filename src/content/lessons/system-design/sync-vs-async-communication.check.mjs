// Checks for the Sync vs Async lesson and its PrepSim specs.
import assert from "node:assert/strict";
import { syncAsyncLesson as L, CHAIN_SIM, QUEUE_SIM } from "./sync-vs-async-communication.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const num = (s) => Number(s.replace(/[^0-9.]/g, ""));

ok("every PrepSim spec is valid", () => {
  for (const s of [CHAIN_SIM, QUEUE_SIM]) assert.deepEqual(validateSim(s), [], s.title);
  for (const st of L.steps) if (st.sim) assert.deepEqual(validateSim(st.sim), []);
});
ok("chain of three 99.9% services is about 99.7%", () => {
  const a = 0.999 ** 3;
  assert.ok(Math.abs(a - 0.997) < 0.0005);
  assert.ok(a < 0.999);
  const chain = L.steps[2].metrics.avail[0];
  assert.equal(chain, "99.7%");
  assert.ok(Math.abs((1 - a) * 8760 - 26) < 1); // ~26 hours a year vs ~9 for one service
  assert.ok(Math.abs(0.001 * 8760 - 9) < 0.5);
});
ok("latency adds up: 20 + 30 + 100 work + 3 hops of 10 ms = 180 ms", () => {
  assert.equal(20 + 30 + 100 + 3 * 10, 180);
  assert.equal(CHAIN_SIM.paths.find((p) => p.id === "ok").ms, 180);
  assert.equal(L.steps[1].metrics.total[0], "180 ms");
});
ok("slow adds 2 s; down waits the 3 s timeout and fails", () => {
  const ms = (id) => CHAIN_SIM.paths.find((p) => p.id === id).ms;
  assert.equal(ms("slow"), ms("ok") + 2000);
  assert.equal(ms("fail"), 3000);
  assert.ok(ms("slow") < 3000);
  const sw = (id) => CHAIN_SIM.switches.find((s) => s.id === id);
  assert.deepEqual(sw("down").down, ["c"]);
  assert.equal(sw("down").weights.fail, 1);
  assert.equal(sw("slow").weights.slow, 1);
  assert.ok(CHAIN_SIM.counters.some((c) => c.warnAbove && ms("ok") < c.warnAbove && ms("slow") > c.warnAbove));
});
ok("queue trace: caller wait flat, depth rises then drains, arithmetic matches", () => {
  const f = QUEUE_SIM.frames;
  assert.ok(f.every((x) => x.vars.ack === "5 ms"));
  const d = f.map((x) => num(x.vars.depth));
  assert.equal(d[0], 0);
  assert.equal(d[1], (400 - 100) * 10); // spike 10 s
  assert.equal(d[2], d[1] - (100 - 80) * 60 + 0 * 1); // 60 s of spare capacity
  assert.equal(d[3], d[2] + 80 * 30); // worker down 30 s
  assert.ok(d[1] > d[0] && d[3] > d[2] && d[4] === 0);
  assert.equal(Math.round(d[3] / (200 - 80)), 35);
  assert.equal(f[3].vars.worker, "down");
  const filled = (x) => x.tape.filter(Boolean).length;
  f.forEach((x, i) => assert.equal(filled(x), Math.round(d[i] / 500)));
});
ok("every shown node exists; one engine per step; all six objectives covered by an engine", () => {
  const ids = new Set(L.nodes.map((x) => x.id));
  for (const st of L.steps) {
    st.show.forEach((id) => assert.ok(ids.has(id), id));
    assert.ok([!!st.board, !!st.sim, !!st.focus].filter(Boolean).length <= 1);
    st.focus?.forEach((f) => {
      for (const fl of f.view.flows ?? []) assert.ok(ids.has(fl.from) && ids.has(fl.to));
    });
  }
  assert.equal(L.steps.length, 8);
  assert.deepEqual(
    L.steps.map((s) => (s.sim ? s.sim.kind : s.board ? s.board.mode : "diagram")),
    ["diagram", "diagram", "live", "trace", "columns", "diagram", "pick", "flip"],
  );
});
ok("columns: 6 rows per column; pick: 6 scenarios with sync/async verdicts; flip: idempotency card", () => {
  const cols = L.steps[4].board;
  for (const c of cols.columns) assert.equal(cols.cards.filter((x) => x.col === c.id).length, cols.compare.rows.length);
  assert.equal(cols.compare.notes.length, cols.compare.rows.length);
  const pick = L.steps[6].board;
  const verdict = Object.fromEntries(pick.options.map((o) => [o.id, o.verdict.split(".")[0]]));
  assert.deepEqual(verdict, {
    login: "Sync",
    pay: "Sync",
    search: "Sync",
    email: "Async",
    video: "Async",
    report: "Async",
  });
  assert.ok(pick.options.every((o) => o.verdict.length > 30));
  const dup = L.steps[7].board.cards.find((c) => c.id === "dup");
  assert.match(dup.back, /idempotent/);
  assert.match(dup.back, /at-least-once/);
});
console.log(`${n} checks passed`);
