// Checks for the Horizontal vs Vertical Scaling lesson: contract objectives, shown nodes, and
// that every Try It step's written numbers equal what the rules compute.
import assert from "node:assert/strict";
import { scalingLesson as L } from "./horizontal-vs-vertical-scaling.ts";
import { scalingRules as R, challenge } from "../../../components/lessons/rules/scaling.ts";
import { runScale, scaleFacts } from "../../../components/workflow/scaleRules.ts";
import { getRules } from "../../../components/lessons/rules/index.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const text = (s) => [s.title, ...s.text, s.note?.text ?? ""].join(" ").toLowerCase();

ok("rules module is registered and there are 9 steps with the planned engines", () => {
  assert.equal(L.config.rules, "scaling");
  assert.ok(getRules("scaling"));
  assert.equal(L.steps.length, 9);
  const engine = (s) => (s.board ? `board:${s.board.mode}` : s.config ? "tryit" : "diagram");
  assert.deepEqual(L.steps.map(engine), [
    "diagram",
    "tryit",
    "tryit",
    "tryit",
    "diagram",
    "board:columns",
    "board:pick",
    "tryit",
    "board:flip",
  ]);
});
ok("every shown node, flow end, link end and badge target exists", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    for (const f of s.flows ?? []) assert.ok(s.show.includes(f.from) && s.show.includes(f.to), `${f.from}>${f.to}`);
    for (const id of [...Object.keys(s.badges ?? {}), ...Object.keys(s.meters ?? {})]) assert.ok(s.show.includes(id), id);
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("controls: slider values, sizes, 1-4 servers, crash event; every step's start values are valid", () => {
  const c = Object.fromEntries(L.config.controls.map((x) => [x.id, x]));
  assert.ok(c.traffic.values.includes(3600) && c.traffic.values.includes(7200) && c.traffic.values.includes(5000));
  assert.deepEqual(
    c.size.options.map((o) => o.value),
    ["s", "m", "l"],
  );
  assert.equal(c.servers.min, 1);
  assert.equal(c.servers.max, 4);
  assert.equal(c.crash.kind, "event");
  for (const s of L.steps.filter((x) => x.config)) {
    assert.ok(c.traffic.values.includes(s.config.set.traffic), s.title);
    assert.ok(s.config.set.servers >= 1 && s.config.set.servers <= 4);
    assert.ok(["s", "m", "l"].includes(s.config.set.size));
    for (const id of [...(s.config.lock ?? []), ...(s.config.hide ?? [])]) assert.ok(c[id], id);
    assert.ok(c[s.config.try.control]);
  }
});
ok("written numbers on every Try It step equal the rules' result at step entry", () => {
  for (const s of L.steps.filter((x) => x.config)) {
    const v = s.config.set;
    const { view } = R.resolve(s, v, R.initRuntime(v));
    assert.deepEqual(s.metrics, view.metrics, `${s.title}: metrics`);
    assert.deepEqual(s.meters, view.meters, `${s.title}: meters`);
    assert.deepEqual(s.badges ?? {}, view.badges, `${s.title}: badges`);
    assert.deepEqual(s.state, view.state, `${s.title}: state`);
    assert.deepEqual(s.captions, view.captions, `${s.title}: captions`);
    assert.deepEqual([...s.show].sort(), [...view.show].sort(), `${s.title}: show`);
  }
});
ok("O1: step 1 has a traffic slider only and defines both terms", () => {
  const s = L.steps[1];
  assert.deepEqual(s.config.hide.sort(), ["crash", "servers", "size"]);
  const t = text(s);
  assert.match(t, /scale up.*bigger machine/);
  assert.match(t, /scale out.*more machines/);
});
ok("O2: scale-up step locks servers at 1 and offers size and crash", () => {
  const s = L.steps[2];
  assert.deepEqual(s.config.lock, ["servers"]);
  assert.equal(s.config.set.servers, 1);
  assert.ok(!(s.config.hide ?? []).includes("crash"));
  assert.match(text(s), /single point of failure|goes down/);
});
ok("O3: scale-out step locks size; step 4 states stateless as a requirement, without teaching it", () => {
  assert.deepEqual(L.steps[3].config.lock, ["size"]);
  const t = text(L.steps[4]);
  assert.match(t, /stateless/);
  assert.match(t, /load balancer/);
  assert.ok(L.steps[4].text.join(" ").length < 700, "mention, not a lesson");
});
ok("O4: comparison has the six rows and 6 cards per column; pick has 3-4 cases each with a reason", () => {
  const b = L.steps[5].board;
  assert.equal(b.compare.rows.length, 6);
  for (const col of b.columns) assert.equal(b.cards.filter((c) => c.col === col.id).length, 6);
  assert.equal(b.compare.notes.length, 6);
  const p = L.steps[6].board;
  assert.ok(p.options.length >= 3 && p.options.length <= 4);
  assert.ok(p.options.some((o) => o.id === p.start));
  for (const o of p.options) assert.ok(o.rows.some(([k]) => k === "Why") && o.verdict);
});
ok("O5: the challenge is solvable two ways and the written numbers agree", () => {
  const s = L.steps[7];
  const { traffic, budget } = s.config.set;
  assert.equal(traffic, 5000);
  assert.equal(budget, 20);
  assert.deepEqual(s.config.lock, ["traffic"]);
  const pass = [];
  for (const size of ["s", "m", "l"])
    for (const servers of [1, 2, 3, 4]) if (challenge({ traffic, budget, size, servers }).met) pass.push(`${size}${servers}`);
  assert.deepEqual(pass.sort(), ["l3", "m4"]);
  // the 'Say it' numbers: four medium after a loss = 3 x 2000 = 6000, 5000 / 6000 = 83%, cost 4 x 2.5 = 10x; three large = 18x
  const flip = L.steps[8].board.cards.find((c) => c.id === "a4").back;
  assert.match(flip, /83%/);
  assert.match(flip, /10x/);
  assert.match(flip, /18x/);
  assert.equal(Math.round((5000 / 6000) * 100), 83);
  assert.equal(4 * 2.5, 10);
  assert.equal(3 * 6, 18);
  assert.equal(L.steps[8].board.cards.filter((c) => /^a\d$/.test(c.id)).length, 4);
});
ok("step 5 note numbers: Medium 2x for 2.5x, Large 4x for 6x", () => {
  const t = L.steps[2].text.join(" ");
  assert.match(t, /Medium has 2x the capacity for 2\.5x the cost/);
  assert.match(t, /Large has 4x the capacity for 6x/);
});
ok("no AI topics, learned counters are monotonic and within the learn list", () => {
  let prev = 0;
  for (const s of L.steps) {
    assert.ok(s.learned >= prev && s.learned <= L.learn.length);
    prev = s.learned;
  }
  assert.equal(prev, L.learn.length);
  assert.doesNotMatch(JSON.stringify(L).toLowerCase(), /\b(llm|rag|gpt|embedding)\b/);
});
console.log(`${n} checks passed`);

ok("opening page: Compare (4 moments, side by side), a Scale up and a Scale out scene, every stage and result has words", () => {
  const o = L.steps[0].overview;
  assert.deepEqual(o.workflow.map((p) => p.name), ["Compare", "Vertical (scale up)", "Horizontal (scale out)"]);
  const [cmp, up, out] = o.workflow.map((p) => p.scene);
  assert.deepEqual([cmp.kind, up.kind, out.kind], ["scale-wait", "scale-wait", "scale-wait"]);
  assert.equal(cmp.topic, "both");
  const cr = runScale(cmp, {});
  assert.deepEqual(cr.stages, ["start", "busy", "limit", "break"]);
  assert.ok(cr.stages.every((id) => cmp.say[id]?.title && cmp.say[id]?.text && scaleFacts(cmp, {}, id).every((f) => f.name && f.value)));
  assert.ok(cmp.out[cr.outcome].why.length === 3);
  assert.ok(scaleFacts(cmp, {}, "limit")[0].bad && !scaleFacts(cmp, {}, "limit")[1].bad);
  assert.ok(scaleFacts(cmp, {}, "break")[0].bad && !scaleFacts(cmp, {}, "break")[1].bad);
  const combos = (spec) => spec.choices.reduce((all, ch) => all.flatMap((p) => ch.options.map(([v]) => ({ ...p, [ch.id]: v }))), [{}]);
  for (const spec of [up, out])
    for (const pick of combos(spec)) {
      const run = runScale(spec, pick);
      assert.ok(run.stages.every((id) => spec.say[id]?.title && spec.say[id]?.text), JSON.stringify(pick));
      const r = spec.out[run.outcome];
      assert.ok(r && r.title && r.cost && r.why.length, run.outcome);
      for (const st of run.stages) assert.ok(scaleFacts(spec, pick, st).every((f) => f.name && f.value), st);
    }
  // The story: scale up runs out and goes down; scale out survives a crash.
  assert.equal(runScale(up, { peak: "500", crash: "no" }).outcome, "up-limit");
  assert.equal(runScale(up, { peak: "300", crash: "no" }).outcome, "up-ok");
  assert.ok(scaleFacts(up, { peak: "500" }, "bigger")[1].bad);
  assert.ok(scaleFacts(up, { peak: "500" }, "crash")[1].bad);
  assert.ok(!scaleFacts(out, { peak: "500" }, "crash")[1].bad);
  assert.equal(runScale(out, { peak: "500" }).boxes, 6);
  assert.ok(L.steps[0].overview.infographic.panels.length === 3);
});
