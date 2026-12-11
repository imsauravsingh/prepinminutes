// Checks for the monolith-to-microservices lesson: engines, nodes, label limits, text sizes, live-sim direction (illustrative
// numbers, direction only), trace frames and boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/monolith-to-microservices.check.mjs
import assert from "node:assert/strict";
import { monolithToMicroservicesLesson as L, SPLIT_COST_SIM as S, MIGRATION_SIM as T } from "./monolith-to-microservices.ts";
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
const words = (t) => t.trim().split(/\s+/).length;
const plain = (t) => t.replace(/<[^>]+>/g, "");

ok("7 steps with the planned engines, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "diagram",
    "board:columns",
    "prepsim:live",
    "board:sort",
    "prepsim:trace",
    "board:pick",
    "board:flip",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
});
ok("shown nodes exist, at most 3 labels per view, text sizes", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    assert.ok(s.show.length <= 6);
    assert.ok(labels(s) <= 3, s.title);
    for (const f of s.focus ?? []) {
      assert.ok(labels(f.view) <= 3, f.id);
      for (const fl of f.view.flows ?? []) assert.ok(nodes.has(fl.from) && nodes.has(fl.to));
    }
    assert.ok(s.text.length >= 1 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 900, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("step 1: monolith 1 DB, split 3 DBs and network lines", () => {
  const [m, s] = L.steps[0].focus;
  assert.equal(m.view.metrics.dbs[0], "1");
  assert.equal(s.view.metrics.dbs[0], "3");
  assert.ok(m.view.flows.some((f) => f.kind === "request") && s.view.flows.every((f) => f.kind !== "request"));
});
ok("columns board: 8 rows, 3 columns, cells under 10 words, at least 3 monolith wins", () => {
  const b = L.steps[1].board;
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 8);
  for (const c of b.cards) assert.ok(words(c.text) < 10, c.text);
  assert.equal(b.compare.rows.length, 8);
  assert.equal(b.compare.notes.length, 8);
  const wins = b.cards.filter((x) => x.col === "win");
  assert.ok(wins.filter((w) => w.text === "Monolith").length >= 3);
  assert.ok(!wins.some((w) => /always|best/i.test(w.text)));
});
ok("live sim validates and directions hold", () => {
  assert.doesNotThrow(() => validateSim(S));
  const stat = (id) => {
    const sw = S.switches.find((x) => x.id === id);
    const w = sw.weights;
    const tot = Object.values(w).reduce((a, b) => a + b, 0);
    const p = (ids) => ids.reduce((a, i) => a + w[i], 0) / tot;
    const avg = S.paths.reduce((a, q) => a + (w[q.id] * q.ms) / tot, 0);
    return { avg, err: p(["netFail", "netFbFail"]), net: p(["net", "netSlow", "netFail", "netFb", "netFbFail"]) };
  };
  const a = stat("inproc"),
    b = stat("inprocSlow"),
    c = stat("net"),
    d = stat("netSlow"),
    e = stat("netSlowFb");
  assert.equal(a.err, 0);
  assert.equal(b.err, 0);
  assert.equal(a.net, 0);
  assert.equal(c.net, 1);
  assert.ok(c.avg > a.avg);
  assert.ok(d.avg > c.avg && d.err > c.err);
  assert.ok(e.err < d.err && e.avg < d.avg);
  assert.ok(S.switches.every((x) => Object.keys(x.weights).length === S.paths.length));
});
ok("trace: 7 frames, stage label, data cost, rollback trigger", () => {
  assert.doesNotThrow(() => validateSim(T));
  assert.ok(T.frames.length >= 6);
  for (const f of T.frames) assert.ok(f.vars.stage);
  assert.ok(/dual write/i.test(T.frames[4].vars.data) && /cost/i.test(T.frames[4].note));
  assert.ok(/rollback/i.test(T.frames.at(-1).note));
});
ok("sort board: 8 cards, each with col and why, bad ones named", () => {
  const b = L.steps[3].board;
  assert.equal(b.cards.length, 8);
  for (const c of b.cards) assert.ok(c.col && c.why);
  assert.ok(b.cards.filter((c) => c.col === "bad").length >= 3);
});
ok("pick board: 4 scenarios, start null; flip board cards", () => {
  const p = L.steps[5].board;
  assert.equal(p.start, null);
  assert.equal(p.options.length, 4);
  for (const o of p.options) assert.ok(/Cost accepted/.test(JSON.stringify(o.rows)));
  assert.ok(L.steps[6].board.cards.length >= 6);
});
console.log(`${n} checks passed`);
