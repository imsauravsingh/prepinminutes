// Checks for the HTTP, HTTPS & TLS lesson.
// Run: node --import <ts+alias resolver> src/content/lessons/system-design/http-https-tls.check.mjs
import assert from "node:assert/strict";
import { httpLesson as L, HEADER_CARDS } from "./http-https-tls.ts";
import { httpRules as R, pageLoad } from "../../../components/lessons/rules/http.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const ids = new Set(L.nodes.map((x) => x.id));
const linked = (a, b) => L.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
const combos = [];
for (const version of ["h1", "h2", "h3"]) for (const tls13 of [false, true]) combos.push({ version, tls13 });

ok("the numbers match the lesson", () => {
  assert.equal(pageLoad({ version: "h1", tls13: false }).ms, 400);
  assert.equal(pageLoad({ version: "h2", tls13: true }).ms, 200);
  assert.equal(pageLoad({ version: "h3" }).ms, 150);
  assert.equal(pageLoad({ version: "h1" }).conns, 6);
});
ok("newer is never slower, and TLS 1.3 never slower than 1.2", () => {
  for (const tls13 of [false, true]) {
    const [a, b, c] = ["h1", "h2", "h3"].map((version) => pageLoad({ version, tls13 }).ms);
    assert.ok(a >= b && b >= c);
  }
  for (const version of ["h1", "h2"]) assert.ok(pageLoad({ version, tls13: true }).ms <= pageLoad({ version, tls13: false }).ms);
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
    for (const c of HEADER_CARDS) assert.ok(c.why && c.why.length > 10, c.id);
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
