// Checks for the Client–Server & Request Lifecycle lesson.
// Run: node --import <ts+alias resolver> src/content/lessons/system-design/client-server-request-lifecycle.check.mjs
import assert from "node:assert/strict";
import { clientServerLesson as L, WHERE_CARDS } from "./client-server-request-lifecycle.ts";
import { clientServerRules as R, timing } from "../../../components/lessons/rules/client-server.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const ids = new Set(L.nodes.map((x) => x.id));
const linked = (a, b) => L.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
const combos = [];
for (const far of [false, true])
  for (const reuse of [false, true]) for (const cache of [false, true]) combos.push({ far, reuse, cache });

ok("the timings match what the lesson text says", () => {
  assert.equal(timing({}).total, 95);
  assert.equal(timing({ far: true }).total, 485);
  assert.equal(timing({ far: true, reuse: true }).total, 165);
  assert.equal(timing({ cache: true }).total, 86);
});
ok("distance never helps; reuse and cache never hurt", () => {
  for (const v of combos) {
    assert.ok(timing({ ...v, far: true }).total >= timing({ ...v, far: false }).total);
    assert.ok(timing({ ...v, reuse: true }).total <= timing({ ...v, reuse: false }).total);
    assert.ok(timing({ ...v, cache: true }).total <= timing({ ...v, cache: false }).total);
  }
});
ok(
  "board cards sit in real columns; compare rows line up; flip cards have backs; sort cards have reasons; pick start exists",
  () => {
    for (const [k, st] of L.steps.entries()) {
      const b = st.board;
      if (!b) continue;
      if (b.mode === "sort" || b.mode === "columns") {
        const cols = new Set(b.columns.map((c) => c.id));
        for (const c of b.cards) assert.ok(cols.has(c.col), `step ${k + 1} card ${c.id}`);
        if (b.compare)
          for (const col of cols)
            assert.equal(b.cards.filter((c) => c.col === col).length, b.compare.rows.length, `step ${k + 1} ${col}`);
      }
      if (b.mode === "flip") for (const c of b.cards) assert.ok(c.back, `step ${k + 1} card ${c.id}`);
      if (b.mode === "pick") assert.ok(b.options.some((o) => o.id === b.start));
    }
    for (const c of WHERE_CARDS) assert.ok(c.why && c.why.length > 10, c.id);
  },
);
ok("every step is either a board or a diagram, never both or neither", () => {
  for (const [k, st] of L.steps.entries()) assert.ok(!!st.board !== st.show.length > 0, `step ${k + 1}`);
});
ok("diagram steps, tap targets and every Try It setting only draw linked parts that are on screen", () => {
  const views = [];
  for (const st of L.steps.filter((s) => s.show.length)) {
    views.push(st);
    for (const f of st.focus || []) views.push({ ...st, ...f.view });
  }
  for (const st of L.steps.filter((s) => s.config)) for (const v of combos) views.push(R.resolve(st, v, null).view);
  for (const v of views) {
    const shown = new Set(v.show);
    for (const id of v.show) assert.ok(ids.has(id), id);
    for (const f of v.flows || []) assert.ok(shown.has(f.from) && shown.has(f.to) && linked(f.from, f.to), `${f.from}→${f.to}`);
    for (const id of [...Object.keys(v.badges || {}), ...Object.keys(v.state || {})]) assert.ok(shown.has(id), id);
  }
});
ok("Try It steps start from exactly what the rules draw", () => {
  for (const st of L.steps.filter((s) => s.config)) {
    const { view } = R.resolve(st, st.config.set, null);
    assert.deepEqual(view.show, st.show);
    assert.deepEqual(view.flows, st.flows);
  }
});
ok("metrics are known and learned only grows to the end", () => {
  const spec = new Set(L.metricsSpec.map((m) => m.id));
  let last = 0;
  for (const st of L.steps) {
    for (const id of Object.keys(st.metrics)) assert.ok(spec.has(id), id);
    assert.ok(st.learned >= last && st.learned <= L.learn.length);
    last = st.learned;
  }
  assert.equal(last, L.learn.length);
});
console.log(`${n} checks passed`);
