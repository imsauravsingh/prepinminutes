// Checks for the message-queues lesson: engines, nodes, label limits, traces, live-sim direction (illustrative numbers) and boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/message-queues-async-processing.check.mjs
import assert from "node:assert/strict";
import {
  messageQueuesLesson as L,
  LIFECYCLE_SIM as LC,
  DUPLICATE_SIM as DU,
  FAILURE_SIM as F,
  SCALE_SIM as S,
  QUEUE_MODEL as Q,
  SCALE_MODEL as M,
} from "./message-queues-async-processing.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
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
const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;
const words = (t) => t.trim().split(/\s+/).length;
const plain = (t) => t.replace(/<[^>]+>/g, "");

ok("7 steps in the owner's engine pattern, one diagram step for competing workers, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "diagram",
    "chapters",
    "exchanges+board:columns",
    "chapters",
    "compare",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
  assert.deepEqual(
    L.steps[2].simChapters.map((c) => c.sim),
    [LC, DU],
  );
  assert.deepEqual(
    L.steps[4].simChapters.map((c) => c.sim),
    [F, S],
  );
});
ok("shown nodes exist, at most 3 labels and 5 nodes per view, text sizes", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    assert.ok(labels(s) <= 3, s.title);
    for (const f of s.focus ?? []) {
      assert.ok(labels(f.view) <= 3, f.id);
      assert.ok(s.show.filter((id) => (f.view.state ?? s.state ?? {})[id] !== "ghost").length <= 5, f.id);
      for (const id of f.view.show ?? []) assert.ok(nodes.has(id), id);
      for (const fl of f.view.flows ?? []) assert.ok(nodes.has(fl.from) && nodes.has(fl.to));
    }
    assert.ok(s.text.length >= 2 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 900, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("step 1: four stages, one worker falls behind, three drain", () => {
  const f = L.steps[1].focus;
  assert.equal(f.length, 4);
  assert.equal(f[0].view.metrics.wait[0], `${Q.inlineSec} s`);
  assert.ok(f[1].view.flows.some((x) => x.kind === "response"));
  assert.ok(Q.arrivalPerSec > Q.perWorkerPerSec * 1);
  assert.ok(Q.perWorkerPerSec * Q.workers > Q.arrivalPerSec);
  assert.match(f[2].view.badges.queue.text, /grows|growing/);
  assert.equal(f[3].view.flows.filter((x) => x.from === "queue").length, 3);
  assert.match(L.steps[1].text.join(" "), /exactly one worker/);
});
ok("lifecycle trace: 7 frames, hidden in flight, crash, reappears, acked and deleted", () => {
  assert.equal(LC.frames.length, 7);
  const t = L.steps[2].text.join("") + L.steps[2].simChapters[0].instruction;
  assert.ok(/7 frames/.test(t) && /longer than the job/.test(t));
  const m = LC.frames.map((x) => x.vars.msg);
  assert.match(m[1], /hidden/);
  assert.match(m[2], /hidden/);
  assert.match(LC.frames[3].vars.worker, /crashed/);
  assert.match(m[4], /visible again/);
  assert.match(m[5], /delivery 2/);
  assert.equal(m[6], "deleted");
  assert.match(JSON.stringify(LC.frames), /illustrative/);
});
ok("duplicate trace: lost ack, naive double charge, idempotent skip", () => {
  assert.equal(DU.frames.length, 6);
  const t = L.steps[2].text.join("") + L.steps[2].simChapters[1].instruction;
  assert.ok(/6 frames/.test(t) && /Exactly-once/.test(t));
  const v = DU.frames.map((x) => x.vars);
  assert.match(v[1].worker, /ack lost/);
  assert.equal(v[3].charges.startsWith("2 charges"), true);
  assert.equal(v[5].charges, "1 charge");
  assert.match(v[4].store, /pay-9 found/);
  assert.match(JSON.stringify(DU.frames), /event-driven-pub-sub/);
  assert.match(JSON.stringify(DU.frames), /at-least-once plus idempotency/);
});
ok("columns board: 4 rows x 3 columns, short cells, DLQ row mentions alert and redrive", () => {
  const b = L.steps[3].board;
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 4);
  for (const c of b.cards) assert.ok(words(c.text) < 9);
  assert.equal(b.compare.rows.length, 4);
  const d = b.cards
    .filter((x) => x.col === "dlq")
    .map((x) => x.text)
    .join(" ");
  assert.match(d, /Alert/);
  assert.match(d, /redrive/);
});
ok("sim specs pass validateSim", () => {
  for (const s of [LC, DU, F, S]) assert.deepEqual(validateSim(s), []);
});
const stats = (sim, sw) => {
  const w = { ...Object.fromEntries(sim.paths.map((p) => [p.id, p.weight])), ...(sw?.weights ?? {}) };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  const pct = (ids) => ([ids].flat().reduce((a, id) => a + w[id], 0) / tot) * 100;
  const avg = sim.paths.reduce((a, p) => a + w[p.id] * p.ms, 0) / tot;
  return { tot, avg, pct };
};
const fs = Object.fromEntries(
  F.switches.map((x) => {
    const s = stats(F, x);
    return [
      x.id,
      { tot: s.tot, ok: s.pct("ok"), retries: s.pct(["retry", "stuck"]), depth: s.pct("waiting"), dlq: s.pct("dlq") },
    ];
  }),
);
ok("failure sim: poison without cap blocks, DLQ isolates, backoff cuts retries", () => {
  for (const id of Object.keys(fs)) assert.equal(fs[id].tot, 100, id);
  assert.equal(fs.healthy.ok, 100);
  assert.ok(fs.poisonNoCap.retries >= 50 && fs.poisonNoCap.depth >= 40 && fs.poisonNoCap.ok < 20);
  assert.ok(fs.poisonDlq.depth === 0 && fs.poisonDlq.dlq > 0 && fs.poisonDlq.ok > 80);
  assert.ok(fs.poisonDlq.retries < fs.poisonNoCap.retries && fs.poisonNoCap.dlq === 0);
  assert.ok(fs.outageBackoff.retries < fs.outageImmediate.retries && fs.outageBackoff.ok > fs.outageImmediate.ok);
});
ok("failure sim: notes carry the numbers, text names every switch and counter", () => {
  const raw = Object.fromEntries(F.switches.map((x) => [x.id, x.note]));
  assert.ok(raw.poisonNoCap.includes("50%") && raw.poisonNoCap.includes("40%") && raw.poisonNoCap.includes("10%"));
  assert.ok(raw.poisonDlq.includes("4%") && raw.poisonDlq.includes("8%") && raw.poisonDlq.includes("88%"));
  assert.ok(raw.outageImmediate.includes("70%") && raw.outageImmediate.includes("20%"));
  assert.ok(raw.outageBackoff.includes("25%") && raw.outageBackoff.includes("60%"));
  const t = plain(L.steps[4].text.join(" ") + L.steps[4].simChapters[0].instruction);
  assert.ok(/illustrative/i.test(t) && /illustrative/i.test(F.title));
  for (const s of F.switches) assert.ok(t.includes(s.label), s.label);
  for (const c of ["Successful", "Retries sent", "Queue depth", "DLQ count"]) assert.ok(t.includes(c), c);
});
const ss = Object.fromEntries(
  S.switches.map((x) => {
    const s = stats(S, x);
    return [x.id, { tot: s.tot, depth: s.pct("waiting"), age: s.avg, served: s.pct("served"), db: s.pct("dbSlow") }];
  }),
);
ok("scale sim: surge grows depth and age, workers drain, autoscale is in between, DB limit caps", () => {
  for (const id of Object.keys(ss)) assert.equal(ss[id].tot, 100, id);
  const cap = (w) => w * M.perWorkerPerSec;
  assert.ok(M.lowRate <= cap(2) && M.spikeRate > cap(2) && M.spikeRate < cap(6));
  assert.equal(ss.spike2.depth, ((M.spikeRate - cap(2)) / M.spikeRate) * 100);
  assert.equal(ss.autoscale.depth, ((M.spikeRate - cap(M.autoscaleWorkers)) / M.spikeRate) * 100);
  assert.equal(ss.dbLimit.db, ((M.spikeRate - M.dbLimitPerSec) / M.spikeRate) * 100);
  assert.ok(ss.spike2.depth > ss.autoscale.depth && ss.autoscale.depth > ss.spike6.depth);
  assert.ok(ss.spike2.age > ss.autoscale.age && ss.autoscale.age > ss.spike6.age && ss.low2.age === ss.spike6.age);
  assert.ok(ss.dbLimit.depth === 0 && ss.dbLimit.age > ss.spike6.age);
});
ok("scale sim: notes match the model, text names switches, counters, ordering and pointers", () => {
  const raw = Object.fromEntries(S.switches.map((x) => [x.id, x.note]));
  assert.ok(raw.spike2.includes("50%") && raw.spike2.includes("4,050") && ss.spike2.age === 4050);
  assert.ok(raw.autoscale.includes("25%") && raw.autoscale.includes("2,075") && ss.autoscale.age === 2075);
  assert.ok(raw.dbLimit.includes("25%") && raw.dbLimit.includes("825") && ss.dbLimit.age === 825);
  const t = plain(L.steps[4].text.join(" ") + L.steps[4].simChapters[1].instruction);
  assert.ok(/illustrative/i.test(t) && /illustrative/i.test(S.title));
  for (const s of S.switches) assert.ok(t.includes(s.label), s.label);
  for (const c of [
    "Queue depth",
    "Message age",
    "Processed on time",
    "ordering",
    "kafka-event-streaming",
    "backpressure-load-shedding",
  ])
    assert.ok(t.includes(c), c);
});
ok("choose: queue, call, pub/sub, queue + idempotency, each with a revisit condition, no AI", () => {
  const c = L.steps[5].compare.cases;
  assert.deepEqual(
    c.map((x) => x.bestFit),
    ["Work queue", "Direct call", "Pub/sub topic", "Queue + idempotency key"],
  );
  for (const x of c) assert.ok(x.reconsider && x.rationale && !/\b(AI|LLM)\b/.test(JSON.stringify(x)));
});
ok("recap covers lifecycle, idempotency, backoff, DLQ, depth signal and pointers", () => {
  const e = L.steps[6].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  const all = (JSON.stringify(e) + L.steps[6].text.join(" ")).toLowerCase();
  for (const k of [
    "visibility timeout",
    "idempotent",
    "jitter",
    "redrive",
    "queue depth",
    "kafka-event-streaming",
    "backpressure-load-shedding",
  ])
    assert.ok(all.includes(k), k);
});
console.log(`${n} checks passed`);
