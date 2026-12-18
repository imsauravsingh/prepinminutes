// Checks for the TCP vs UDP lesson.
// Run: node --import <ts+alias resolver> src/content/lessons/system-design/networking-protocols.check.mjs
import assert from "node:assert/strict";
import { tcpUdpLesson as L, APP_CARDS, TRANSPORT_INFOGRAPHIC as G } from "./networking-protocols.ts";
import { transportRules as R, transfer } from "../../../components/lessons/rules/transport.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const ids = new Set(L.nodes.map((x) => x.id));
const linked = (a, b) => L.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
const combos = [];
for (const udp of [false, true]) for (const loss of [0, 1, 5, 10, 20]) combos.push({ udp, loss });

ok("the numbers match what the lesson text says", () => {
  assert.equal(transfer({}).ms, 250);
  assert.equal(transfer({ udp: true }).ms, 200);
  assert.equal(transfer({ loss: 10 }).delivered, 100);
  assert.equal(transfer({ udp: true, loss: 10 }).delivered, 90);
});
ok("more loss: TCP never gets faster, UDP never delivers more", () => {
  for (let i = 1; i < 5; i++) {
    const L0 = [0, 1, 5, 10, 20][i - 1],
      L1 = [0, 1, 5, 10, 20][i];
    assert.ok(transfer({ loss: L1 }).ms >= transfer({ loss: L0 }).ms);
    assert.ok(transfer({ udp: true, loss: L1 }).delivered <= transfer({ udp: true, loss: L0 }).delivered);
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
    for (const c of APP_CARDS) assert.ok(c.why && c.why.length > 10, c.id);
  },
);
ok("every step is an overview, a board or a diagram, only one of them", () => {
  for (const [k, st] of L.steps.entries())
    assert.equal([st.overview, st.board, st.show.length].filter(Boolean).length, 1, `step ${k + 1}`);
});
ok("opening page: compare first, then TCP and UDP workflow tabs, and the infographic under them", () => {
  const o = L.steps[0].overview;
  assert.deepEqual(
    o.workflow.map((p) => p.name),
    ["Compare", "TCP", "UDP"],
  );
  const compare = o.workflow[0].scene;
  const tabs = o.workflow.slice(1).map((p) => p.map);
  assert.deepEqual(
    compare.steps.map((s) => s.name),
    ["Connect", "Send", "Packet 2 is lost", "What the app gets"],
  );
  assert.deepEqual(
    compare.steps.at(-1).lanes.map((l) => l.gets.join(",")),
    ["1,2,3", "1,,3"],
  );
  assert.deepEqual(
    compare.sections.map((s) => s.title),
    ["TCP", "UDP", "How they differ"],
  );
  for (const map of tabs) for (const l of map.levels) assert.ok(l.parts.every((p) => p.down && p.tool), map.title);
  assert.equal(o.infographic, G);
  for (const p of G.panels.filter((x) => x.kind === "split")) {
    assert.deepEqual(
      p.sides.map((s) => s.tint),
      ["blue", "pink"],
    );
    for (const side of p.sides) assert.ok(side.svg.startsWith("<svg") && side.chips.every((c) => c.tip));
  }
  const cases = G.panels.find((x) => x.kind === "tradeoff").items;
  assert.deepEqual(
    cases.map((x) => [x.context.split(":")[0], x.win]),
    [
      ["File download", "left"],
      ["Bank payment", "left"],
      ["Video call", "right"],
      ["Live game", "right"],
    ],
  );
});
ok("TCP and UDP tabs: the food app's services, and every link, stop and part ends on a real node and stage", () => {
  const [tcp, udp] = L.steps[0].overview.workflow.slice(1).map((p) => p.map);
  for (const [map, names] of [
    [tcp, ["Your Phone", "Internet", "Order Service", "Payment Service"]],
    [udp, ["Your Phone", "Internet", "Call Server", "Delivery Partner’s Phone"]],
  ]) {
    const titles = Object.values(map.nodes).map((x) => x.title);
    for (const name of names) assert.ok(titles.includes(name), name);
    for (const bad of ["Numbers", "Copy kept", "Header"]) assert.ok(!titles.includes(bad), bad);
    const real = (place) => {
      const [id, port] = place.split(".");
      const node = map.nodes[id];
      assert.ok(node, `${map.title}: ${place}`);
      if (port === undefined) return;
      const b = node.body;
      assert.ok(port === "back" ? b.reply : Number(port) < b.items.length, `${map.title}: ${place}`);
    };
    for (const l of map.links) [l.from, l.to].forEach(real);
    for (const t of map.trips) for (const x of t.stops) real(x.at);
    for (const l of map.levels) {
      for (const p of l.parts) [p.at].flat().forEach(real);
      assert.equal(l.notes.length, 1, `${map.title}: one line on the other protocol`);
    }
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
