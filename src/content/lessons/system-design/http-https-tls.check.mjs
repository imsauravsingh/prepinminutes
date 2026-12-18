// Checks for the HTTP, HTTPS & TLS lesson.
// Run: node --import <ts+alias resolver> src/content/lessons/system-design/http-https-tls.check.mjs
import assert from "node:assert/strict";
import { httpLesson as L, HEADER_CARDS, HTTP_INFOGRAPHIC as G } from "./http-https-tls.ts";
import { runTls, runWeb, TLS_STEPS } from "../../../components/workflow/netRules.ts";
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
ok("every step is an overview, a board or a diagram, only one of them", () => {
  for (const [k, st] of L.steps.entries())
    assert.equal([st.overview, st.board, st.show.length].filter(Boolean).length, 1, `step ${k + 1}`);
});
ok("opening page: compare first, then three workflow tabs, the two lists for each, and when to use them", () => {
  const o = L.steps[0].overview;
  assert.deepEqual(
    o.workflow.map((p) => p.name),
    ["Compare", "HTTP", "HTTPS", "TLS"],
  );
  const compare = o.workflow[0].map;
  assert.equal(compare.views, 1);
  assert.deepEqual(
    compare.levels[0].sections.map((s) => s.title),
    ["HTTP", "TLS", "HTTPS", "How they differ"],
  );
  assert.deepEqual(
    o.workflow.slice(1).map((p) => p.scene.kind),
    ["web-wait", "web-wait", "tls-wait"],
  );
  assert.equal(o.infographic, G);
  assert.deepEqual(
    G.panels.map((p) => p.kind),
    ["split", "split", "split", "when"],
  );
  for (const p of G.panels.slice(0, 3)) {
    assert.deepEqual(
      p.sides.map((s) => s.tint),
      ["blue", "pink"],
    );
    for (const side of p.sides) assert.ok(side.svg.startsWith("<svg") && side.chips.every((c) => c.tip));
  }
  for (const col of G.panels[3].columns) assert.ok(col.items.length && col.items.every((i) => i.place && i.pick && i.why));
});
ok("web scenes: HTTP leaks and can be changed, HTTPS hides, catches and refuses", () => {
  const [, http, https] = L.steps[0].overview.workflow.map((p) => p.scene);
  for (const spec of [http, https])
    for (const path of ["none", "snoop", "change"])
      for (const cert of ["valid", "expired", "fake"]) {
        const run = runWeb(spec, path, cert);
        assert.ok(run.beats.every((b) => b.title && b.text), `${spec.heading} ${path} ${cert}`);
        assert.ok(run.messages.every((m) => Math.abs(m.from - m.to) === 1 && m.end <= run.end));
        // A bad certificate stops the login from ever being sent.
        assert.equal(run.got === null, spec.secure && cert !== "valid");
      }
  assert.equal(runWeb(http, "snoop", "valid").outcome, "stolen");
  assert.equal(runWeb(http, "change", "valid").outcome, "changed");
  assert.equal(runWeb(https, "change", "valid").outcome, "caught");
  assert.ok(!JSON.stringify(https.locked).includes("password"));
  // A fake certificate from the middle never reaches the real server.
  assert.ok(runWeb(https, "snoop", "fake").messages.every((m) => m.to !== 2));
});
ok("TLS scene: steps in TLS 1.3 order, both sides proven only with mTLS", () => {
  const spec = L.steps[0].overview.workflow[3].scene;
  for (const use of ["web", "db", "mail", "mtls"]) {
    const run = runTls(spec, use);
    const times = TLS_STEPS.map((s) => run.steps[s]);
    assert.deepEqual(times, [...times].sort((a, b) => a - b), use);
    assert.ok(run.beats.every((b) => b.title && b.text), use);
    assert.equal(run.clientProved !== null, use === "mtls");
    assert.ok(!run.clientProved || run.clientProved < run.steps.data);
    assert.equal(run.helloAt > 0, use === "db" || use === "mail");
  }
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
