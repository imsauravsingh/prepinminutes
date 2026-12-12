// Checks for the SLO lesson: engines, percentile and fan-out maths, hedge sim, error budget maths, burn rates, text sizes (illustrative numbers).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/latency-throughput-slos.check.mjs
import assert from "node:assert/strict";
import {
  latencyThroughputSlosLesson as L,
  PERCENTILE_SIM as P,
  TAIL_TRACE as TT,
  HEDGE_SIM as H,
  BUDGET_SIM as B,
  BUDGET,
  HOST_A,
  HOST_B,
  REQUESTS,
} from "./latency-throughput-slos.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) =>
  [
    s.overview && "overview",
    s.exchanges && "exchanges",
    s.explain && "explain",
    s.compare && "compare",
    s.simChapters && "chapters",
    s.board && `board:${s.board.mode}`,
    s.sim && `prepsim:${s.sim.kind}`,
  ]
    .filter(Boolean)
    .join("+") || "diagram";
const plain = (t) => t.replace(/<[^>]+>/g, "");
const words = (t) => t.trim().split(/\s+/).length;
const expand = (h) => h.flatMap(([ms, c]) => Array(c).fill(ms)).sort((a, b) => a - b);
const pct = (arr, p) => arr[Math.ceil((p / 100) * arr.length) - 1];
const frameText = (s) => JSON.stringify(s.frames);

