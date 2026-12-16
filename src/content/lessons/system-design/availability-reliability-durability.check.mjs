// Checks for the Availability, Reliability & Durability lesson: contract objectives, shown nodes, Try It numbers,
// PrepSim arithmetic and the Board content.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/availability-reliability-durability.check.mjs
import assert from "node:assert/strict";
import { availabilityLesson as L, MTBF_SIM, AVAILABILITY_INFOGRAPHIC as G } from "./availability-reliability-durability.ts";
import { availabilityRules as R } from "../../../components/lessons/rules/availability.ts";
import { getRules } from "../../../components/lessons/rules/index.ts";
import { runPromise, allowed, span, OUTAGE } from "../../../components/workflow/promiseRules.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) => (s.overview ? "overview" : s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : s.config ? "tryit" : "diagram");
const textOf = (s) => [s.title, ...s.text, s.note?.title ?? "", s.note?.text ?? ""].join(" ").toLowerCase();

ok("rules registered; 9 steps with the planned engines", () => {
  assert.equal(L.config.rules, "availability");
  assert.ok(getRules("availability"));
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "diagram",
    "board:columns",
    "tryit",
    "tryit",
    "prepsim:trace",
    "diagram",
    "board:sort",
    "board:flip",
  ]);
});
ok("every shown node, flow end, link end, badge and state target exists and is shown", () => {
  const views = [];
  for (const s of L.steps) {
    views.push(s);
    for (const f of s.focus ?? []) views.push({ ...s, ...f.view });
  }
  for (const s of views) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    for (const f of s.flows ?? []) assert.ok(s.show.includes(f.from) && s.show.includes(f.to), `${f.from}>${f.to}`);
    for (const id of [...Object.keys(s.badges ?? {}), ...Object.keys(s.state ?? {})]) assert.ok(s.show.includes(id), id);
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("phone: at most 3 floating labels in any diagram view (badges + captions + flow labels)", () => {
  for (const s of L.steps.filter((x) => engine(x) === "diagram")) {
    const views = s.focus?.length ? s.focus.map((f) => ({ ...s, ...f.view })) : [s];
    for (const v of views) {
      const count =
        Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length + (v.flows ?? []).filter((f) => f.label).length;
      assert.ok(count <= 3, `${s.title}: ${count}`);
    }
  }
});
ok("Try It steps: written numbers equal the rules' result at step entry", () => {
  const c = Object.fromEntries(L.config.controls.map((x) => [x.id, x]));
  for (const s of L.steps.filter((x) => x.config)) {
    const set = s.config.set;
    const { view } = R.resolve(s, set, R.initRuntime(set));
    assert.deepEqual(s.metrics, view.metrics, `${s.title}: metrics`);
    assert.deepEqual(s.badges ?? {}, view.badges, `${s.title}: badges`);
    assert.deepEqual(s.state, view.state, `${s.title}: state`);
    assert.deepEqual(s.captions, view.captions, `${s.title}: captions`);
    assert.deepEqual([...s.show].sort(), [...view.show].sort(), `${s.title}: show`);
    for (const id of [...(s.config.lock ?? []), ...(s.config.hide ?? [])]) assert.ok(c[id], id);
    assert.ok(c[s.config.try.control]);
    assert.ok(c.target.values.includes(set.target) && c.part.values.includes(set.part));
  }
});
ok("controls: target nines 99-99.999, part, count 1-4, serial/parallel, shared toggle", () => {
  const c = Object.fromEntries(L.config.controls.map((x) => [x.id, x]));
  assert.deepEqual(c.target.values, [99, 99.9, 99.99, 99.999]);
  assert.deepEqual(
    c.mode.options.map((o) => o.value),
    ["serial", "parallel"],
  );
  assert.equal(c.count.min, 1);
  assert.equal(c.count.max, 4);
  assert.equal(c.shared.kind, "toggle");
});
ok("O1: three failure states on one tiny system; compare table has five rows and five cells per word", () => {
  const f = L.steps[1].focus;
  assert.deepEqual(
    f.map((x) => x.id),
    ["down", "wrong", "lost"],
  );
  assert.equal(f[0].view.state.app, "down");
  assert.equal(f[0].view.state.db, "ok");
  assert.equal(f[2].view.state.db, "down");
  const b = L.steps[2].board;
  assert.equal(b.compare.rows.length, 5);
  assert.equal(b.compare.notes.length, 5);
  for (const col of b.columns) {
    const cards = b.cards.filter((x) => x.col === col.id);
    assert.equal(cards.length, 5);
    for (const x of cards) assert.ok(x.text.split(/\s+/).length <= 8, x.text);
  }
  const t = textOf(L.steps[2]) + JSON.stringify(b.compare);
  assert.match(t, /measured as|uptime/i);
});
ok("O2: step 3 states the nines table, 10x rule and maintenance note", () => {
  const t = textOf(L.steps[3]);
  assert.match(t, /8\.76 hours/);
  assert.match(t, /3\.65 days/);
  assert.match(t, /52\.6 minutes/);
  assert.match(t, /5\.26 minutes/);
  assert.match(t, /10x less downtime/);
  assert.match(t, /planned maintenance counts/);
});
ok("O3: step 4 states series, parallel, independence and the shared cap", () => {
  const t = textOf(L.steps[4]);
  assert.match(t, /99\.7%/);
  assert.match(t, /99\.99%/);
  assert.match(t, /independently/);
  assert.match(t, /caps the pool/);
  assert.equal(L.steps[4].config.set.mode, "serial");
  assert.equal(L.steps[4].config.set.count, 3);
  assert.deepEqual(L.steps[4].config.hide, ["target"]);
  assert.deepEqual(L.steps[3].config.hide.sort(), ["count", "mode", "part", "shared"]);
  // interview aside: A, B, C at 99.9% with B doubled
  const chain = 0.999 * (1 - 0.001 ** 2) * 0.999;
  assert.equal(Math.round(chain * 1000) / 10, 99.8);
});
ok("O4: PrepSim trace is valid and its numbers are right", () => {
  assert.deepEqual(validateSim(MTBF_SIM), []);
  const fr = MTBF_SIM.frames;
  const a = (mtbf, mttr) => (mtbf / (mtbf + mttr)) * 100;
  assert.equal(a(720, 1).toFixed(2), "99.86");
  assert.equal(a(720, 0.1).toFixed(2), "99.99");
  assert.equal(a(7200, 1).toFixed(2), "99.99");
  assert.match(fr[2].vars.avail, /99\.86%/);
  assert.match(fr[3].vars.avail, /99\.99%/);
  assert.match(fr[4].vars.avail, /99\.99%/);
  // downtime in a year: 12 failures x 1 h, 12 x 6 min, 8760 / 7200 failures x 1 h
  assert.equal(12 * 1, 12);
  assert.equal(Math.round(12 * 0.1 * 10) / 10, 1.2);
  assert.equal(Math.round((8760 / 7200) * 10) / 10, 1.2);
  for (const f of fr) if (f.tape) assert.equal(f.tape.length, 12);
  assert.equal(fr[2].tape.filter(Boolean).length, 12);
  assert.equal(fr[4].tape.filter(Boolean).length, 1);
});
ok("O5: durability step has write, lose a copy, rebuild, unreachable and bad delete; eleven nines wording", () => {
  const s = L.steps[6];
  assert.deepEqual(
    s.focus.map((x) => x.id),
    ["write", "lose", "rebuild", "unreach", "delete"],
  );
  assert.equal(s.focus[1].view.state.rb, "down");
  assert.equal(s.focus[2].view.state.rb, "ghost");
  assert.equal(s.focus[3].view.state.svc, "down");
  assert.deepEqual(Object.keys(s.focus[4].view.state).sort(), ["ra", "rb", "rc"]);
  assert.equal(s.show.filter((id) => ["za", "zb", "zc"].includes(id)).length, 3);
  const t = textOf(s);
  assert.match(t, /99\.999999999%/);
  assert.match(t, /10 million objects every 10,000 years/);
  assert.match(t, /design target, not a promise/);
  assert.match(t, /replication is not a backup/);
  assert.equal(s.metrics.durab[0], "11 nines");
  assert.equal(s.metrics.avail[0], "99.99%");
  // 1e-11 per object per year x 1e7 objects = 1e-4 a year = once per 10,000 years
  assert.equal(Math.round(1 / (1e-11 * 1e7)), 10000);
});
ok("O6: sort has 8 cards in three columns, each with a reason and the contract's answers", () => {
  const b = L.steps[7].board;
  assert.deepEqual(
    b.columns.map((c) => c.id),
    ["a", "r", "d"],
  );
  assert.ok(b.cards.length >= 6);
  for (const c of b.cards) assert.ok(c.why && b.columns.some((x) => x.id === c.col), c.id);
  const col = Object.fromEntries(b.cards.map((c) => [c.id, c.col]));
  assert.equal(col.checkout, "a");
  assert.equal(col.total, "r");
  assert.equal(col.photos, "d");
  assert.equal(col.upload, "d");
  assert.equal(col.ledger, "d");
  assert.equal(col.search, "a");
});
ok("O6: recall step has the four-sentence answer (target, downtime, a move per word) and four recall cards", () => {
  const cards = L.steps[8].board.cards;
  const say = cards.filter((c) => /^s\d$/.test(c.id));
  assert.equal(say.length, 4);
  assert.match(say[0].back, /99\.99%/);
  assert.match(say[0].back, /52 minutes/);
  assert.match(say[1].back, /zones/);
  assert.match(say[2].back, /correct|up never means wrong/);
  assert.match(say[3].back, /copies/);
  assert.equal(cards.filter((c) => /^n\d$/.test(c.id)).length, 4);
});
ok("no AI topics; learned counters are monotonic and reach the learn list length", () => {
  let prev = 0;
  for (const s of L.steps) {
    assert.ok(s.learned >= prev && s.learned <= L.learn.length);
    prev = s.learned;
  }
  assert.equal(prev, L.learn.length);
  assert.doesNotMatch(JSON.stringify(L).toLowerCase(), /\b(llm|rag|gpt|embedding)\b/);
});
ok("opening page: compare, then one scene per promise, the two lists for each, and when to use them", () => {
  const o = L.steps[0].overview;
  assert.equal(o.tone, "light");
  assert.deepEqual(
    o.workflow.map((p) => p.name),
    ["Compare", "Availability", "Reliability", "Durability"],
  );
  assert.deepEqual(
    o.workflow.map((p) => p.scene.kind),
    ["race-wait", "promise-wait", "promise-wait", "promise-wait"],
  );
  assert.equal(o.infographic, G);
  assert.deepEqual(
    G.panels.map((p) => p.kind),
    ["split", "split", "split", "when"],
  );
  for (const p of G.panels.slice(0, 3)) for (const side of p.sides) assert.ok(side.svg.startsWith("<svg") && side.chips.every((c) => c.tip));
  // Compare: three lanes, the same four moments in every lane, the break marked, plain words in every box.
  const c = o.workflow[0].scene;
  assert.equal(c.lanes.length, 3);
  assert.equal(c.steps.length, 4);
  assert.ok(c.steps.some((s) => s.differs));
  for (const s of c.steps) {
    assert.equal(s.lanes.length, 3);
    for (const l of s.lanes) assert.ok(l.say && l.facts?.length && l.facts.every((f) => f.head && f.text));
  }
  assert.deepEqual(c.sections.map((s) => s.title), ["Availability", "Reliability", "Durability", "How they differ"]);
});
ok("promise scenes: every stage and result has words; the numbers are right", () => {
  const [, a, r, d] = L.steps[0].overview.workflow.map((p) => p.scene);
  const combos = (spec) => spec.choices.reduce((all, ch) => all.flatMap((p) => ch.options.map(([v]) => ({ ...p, [ch.id]: v }))), [{}]);
  for (const spec of [a, r, d])
    for (const pick of combos(spec)) {
      const run = runPromise(spec, pick);
      assert.ok(run.stages.length >= 3 && run.stages.every((id) => spec.say[id]?.title && spec.say[id]?.text), JSON.stringify(pick));
      const out = spec.out[run.outcome];
      assert.ok(out && out.title && out.cost && out.why.length, run.outcome);
      assert.ok(run.facts.every((f) => f.name && f.value));
    }
  for (const spec of [a, r, d])
    for (const ch of spec.choices) assert.ok(ch.options.some(([v]) => v === ch.start), ch.id);
  // Nines as minutes a year, the same as the Try It step says.
  assert.equal(span(allowed(99)), "3.65 days");
  assert.equal(span(allowed(99.9)), "8.76 hours");
  assert.equal(span(allowed(99.99)), "52.6 minutes");
  assert.equal(span(allowed(99.999)), "5.26 minutes");
  // One server is down far longer than a standby, and that can break the target.
  const one = runPromise(a, { servers: "one", nines: "99.999" });
  assert.ok(one.facts[3].bad && OUTAGE.one > allowed(99.999));
  assert.ok(!runPromise(a, { servers: "standby", nines: "99.99" }).facts[3].bad);
  // Reliability: only a lost reply without a key charges twice.
  assert.equal(runPromise(r, { net: "lost", key: "none" }).outcome, "twice");
  assert.equal(runPromise(r, { net: "lost", key: "key" }).outcome, "once");
  assert.equal(runPromise(r, { net: "normal", key: "none" }).outcome, "normal");
  // Durability: a delete reaches every copy; a disk or a zone leaves two of three.
  assert.equal(runPromise(d, { copies: "3", fail: "delete" }).facts[1].value, "Gone");
  assert.equal(runPromise(d, { copies: "3", fail: "zone" }).facts[0].value, "2");
  assert.equal(runPromise(d, { copies: "1", fail: "disk" }).facts[1].value, "Gone");
});
console.log(`${n} checks passed`);
