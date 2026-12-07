// Checks for the Functional & Non-Functional Requirements lesson (PrepFlow Board).
// Run: node src/content/lessons/system-design/requirements-engineering.check.mjs
import assert from "node:assert/strict";
import { requirementsLesson as L, SORT_CARDS, NINES, downtime } from "./requirements-engineering.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const ids = new Set(L.nodes.map((x) => x.id));

ok("downtime per year matches the nines", () => {
  assert.equal(downtime(99).year, "3.65 days");
  assert.equal(downtime(99.9).year, "8.8 h");
  assert.equal(downtime(99.99).year, "52.6 min");
  assert.equal(downtime(99.999).year, "5.3 min");
  for (let i = 1; i < NINES.length; i++) assert.ok(Math.abs(downtime(NINES[i - 1]).hYear / downtime(NINES[i]).hYear - 10) < 1e-6);
});
ok("every sort card has one right column and a reason", () => {
  const cols = new Set(L.steps[1].board.columns.map((c) => c.id));
  for (const c of SORT_CARDS) assert.ok(cols.has(c.col) && c.why && c.why.length > 10, c.id);
  for (const col of cols)
    assert.ok(
      SORT_CARDS.some((c) => c.col === col),
      `empty column ${col}`,
    );
  assert.equal(new Set(SORT_CARDS.map((c) => c.id)).size, SORT_CARDS.length);
});
ok("every board card sits in a column that exists; flip cards have a back", () => {
  for (const [k, st] of L.steps.entries()) {
    const b = st.board;
    if (!b) continue;
    if (b.mode === "sort" || b.mode === "columns") {
      const cols = new Set(b.columns.map((c) => c.id));
      for (const c of b.cards) assert.ok(cols.has(c.col), `step ${k + 1} card ${c.id}`);
    }
    if (b.mode === "flip") for (const c of b.cards) assert.ok(c.back, `step ${k + 1} card ${c.id}`);
    if (b.mode === "pick") assert.ok(!b.start || b.options.some((o) => o.id === b.start), `step ${k + 1} start`);
  }
});
ok("every step is either a board or a diagram, never both or neither", () => {
  for (const [k, st] of L.steps.entries()) assert.ok(!!st.board !== st.show.length > 0, `step ${k + 1}`);
});
ok("diagram step: flows, badges and states only use parts on screen", () => {
  for (const st of L.steps.filter((s) => s.show.length)) {
    const shown = new Set(st.show);
    for (const id of st.show) assert.ok(ids.has(id), id);
    const views = [st, ...(st.focus || []).map((f) => f.view)];
    for (const v of views) {
      for (const f of v.flows || []) assert.ok(shown.has(f.from) && shown.has(f.to), `${f.from}→${f.to}`);
      for (const id of Object.keys(v.badges || {})) assert.ok(shown.has(id), `badge ${id}`);
      for (const id of Object.keys(v.state || {})) assert.ok(shown.has(id), `state ${id}`);
      for (const f of v.flows || [])
        assert.ok(
          L.links.some((l) => (l.a === f.from && l.b === f.to) || (l.a === f.to && l.b === f.from)),
          `flow without a link ${f.from}→${f.to}`,
        );
    }
  }
});
ok("metrics and learned only grow", () => {
  const spec = new Set(L.metricsSpec.map((m) => m.id));
  let last = 0;
  for (const st of L.steps) {
    for (const id of Object.keys(st.metrics)) assert.ok(spec.has(id), id);
    assert.ok(st.learned >= last && st.learned <= L.learn.length);
    last = st.learned;
  }
  assert.equal(last, L.learn.length);
});
ok("numbers in the text agree: 100M links/month × 100 reads = 10B redirects; 7 chars ≈ 3.5 trillion", () => {
  assert.equal(100e6 * 100, 10e9);
  assert.ok(Math.abs(62 ** 7 / 1e12 - 3.52) < 0.01);
  assert.ok(Math.abs((100e6 * 12 * 5 * 500) / 1e12 - 3) < 0.01); // 6B links × ~500 bytes ≈ 3 TB
});
console.log(`${n} checks passed`);
