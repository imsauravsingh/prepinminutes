// Checks for the Single Point of Failure & Redundancy lesson: engines per step, shown nodes, sim specs and the survivors-load maths.
import assert from "node:assert/strict";
import { spofRedundancyLesson as L, SPARE_SIM, SHARED_SIM } from "./spof-redundancy.ts";
import { runSpof, factsAt } from "../../../components/workflow/spofRules.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) => (s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : "diagram");

ok("11 steps with the planned engines", () => {
  assert.deepEqual(L.steps.map(engine), [
    "diagram",
    "diagram",
    "diagram",
    "diagram",
    "board:columns",
    "prepsim:live",
    "board:columns",
    "prepsim:live",
    "board:pick",
    "diagram",
    "board:flip",
  ]);
});
ok("every shown node, flow end, badge and focus target exists and is shown", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    const views = [s, ...(s.focus ?? []).map((f) => f.view)];
    for (const v of views) {
      for (const f of v.flows ?? []) assert.ok(s.show.includes(f.from) && s.show.includes(f.to), `${s.short}: ${f.from}>${f.to}`);
      for (const id of [...Object.keys(v.badges ?? {}), ...Object.keys(v.state ?? {}), ...Object.keys(v.captions ?? {})])
        assert.ok(s.show.includes(id), `${s.short}: ${id}`);
      assert.ok(Object.keys(v.badges ?? {}).length <= 2, `${s.short}: too many badges`);
    }
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("diagram steps show at most 5 nodes", () => {
  for (const s of L.steps) assert.ok(s.show.length <= 5, s.short);
});
ok("learned never goes down and ends at the last learn item", () => {
  const l = L.steps.map((s) => s.learned);
  for (let i = 1; i < l.length; i++) assert.ok(l[i] >= l[i - 1]);
  assert.equal(l.at(-1), L.learn.length);
});
ok("sim specs are valid", () => {
  for (const s of [SPARE_SIM, SHARED_SIM]) assert.deepEqual(validateSim(s), [], s.title);
});
ok("survivor load: 3 x 60% -> 90% each after one loss; one survivor needs 180%, about 45% fail", () => {
  assert.equal((3 * 60) / 2, 90);
  assert.equal((3 * 60) / 1, 180);
  const sw = Object.fromEntries(SPARE_SIM.switches.map((s) => [s.id, s]));
  assert.equal(Math.round((1 - 100 / 180) * 100), 44);
  const w = sw.lose2.weights;
  assert.equal(w.over, 0.45);
  assert.ok(Math.abs(w.p3 + w.over - 1) < 1e-9);
  assert.ok(sw.lose1.weights.p1 === 0 && sw.lose1.down.length === 1 && sw.lose2.down.length === 2);
  assert.ok(sw.lose2.note.includes("N+2"));
});
ok("shared-fate sim: zone outage leaves one copy, bad config leaves none", () => {
  const sw = Object.fromEntries(SHARED_SIM.switches.map((s) => [s.id, s]));
  assert.deepEqual(sw.zone1.down, ["a1", "a2"]);
  assert.equal(sw.zone1.weights.p3, 1);
  assert.deepEqual(sw.config.down, ["a1", "a2", "a3"]);
  assert.equal(sw.config.weights.err, 1);
  assert.ok(sw.config.weights.p1 === 0 && sw.config.weights.p2 === 0 && sw.config.weights.p3 === 0);
});
ok("layers board has 7 rows, 2 columns of equal length; active-active board has 5 rows", () => {
  const b4 = L.steps[4].board;
  assert.equal(b4.compare.rows.length, 7);
  assert.equal(b4.compare.notes.length, 7);
  for (const c of b4.columns) assert.equal(b4.cards.filter((x) => x.col === c.id).length, 7);
  const b6 = L.steps[6].board;
  assert.equal(b6.compare.rows.length, 5);
  assert.equal(b6.compare.notes.length, 5);
  for (const c of b6.columns) assert.equal(b6.cards.filter((x) => x.col === c.id).length, 5);
});
ok("layers board covers the required layers and at least two non-hardware ones", () => {
  const t = JSON.stringify(L.steps[4].board).toLowerCase();
  for (const w of ["dns", "balancer", "app", "cache", "database", "zone", "config", "certificate", "people"])
    assert.ok(t.includes(w), w);
});
ok("pick board has the five scenarios, each with a reason", () => {
  const o = L.steps[8].board.options;
  assert.equal(o.length, 5);
  for (const x of o)
    assert.ok(
      x.rows.some((r) => r[0] === "Why" && r[1].length > 20),
      x.id,
    );
});
ok("walkthrough has 5 moves in order and ends with residual risks", () => {
  const s = L.steps[9];
  assert.deepEqual(
    s.focus.map((f) => f.id),
    ["m1", "m2", "m3", "m4", "m5"],
  );
  const last = s.focus[4].text.toLowerCase();
  for (const w of ["still at risk", "config", "region", "human"]) assert.ok(last.includes(w), w);
  assert.ok(!s.callout);
  const spofs = s.focus.map((f) => parseInt(f.view.metrics.spofs[0], 10));
  assert.deepEqual(spofs, [4, 3, 2, 1, 0]);
});
console.log(`${n} checks passed`);

ok("opening page: a Watch path and a Redundancy scene, every stage and result has words", () => {
  const o = L.steps[0].overview;
  assert.deepEqual(o.workflow.map((p) => p.name), ["Watch", "Redundancy"]);
  const [path, modes] = o.workflow.map((p) => p.scene);
  assert.deepEqual([path.kind, modes.kind], ["spof-wait", "spof-wait"]);
  const combos = (spec) => spec.choices.reduce((all, ch) => all.flatMap((p) => ch.options.map(([v]) => ({ ...p, [ch.id]: v }))), [{}]);
  for (const spec of [path, modes])
    for (const pick of combos(spec)) {
      const run = runSpof(spec, pick);
      assert.ok(run.stages.length >= 3 && run.stages.every((id) => spec.say[id]?.title && spec.say[id]?.text), JSON.stringify(pick));
      const out = spec.out[run.outcome];
      assert.ok(out && out.title && out.cost && out.why.length, run.outcome);
      for (const st of run.stages) assert.ok(factsAt(spec, pick, st).every((f) => f.name && f.value), st);
    }
  // The story: the single App is the SPOF, a copy saves it, then the balancer is the next one.
  const run = runSpof(path, {});
  assert.deepEqual(run.stages, ["normal", "fail", "add", "again", "next"]);
  assert.ok(factsAt(path, {}, "fail")[1].bad && !factsAt(path, {}, "again")[1].bad && factsAt(path, {}, "next")[1].bad);
  assert.equal(runSpof(modes, { mode: "ap", tested: "no" }).stages.at(-1), "stuck");
  assert.equal(runSpof(modes, { mode: "ap", tested: "yes" }).stages.at(-1), "switch");
  assert.equal(runSpof(modes, { mode: "aa", tested: "no" }).outcome, "aa");
});
