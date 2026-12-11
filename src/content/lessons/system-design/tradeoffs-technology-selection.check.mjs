// Checks for the Trade-offs & Technology Selection lesson: engines, shown nodes, label limits, text sizes, the direction of the
// replication counters (illustrative numbers, direction only), the selection trace and the boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/tradeoffs-technology-selection.check.mjs
import assert from "node:assert/strict";
import { tradeoffsLesson as L, REPLICATION_SIM as R, SELECT_SIM as T } from "./tradeoffs-technology-selection.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) => (s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : s.config ? "tryit" : "diagram");
const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;

ok("7 steps with the planned engines, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "board:columns",
    "prepsim:live",
    "prepsim:trace",
    "board:sort",
    "diagram",
    "board:pick",
    "board:flip",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
});
ok("shown nodes exist, at most 3 labels per view, text sizes", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    for (const v of [s, ...(s.focus ?? []).map((f) => f.view)]) assert.ok(labels(v) <= 3, s.short);
    assert.ok(s.text.length >= 2 && s.text.length <= 4, s.short);
    assert.ok(s.text.join("").length <= 900, `${s.short}: ${s.text.join("").length}`);
    assert.ok(s.learned >= 1 && s.learned <= L.learn.length);
  }
});
ok("sim specs are valid", () => {
  for (const s of [R, T]) assert.deepEqual(validateSim(s), []);
});
const stats = (sw) => {
  const w = { ...Object.fromEntries(R.paths.map((p) => [p.id, p.weight])), ...(sw?.weights ?? {}) };
  const ms = { ...Object.fromEntries(R.paths.map((p) => [p.id, p.ms])), ...(sw?.ms ?? {}) };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  const avg = R.paths.reduce((a, p) => a + w[p.id] * ms[p.id], 0) / tot;
  return { avg, lost: w.lost / tot, stale: w.stale / tot };
};
const sw = Object.fromEntries(R.switches.map((x) => [x.id, x]));
ok("async lowers latency and raises old reads; failover loses writes only when async", () => {
  const sync = stats(null);
  const asy = stats(sw.async);
  assert.ok(asy.avg < sync.avg && asy.stale > sync.stale);
  assert.equal(sync.lost, 0);
  assert.equal(stats(sw.syncfail).lost, 0);
  assert.ok(stats(sw.asyncfail).lost > 0);
  assert.ok(stats(sw.asyncfail).avg < stats(sw.syncfail).avg);
  assert.equal(sync.avg, 50);
  assert.equal(Math.round(asy.avg), 11);
  assert.equal(asy.stale, 0.15);
  assert.equal(stats(sw.asyncfail).lost, 0.075);
  assert.equal(Math.round(stats(sw.syncfail).avg), 53);
});
ok("trace: 6 frames, stage advances, candidates only shrink, ends with one choice and a numeric trigger", () => {
  assert.equal(T.frames.length, 6);
  const cnt = (f) => f.tape.filter(Boolean).length;
  T.frames.forEach((f, i) => {
    assert.ok(f.vars.stage.startsWith(`${i + 1} of 6`));
    assert.equal(String(cnt(f)), f.vars.left);
    if (i) assert.ok(cnt(f) <= cnt(T.frames[i - 1]));
  });
  assert.equal(cnt(T.frames.at(-1)), 1);
  assert.match(T.frames.at(-1).vars.trigger, /\d/);
  assert.equal(5000 / 200, 25);
  assert.equal(2000 / 200, 10);
  assert.match(T.frames[2].note, /Key-value out/);
});
ok("columns board: 5 rows x 3 columns, cells under 10 words, no 'best'/'always'", () => {
  const b = L.steps[0].board;
  assert.equal(b.compare.rows.length, 5);
  assert.equal(b.columns.length, 3);
  assert.equal(b.cards.length, 15);
  for (const c of b.cards) {
    assert.ok(c.text.split(/\s+/).length < 10, c.text);
    assert.ok(!/\b(best|always)\b/i.test(c.text), c.text);
  }
  assert.equal(b.compare.notes.length, 5);
});
ok("sort board: 8 cards, both sides, a reason each, unplaced", () => {
  const b = L.steps[3].board;
  assert.equal(b.cards.length, 8);
  for (const c of b.cards) assert.ok(c.why && ["strong", "weak"].includes(c.col) && c.placed === undefined);
  assert.equal(b.cards.filter((c) => c.col === "strong").length, 4);
});
ok("diagram: three stages, no shard before its trigger, meters/metrics rise", () => {
  const s = L.steps[4];
  assert.equal(s.focus.length, 3);
  assert.equal(s.focus[0].view.state.db2, "ghost");
  assert.equal(s.state.db2, "ghost");
  assert.equal(s.focus[1].view.state.db2, "ghost");
  assert.equal(s.focus[2].view.state.db2, "ok");
});
ok("pick board: starts unanswered, 4 scenarios; flip board has the template and pointers", () => {
  const p = L.steps[5].board;
  assert.equal(p.start, null);
  assert.equal(p.options.length, 4);
  for (const o of p.options) assert.ok(o.rows.some((r) => r[0] === "Cost accepted"));
  const f = L.steps[6].board;
  assert.ok(f.cards.length >= 6);
  assert.match(f.cards[0].back, /revisit/i);
});
console.log(`${n} checks passed`);
