// Checks for the Sync vs Async lesson and its two live scenes.
import assert from "node:assert/strict";
import { syncAsyncLesson as L, SYNC_ASYNC_INFOGRAPHIC as G } from "./sync-vs-async-communication.ts";
import { runCall } from "../../../components/workflow/callRules.ts";
import { runQueue } from "../../../components/workflow/queueRules.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
ok("three steps: overview, comparison, recap; nothing left of the removed steps", () => {
  assert.deepEqual(
    L.steps.map((s) => (s.overview ? "overview" : s.board.mode)),
    ["overview", "columns", "flip"],
  );
  assert.deepEqual(
    L.steps.map((s) => s.learned),
    [2, 3, 4],
  );
  assert.equal(L.learn.length, 4);
  assert.deepEqual([L.nodes, L.links, L.metricsSpec], [[], [], []]);
});
ok("columns: 6 rows per column, each with a note; flip: idempotency card", () => {
  const cols = L.steps[1].board;
  for (const c of cols.columns) assert.equal(cols.cards.filter((x) => x.col === c.id).length, cols.compare.rows.length);
  assert.equal(cols.compare.notes.length, cols.compare.rows.length);
  const dup = L.steps[2].board.cards.find((c) => c.id === "dup");
  assert.match(dup.back, /idempotent/);
  assert.match(dup.back, /at-least-once/);
});
ok("opening page: compare, synchronous, asynchronous; two lists for each, and when to use them", () => {
  const o = L.steps[0].overview;
  assert.equal(o.tone, "light");
  assert.deepEqual(
    o.workflow.map((p) => p.name),
    ["Compare", "Synchronous", "Asynchronous"],
  );
  assert.equal(o.infographic, G);
  assert.deepEqual(
    G.panels.map((p) => p.kind),
    ["split", "split", "when"],
  );
  for (const p of G.panels.slice(0, 2))
    for (const side of p.sides) assert.ok(side.svg.startsWith("<svg") && side.chips.every((c) => c.tip));
  for (const col of G.panels[2].columns) assert.ok(col.items.length && col.items.every((i) => i.place && i.pick && i.why));
});
ok("every workflow link ends on a node or a numbered stage that exists", () => {
  for (const { map } of L.steps[0].overview.workflow.filter((p) => p.map))
    for (const l of map.links)
      for (const end of [l.from, l.to]) {
        const [id, port] = end.split(".");
        assert.ok(map.nodes[id], `${map.title}: ${end}`);
        if (port !== undefined) assert.ok(Number(port) < map.nodes[id].body.items.length, `${map.title}: ${end}`);
      }
});
ok("call and wait scene: every choice tells an honest story", () => {
  const spec = L.steps[0].overview.workflow[1].scene;
  assert.equal(spec.kind, "call-wait");
  const run = (health, timeout = true, retry = false, key = true) => runCall(spec, { health, timeout, retry, key });
  const is = (x, outcome, charges) => assert.deepEqual([x.outcome, x.charges.length], [outcome, charges]);
  is(run("ok"), "paid", 1);
  is(run("slow"), "checking", 1); // a timeout does not stop the charge
  is(run("slow", false), "paidLate", 1);
  is(run("slow", true, true, true), "checkingKey", 1);
  is(run("slow", true, true, false), "twice", 2);
  is(run("down"), "failed", 0);
  is(run("down", true, true), "recovered", 1);
  assert.equal(run("ok").answered, 2.7);
  assert.equal(run("slow").attempts[0].to - run("slow").attempts[0].from, spec.times.timeout);
  for (const health of ["ok", "slow", "down"])
    for (const timeout of [true, false])
      for (const retry of [true, false])
        for (const key of [true, false]) {
          const x = run(health, timeout, retry, key);
          assert.ok(x.answered <= x.end && spec.outcomes[x.outcome]);
          for (const s of [...x.spans, ...x.messages]) assert.ok((s.end ?? s.to) > (s.start ?? s.from));
          if (x.charges.length > 1) assert.ok(retry && !key);
        }
});
ok("queue scene: pending at once, messages wait, retries end in paid or dead-letter", () => {
  const spec = L.steps[0].overview.workflow[2].scene;
  assert.equal(spec.kind, "queue-wait");
  const run = (health, long = true) => runQueue(spec, { health, long });
  assert.deepEqual(
    [run("ok").outcome, run("slow").outcome, run("down").outcome, run("down", false).outcome],
    ["paid", "paidLate", "dead", "recovered"],
  );
  for (const x of [run("ok"), run("slow"), run("down"), run("down", false)]) {
    assert.equal(x.pending, run("ok").pending); // the caller's wait never depends on Payment
    for (const h of x.held) assert.ok(h.to >= h.from && h.from <= x.end);
    for (const id of spec.ids) {
      const charges = x.tries.filter((t) => t.id === id && t.ok).length;
      const parked = x.held.some((h) => h.box === "dead" && h.id === id);
      assert.equal(charges + Number(parked), 1, `${id} is charged once or parked`);
    }
  }
  assert.equal(run("down").tries.filter((t) => t.id === spec.ids[0]).length, spec.times.pauses.length + 1);
  assert.equal(spec.times.pauses.length + 1, 3); // "Three tries failed"
  const waiting = (x, at) => x.held.filter((h) => h.box === "jobs" && h.from <= at && h.to > at).length;
  assert.equal(waiting(run("slow"), 3), 2);
});
console.log(`${n} checks passed`);
