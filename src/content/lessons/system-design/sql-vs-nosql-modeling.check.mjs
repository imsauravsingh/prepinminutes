// Checks for the Database Types lesson: every PrepDB scene refers only to tables, rows and frames that exist.
import assert from "node:assert/strict";
import { sqlNosqlLesson as L } from "./sql-vs-nosql-modeling.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

ok("every step is one PrepDB scene", () => {
  for (const s of L.steps) assert.ok(s.database?.kind === "database", s.short);
});
for (const s of L.steps) {
  const frames = s.database.scenarios[0].frames;
  ok(`${s.short}: tables, rows, flights, links and stages are consistent`, () => {
    frames.forEach((f, i) => {
      const names = new Set(f.tables.map((t) => t.name));
      assert.equal(names.size, f.tables.length, `${s.short}#${i}: duplicate table`);
      const has = (key) => {
        const [t, r] = [key.slice(0, key.lastIndexOf("/")), key.slice(key.lastIndexOf("/") + 1)];
        return f.tables.some((tb) => tb.name === t && tb.rows.some((row) => row.id === r));
      };
      for (const t of f.tables) {
        const ids = t.rows.map((r) => r.id);
        assert.equal(new Set(ids).size, ids.length, `${s.short}#${i}: duplicate row in ${t.name}`);
        for (const r of t.rows) {
          assert.equal(r.cells.length, t.columns.length, `${s.short}#${i} ${t.name}/${r.id}: cells`);
          if (r.opens !== undefined) assert.ok(r.opens >= 0 && r.opens < frames.length, `${s.short}: opens`);
        }
        for (const id of [...(t.highlighted ?? []), ...(t.wrong ?? [])]) assert.ok(ids.includes(id), `${s.short}#${i}: ${t.name}/${id}`);
        for (const key of t.linkFrom ?? []) assert.ok(has(key), `${s.short}#${i}: linkFrom ${key}`);
      }
      for (const fl of f.flights ?? []) assert.ok(has(fl.from) && has(fl.to), `${s.short}#${i}: flight ${fl.from}>${fl.to}`);
      for (const c of f.callouts ?? []) assert.ok(["app", "source", "result"].includes(c.at) || names.has(c.at), `${s.short}#${i}: callout ${c.at}`);
    });
    const cols = new Map();
    for (const f of frames)
      for (const t of f.tables) {
        const key = t.columns.join("|");
        assert.equal(cols.get(t.name) ?? key, key, `${s.short}: table "${t.name}" has different columns in two frames`);
        cols.set(t.name, key);
      }
    const stages = s.database.plain?.stages ?? [];
    assert.ok(stages.length >= 1 && stages[0].from === 0);
    stages.forEach((st, i) => i && assert.ok(st.from > stages[i - 1].from));
    assert.ok(stages.at(-1).from < frames.length);
  });
}
console.log(`${n} checks passed`);
