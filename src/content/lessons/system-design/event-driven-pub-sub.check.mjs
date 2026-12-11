// Checks for the event-driven lesson: engines, nodes, label limits, traces, live-sim direction (illustrative numbers) and boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/event-driven-pub-sub.check.mjs
import assert from "node:assert/strict";
import {
  eventDrivenLesson as L,
  FANOUT_SIM as F,
  RISK_SIM as R,
  EVENT_TRADE_SIM as G,
  EVENT_MODEL as M,
} from "./event-driven-pub-sub.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) => (s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : s.config ? "tryit" : "diagram");
const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;
const words = (t) => t.trim().split(/\s+/).length;
const plain = (t) => t.replace(/<[^>]+>/g, "");

ok("8 steps with the planned engines, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "diagram",
    "board:columns",
    "board:sort",
    "prepsim:trace",
    "prepsim:live",
    "prepsim:trace",
    "board:pick",
    "board:flip",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
});
ok("shown nodes exist, at most 3 labels per view, text sizes", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    assert.ok(labels(s) <= 3, s.title);
    for (const f of s.focus ?? []) {
      assert.ok(labels(f.view) <= 3, f.id);
      for (const fl of f.view.flows ?? []) assert.ok(nodes.has(fl.from) && nodes.has(fl.to));
    }
    assert.ok(s.text.length >= 2 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 900, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("step 1: direct 3 lines and 3 addresses, event view 1 address, fourth subscriber with producer unchanged", () => {
  const [d, p, f] = L.steps[0].focus;
  assert.equal(d.view.flows.length, 3);
  assert.equal(d.view.metrics.addr[0], "3");
  assert.equal(p.view.metrics.addr[0], "1");
  assert.equal(p.view.flows.filter((x) => x.from === "broker").length, 3);
  assert.equal(f.view.flows.filter((x) => x.from === "broker").length, 4);
  assert.ok(f.view.flows.every((x) => x.from !== "order" || x.to === "broker"));
  assert.equal(f.view.state.fraud, "ok");
  assert.equal(f.view.badges.order.text, "unchanged");
});
ok("columns board: 4 rows x 3 columns, short cells, pointers in text", () => {
  const b = L.steps[1].board;
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 4);
  for (const c of b.cards) assert.ok(words(c.text) < 9);
  assert.equal(b.compare.rows.length, 4);
  const t = L.steps[1].text.join(" ");
  for (const k of ["message-queues-async-processing", "kafka-event-streaming", "choreography", "orchestration"])
    assert.ok(t.includes(k), k);
});
ok("sort board: 8+ messages, commands vs events vs query, reasons, grey item", () => {
  const b = L.steps[2].board;
  assert.ok(b.cards.length >= 8);
  const col = Object.fromEntries(b.cards.map((c) => [c.id, c.col]));
  for (const id of ["charge", "email", "reserve", "cancel"]) assert.equal(col[id], "cmd", id);
  for (const id of ["placed", "failed", "signup", "delay", "updated"]) assert.equal(col[id], "evt", id);
  assert.equal(col.stock, "qry");
  for (const c of b.cards) assert.ok(c.why && words(c.why) < 30);
});
ok("fan-out trace: 8 frames, B down while A and C acked, B receives after recovery", () => {
  assert.equal(F.frames.length, 8);
  assert.ok(/8 frames/.test(L.steps[3].text.join("")) && /press the arrow/i.test(L.steps[3].text.join("")));
  const v = F.frames.map((x) => x.vars);
  for (const k of ["Publish", "stores", "Deliver to A", "Deliver to B", "Deliver to C", "down", "Catch-up"])
    assert.ok(
      v.some((x) => x.stage.includes(k)),
      k,
    );
  const downC = v.find((x) => x.b === "down, held" && x.a === "acked" && x.c === "acked");
  assert.ok(downC);
  const i = v.findIndex((x) => x.b === "receiving");
  assert.ok(i > v.indexOf(downC));
  assert.equal(v.at(-1).b, "acked");
  assert.match(F.frames[3].note, /message-queues-async-processing/);
});
ok("risk trace: duplicate dropped by id, same key ordered, additive accepted and breaking flagged", () => {
  assert.equal(R.frames.length, 6);
  assert.ok(/6 frames/.test(L.steps[5].text.join("")) && /press the arrow/i.test(L.steps[5].text.join("")));
  const r = R.frames.map((x) => x.vars);
  assert.match(r[1].result, /dropped/);
  assert.match(R.frames[1].note, /event id|event ids/);
  assert.match(r[2].result, /no order promised/);
  assert.match(r[3].result, /in order/);
  assert.match(r[4].result, /breaks/);
  assert.match(r[5].result, /ok/);
  assert.match(JSON.stringify(R.frames), /transactional-outbox-cdc/);
  assert.match(JSON.stringify(R.frames), /data-serialization-schema/);
});
ok("sim specs pass validateSim", () => {
  for (const s of [F, G, R]) assert.deepEqual(validateSim(s), []);
});
const stats = (sw) => {
  const w = { ...Object.fromEntries(G.paths.map((p) => [p.id, p.weight])), ...(sw?.weights ?? {}) };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  const avg = G.paths.reduce((a, p) => a + w[p.id] * p.ms, 0) / tot;
  const pct = (ids) => (ids.reduce((a, id) => a + w[id], 0) / tot) * 100;
  return { avg, backlog: pct(["evLag", "evHeld"]), delivered: pct(["evOk", "syncOne", "syncOk", "syncSlow"]) };
};
const sw = Object.fromEntries(G.switches.map((x) => [x.id, stats(x)]));
const raw = Object.fromEntries(G.switches.map((x) => [x.id, x]));
ok("event mode: producer latency flat across subscriber count, slow and down; backlog grows then drains", () => {
  for (const id of ["ev1", "ev3", "ev3slow", "ev3down", "ev3back"]) assert.equal(sw[id].avg, M.publishMs, id);
  assert.equal(sw.ev3.backlog, 0);
  assert.equal(sw.ev3slow.backlog, M.lagPct);
  assert.equal(sw.ev3down.backlog, M.lagPct);
  assert.equal(sw.ev3back.backlog, 0);
  assert.equal(sw.ev3down.delivered, 100 - M.lagPct);
  assert.ok(raw.ev3down.down.includes("slow"));
});
ok("sync mode: latency rises with consumers and a slow one, and fails with one down; switching back reverses", () => {
  assert.equal(sw.sync1.avg, M.callMs);
  assert.equal(sw.sync3.avg, 3 * M.callMs);
  assert.ok(sw.sync3.avg > sw.sync1.avg && sw.sync1.avg > sw.ev3.avg);
  assert.ok(sw.sync3slow.avg > sw.sync3.avg);
  assert.equal(sw.sync3down.avg, M.timeoutMs);
  assert.equal(sw.sync3down.delivered, 0);
  assert.ok(raw.sync3down.down.includes("slow"));
  assert.equal(sw.ev3.avg, sw.ev1.avg);
  assert.ok(sw.sync3down.avg > sw.ev3down.avg);
});
ok("notes and text carry the model's numbers, name every switch and counter, say illustrative", () => {
  assert.ok(raw.ev3.note.includes(`${M.publishMs} ms`));
  assert.ok(raw.sync3.note.includes("45 ms") && raw.sync3down.note.includes("3,000 ms") && M.timeoutMs === 3000);
  assert.ok(raw.sync3slow.note.includes(`${M.syncSlowMs} ms`));
  assert.ok(raw.ev3slow.note.includes(`${M.lagPct}%`));
  const t = plain(L.steps[4].text.join(" "));
  assert.ok(/illustrative/i.test(t) && /illustrative/i.test(G.title));
  for (const s of G.switches.filter((x) => x.id !== "ev1")) assert.ok(t.includes(s.label), s.label);
  for (const c of ["Producer latency", "B's backlog", "Copies delivered on time"]) assert.ok(t.includes(c), c);
});
ok("pick board: 4+ scenarios, unanswered, each names a cost accepted, no AI", () => {
  const b = L.steps[6].board;
  assert.equal(b.start, null);
  assert.ok(b.options.length >= 4);
  for (const o of b.options) {
    assert.ok(o.rows.some((r) => r[0] === "Cost accepted") && o.rows.some((r) => r[2] === "bad") && o.verdict);
    assert.ok(!/\b(AI|LLM)\b/.test(JSON.stringify(o)));
  }
});
ok("flip board covers definitions, delivery risks, trade-off list and pointers", () => {
  const b = L.steps[7].board;
  assert.ok(b.cards.length >= 5 && b.cards.every((c) => c.back));
  const all = JSON.stringify(b) + L.steps[7].text.join(" ");
  for (const k of [
    "idempotent",
    "per key",
    "Eventual consistency",
    "transactional-outbox-cdc",
    "saga-pattern-cqrs",
    "kafka-event-streaming",
  ])
    assert.ok(all.toLowerCase().includes(k.toLowerCase()), k);
});
console.log(`${n} checks passed`);
