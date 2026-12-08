// Checks for the Back-of-the-Envelope Estimation lesson.
// Run: node --import <ts+alias resolver> src/content/lessons/system-design/back-of-envelope-estimation.check.mjs
import assert from "node:assert/strict";
import { estimationLesson as L, SANITY_CARDS } from "./back-of-envelope-estimation.ts";
import { estimationRules as R, estimate, count, bytes } from "../../../components/lessons/rules/estimation.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const ids = new Set(L.nodes.map((x) => x.id));
const linked = (a, b) => L.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
const D = { links: 1e8, ratio: 100, size: 500, years: 5, hot: 0.2 };

ok("the URL shortener numbers match what the lesson text says", () => {
  const m = estimate(D);
  assert.equal(m.writes, 40);
  assert.equal(m.reads, 4000);
  assert.equal(count(m.peak), "10K");
  assert.equal(bytes(m.raw), "3 TB");
  assert.equal(bytes(m.stored), "9 TB");
  assert.equal(m.dbBoxes, 3);
  assert.equal(bytes(m.cacheMem), "40 GB");
  assert.equal(m.cacheBoxes, 1);
  assert.equal(m.servers, 3);
  assert.equal(bytes(m.bwOut), "5 MB");
});
ok("more links never need fewer servers, machines or cache", () => {
  const xs = [1e7, 1e8, 1e9, 1e10].map((links) => estimate({ ...D, links }));
  for (let i = 1; i < xs.length; i++)
    for (const k of ["servers", "dbBoxes", "cacheBoxes"]) assert.ok(xs[i][k] >= xs[i - 1][k], k);
});
ok("every board card sits in a column that exists; flip cards have a back; sort cards have a reason", () => {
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
  }
  for (const c of SANITY_CARDS) assert.ok(c.why && c.why.length > 10, c.id);
});
ok("every step is either a board or a diagram, never both or neither", () => {
  for (const [k, st] of L.steps.entries()) assert.ok(!!st.board !== st.show.length > 0, `step ${k + 1}`);
});
ok("diagram steps and every Try It setting only draw linked parts that are on screen", () => {
  const views = L.steps.filter((s) => s.show.length).map((s) => s);
  for (const st of L.steps.filter((s) => s.config)) {
    const ctl = (id) => L.config.controls.find((c) => c.id === id).values;
    const free = L.config.controls.map((c) => c.id).filter((id) => !(st.config.hide || []).includes(id));
    for (const id of free) for (const v of ctl(id)) views.push(R.resolve(st, { ...st.config.set, [id]: v }, null).view);
  }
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