ok("8 steps in the owner's engine pattern, RECAP last, no diagram steps", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "exchanges+board:columns",
    "exchanges+explain",
    "prepsim:trace",
    "chapters",
    "prepsim:trace",
    "compare",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
  assert.equal(L.level, "Intermediate");
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    assert.ok(!s.sceneTab);
    assert.ok(s.text.length >= 1 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 1100, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
});
ok("step 4: 100 requests give mean 158, p50 100, p95 100, p99 3,000", () => {
  const r = [...Array(REQUESTS.fast.n).fill(100), ...Array(REQUESTS.slow.n).fill(3000)];
  assert.equal(r.length, 100);
  assert.equal(r.reduce((a, b) => a + b, 0) / 100, 158);
  assert.equal(pct(r, 50), 100);
  assert.equal(pct(r, 95), 100);
  assert.equal(pct(r, 99), 3000);
  const v = P.frames.map((f) => f.vars);
  assert.equal(v[1].mean, "158 ms");
  assert.equal(v[2].p95, "100 ms");
  assert.equal(v[3].p99, "3,000 ms");
  assert.equal(P.frames.length, 8);
  assert.ok(/8 frames/.test(L.steps[3].text.join("")) && /press the arrow/i.test(L.steps[3].text.join("")));
});
ok("step 4: two hosts, naive and weighted averages are wrong, merged p99 is 600", () => {
  const a = expand(HOST_A);
  const b = expand(HOST_B);
  assert.equal(a.length, 900);
  assert.equal(b.length, 100);
  assert.equal(pct(a, 99), 400);
  assert.equal(pct(b, 99), 2000);
  const merged = [...a, ...b].sort((x, y) => x - y);
  const m = pct(merged, 99);
  assert.equal(m, 600);
  assert.equal((400 + 2000) / 2, 1200);
  assert.equal((900 * 400 + 100 * 2000) / 1000, 560);
  assert.notEqual(m, 1200);
  assert.notEqual(m, 560);
  const t = frameText(P);
  assert.ok(t.includes("1,200 ms") && t.includes("560 ms") && t.includes("600 ms") && /histogram/.test(t));
});
ok("step 5 chapter 1: 1 - 0.99^N = 1%, 9.6%, 63.4%; hedged page about 1%", () => {
  const f = (N, p = 0.01) => (1 - (1 - p) ** N) * 100;
  assert.equal(f(1).toFixed(0), "1");
  assert.equal(f(10).toFixed(1), "9.6");
  assert.equal(f(100).toFixed(1), "63.4");
  assert.equal(f(100, 0.01 * 0.01).toFixed(0), "1");
  assert.deepEqual(
    TT.frames.map((x) => x.vars.slow),
    ["1%", "9.6%", "63.4%", "1%"],
  );
  assert.equal(TT.frames.length, 4);
});
ok("step 5 chapter 2: hedge switch adds about 5% load and removes most slow calls; weights total 100", () => {
  const base = Object.fromEntries(H.paths.map((p) => [p.id, p.weight]));
  const sw = H.switches[0];
  const w = { ...base, ...sw.weights };
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  assert.equal(sum(base), 100);
  assert.ok(Math.abs(sum(w) - 100) < 1e-9);
  assert.equal(base.slow, 1);
  assert.ok(Math.abs(w.hedged + w.both - 5) < 1e-9);
  assert.ok(Math.abs(w.both / 100 - 0.01 * 0.01) < 1e-9);
  const txt = L.steps[4].text.join("");
  assert.ok(/5%/.test(sw.note) && /0\.01%/.test(sw.note) && /idempotent/.test(txt));
  assert.ok(/timeouts/.test(txt) && /fewer calls/.test(txt));
  assert.equal(L.steps[4].simChapters.length, 2);
});
ok("step 6: budgets in requests and time, 14.4x/1 h = 2%, 6x/6 h = 5%, blip 1.2x", () => {
  const hours = BUDGET.days * 24;
  assert.equal(hours, 720);
  const budget = (slo) => Math.round(BUDGET.requests * (1 - slo));
  assert.equal(budget(0.999), 10000);
  assert.equal(budget(0.9999), 1000);
  assert.equal(budget(0.99999), 100);
  const minutes = (slo) => BUDGET.days * 24 * 60 * (1 - slo);
  assert.ok(Math.abs(minutes(0.999) - 43.2) < 1e-9);
  assert.ok(Math.abs(minutes(0.9999) - 4.32) < 1e-9);
  assert.equal(Math.round(minutes(0.99999) * 60), 26);
  assert.ok(Math.abs((14.4 * 1) / hours - 0.02) < 1e-12);
  assert.ok(Math.abs((6 * 6) / hours - 0.05) < 1e-12);
  assert.equal(Math.round(budget(0.999) * 0.02), 200);
  assert.equal(Math.round(budget(0.999) * 0.05), 500);
  assert.equal(((14.4 * 5) / 60 / hours) * 100 < 0.2, true);
  assert.ok(Math.abs((14.4 * 5) / 60 - 1.2) < 1e-9);
  assert.equal((3 / 30) * 100, 10);
  const v = B.frames.map((f) => f.vars);
  assert.equal(B.frames.length, 8);
  assert.match(v[0].allowed, /10,000.*43\.2 min/);
  assert.match(v[1].allowed, /1,000.*4\.32 min/);
  assert.match(v[2].allowed, /100.*26 s/);
  assert.equal(v[3].left, "98%");
  assert.equal(v[4].left, "95%");
  assert.equal(v[7].left, "0%");
  const t = frameText(B);
  assert.ok(/5-minute window/.test(t) && /30-minute window/.test(t) && /Freeze risky releases/.test(t));
  assert.ok(/8 frames/.test(L.steps[5].text.join("")) && /press the arrow/i.test(L.steps[5].text.join("")));
});
ok("columns board: 4 rows x 3 columns, short cells, SLA looser than SLO", () => {
  const b = L.steps[1].board;
  assert.deepEqual(
    b.columns.map((c) => c.label),
    ["SLI", "SLO", "SLA"],
  );
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 4);
  for (const c of b.cards) assert.ok(words(c.text) <= 8, c.text);
  assert.equal(b.compare.rows.length, 4);
  assert.ok(b.compare.reveal);
  const s = JSON.stringify(b);
  assert.ok(/Looser than the SLO/.test(s) && /Stricter than the SLA/.test(s) && /good events/i.test(s) && /99\.5%/.test(s));
});
ok("explain cards: SLIs and measurement points", () => {
  const e = L.steps[2].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Availability", "Latency", "Freshness", "Where to measure"],
  );
  const s = JSON.stringify(e);
  assert.ok(/300 ms/.test(s) && /5 seconds/.test(s) && /client/.test(s) && /load balancer/.test(s) && /server/.test(s));
  assert.equal(L.steps[2].exchanges.length, 3);
});
ok("compare: 4 distinct cases, message-kind exchanges only", () => {
  const c = L.steps[6].compare;
  assert.equal(c.cases.length, 4);
  assert.equal(new Set(c.cases.map((x) => x.title)).size, 4);
  for (const x of c.cases) if (x.exchange) assert.ok(x.exchange.messages);
});
ok("recap: wide + 2 focused pictures in bounds, explain order, next topics", () => {
  const s = L.steps.at(-1);
  assert.deepEqual(
    s.explain.map((x) => x.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  assert.equal(s.exchanges.length, 3);
  assert.ok(s.exchanges[0].wide);
  for (const ex of s.exchanges) {
    const t = ex.topology;
    const W = t.width ?? 345;
    const Hh = t.height ?? 172;
    for (const [x, y, label, sub] of t.nodes) {
      const w = Math.max(88, 7.6 * label.length, sub ? 6.2 * sub.length + 20 : 0);
      assert.ok(x - w / 2 >= 0 && x + w / 2 <= W && y - 21 >= 0 && y + 21 <= Hh, label);
    }
    for (const e of t.edges) assert.ok(t.nodes[e[0]] && t.nodes[e[1]]);
  }
  assert.ok(/Rate Limiter, Throttling & Admission Control/.test(JSON.stringify(s.explain)));
});
ok("sim specs pass validateSim", () => {
  for (const s of [P, TT, H, B]) assert.deepEqual(validateSim(s), []);
});
console.log(n, "checks passed");
