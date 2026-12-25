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

ok("every step has rich right-panel HTML with allowed tags/attrs/classes and zero raw backticks", () => {
  const allowedTags = new Set(["div", "span", "small", "b", "strong", "i", "em", "code", "br", "p", "ul", "ol", "li"]);
  const allowedAttrs = new Set(["class", "data-kind", "data-tone", "aria-hidden"]);
  const allowedClasses = new Set(["rp-pill", "rp-flow", "rp-card", "rp-out-ok", "rp-out-bad", "rp-out-warn"]);
  for (const s of L.steps) {
    const joined = s.text.join("\n");
    assert.ok(!joined.includes("`"), `${s.short}: contains raw backtick`);
    assert.ok(joined.includes('class="rp-pill"'), `${s.short}: missing rp-pill`);
    assert.ok(joined.includes('class="rp-flow"'), `${s.short}: missing rp-flow`);
    assert.ok(joined.includes('data-kind="tip"') && joined.includes("Think of it like"), `${s.short}: missing analogy tip card`);
    for (const m of joined.matchAll(/<\/?([a-zA-Z0-9]+)([^>]*)>/g)) {
      const [, tag, attrs] = m;
      assert.ok(allowedTags.has(tag), `${s.short}: disallowed tag <${tag}>`);
      for (const a of attrs.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) {
        const [, name, val] = a;
        assert.ok(allowedAttrs.has(name), `${s.short}: disallowed attr ${name}`);
        if (name === "class") {
          for (const cls of val.split(/\s+/).filter(Boolean)) {
            assert.ok(allowedClasses.has(cls), `${s.short}: disallowed class ${cls}`);
          }
        }
      }
    }
  }
});

ok("all required full forms are spelled out in the lesson", () => {
  const allText = [L.subtitle, ...L.learn, ...L.steps.flatMap((s) => s.text)].join(" ");
  for (const term of [
    "SQL (Structured Query Language)",
    "NoSQL (Not Only SQL)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "BASE (Basically Available, Soft state, Eventual consistency)",
    "OLTP (Online Transaction Processing)",
    "OLAP (Online Analytical Processing)",
    "JOIN",
    "KV (Key-Value)",
    "JSON (JavaScript Object Notation)",
    "TTL (Time To Live)",
  ]) {
    assert.ok(allText.includes(term), `missing full form: ${term}`);
  }
});

console.log(`${n} checks passed`);
