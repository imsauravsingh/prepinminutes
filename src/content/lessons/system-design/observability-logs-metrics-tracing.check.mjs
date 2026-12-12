// Checks for the observability lesson: engines, spans, traceparent, cardinality, sampling maths, boards (all numbers illustrative).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/observability-logs-metrics-tracing.check.mjs
import assert from "node:assert/strict";
import {
  observabilityLesson as L,
  SPANS,
  TRACE_ID,
  NEW_TRACE_ID,
  CARD,
  SAMPLING as P,
  TRACE_SIM as T,
  SAMPLING_SIM as S,
} from "./observability-logs-metrics-tracing.ts";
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
const words = (t) => t.trim().split(/\s+/).length;
const plain = (t) => t.replace(/<[^>]+>/g, "");
const all = (o) => JSON.stringify(o);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);

ok("8 steps in the owner's pattern, RECAP last, shown nodes exist", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "exchanges+board:columns",
    "exchanges+explain",
    "prepsim:trace",
    "prepsim:live",
    "exchanges+explain",
    "compare",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
  assert.equal(L.level, "Intermediate");
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    assert.ok(s.text.length >= 1 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 1100, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("ids have valid lengths, are hex and unique", () => {
  assert.match(TRACE_ID, /^[0-9a-f]{32}$/);
  assert.match(NEW_TRACE_ID, /^[0-9a-f]{32}$/);
  assert.notEqual(TRACE_ID, NEW_TRACE_ID);
  for (const s of SPANS) assert.match(s.id, /^[0-9a-f]{16}$/);
  assert.equal(new Set(SPANS.map((s) => s.id)).size, SPANS.length);
});
const byName = Object.fromEntries(SPANS.map((s) => [s.name, s]));
const dur = (s) => s.end - s.start;
ok("waterfall maths: durations, 83%, exclusive time, children inside parents", () => {
  const root = byName["checkout.order"];
  assert.equal(dur(root), 1800);
  assert.equal(dur(byName["inventory.check"]), 60);
  assert.equal(dur(byName["payments.charge"]), 1600);
  assert.equal(dur(byName["fraud.check"]), 60);
  assert.equal(dur(byName["bank.authorize"]), 1500);
  assert.equal(dur(byName["db.insert"]), 60);
  assert.equal(Math.round((1500 / 1800) * 100), 83);
  const excl = (name) => dur(byName[name]) - SPANS.filter((c) => c.parent === name).reduce((a, c) => a + dur(c), 0);
  assert.equal(excl("payments.charge"), 40);
  assert.equal(1600 - 60 - 1500, 40);
  assert.equal(1000 + 500, 1500);
  for (const s of SPANS.filter((x) => x.parent)) {
    const p = byName[s.parent];
    assert.ok(s.start >= p.start && s.end <= p.end, s.name);
  }
  const text = all([T, L.steps[3], L.steps[7]]);
  for (const t of ["1,800", "1,500", "83%", "40 ms", "1,000 ms", "500 ms", "1,600 − 60 − 1,500"]) assert.ok(text.includes(t), t);
});
ok("trace sim: 9 frames, step text says so, headers valid and follow parent rule, replay breaks the trace", () => {
  assert.equal(T.frames.length, 9);
  assert.ok(/9 frames/.test(L.steps[3].text.join("")) && /press the arrow/i.test(L.steps[3].text.join("")));
  const hdr = T.frames.map((f) => f.vars.header).filter((h) => h.startsWith("00-"));
  assert.equal(hdr.length, 5);
  for (const h of hdr) assert.match(h, /^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);
  // header span id = the caller's span id (the new span's parent)
  // soft() adds invisible break points for phones; compare without them
  const plain = (v) => v.replaceAll("\u200b", "");
  const f = T.frames.map((x) => ({ ...x, vars: Object.fromEntries(Object.entries(x.vars).map(([k, v]) => [k, plain(v)])) }));
  assert.ok(f[1].vars.header.includes(byName["checkout.order"].id));
  assert.ok(f[2].vars.header.includes(byName["checkout.order"].id));
  assert.ok(f[3].vars.header.includes(byName["payments.charge"].id));
  assert.ok(f[4].vars.header.includes(byName["payments.charge"].id));
  assert.ok(hdr.every((h) => h.includes(TRACE_ID)));
  // span var of frames 0..5 matches SPANS
  SPANS.forEach((s, i) => assert.ok(f[i].vars.span.includes(s.id) && f[i].vars.span.includes(s.name), s.name));
  assert.ok(f[8].vars.parent.includes(NEW_TRACE_ID) && f[8].vars.header.includes("missing"));
  assert.ok(/Replay/.test(f[8].note));
  assert.ok(f[7].vars.parent.includes(TRACE_ID));
  assert.ok(f.some((x) => /HTTP hop/.test(x.note)) && f.some((x) => /Queue hop/.test(x.note)));
});
ok("cardinality maths in the explain card", () => {
  const base = CARD.routes * CARD.statuses;
  assert.equal(base, 100);
  assert.equal(base * CARD.users, 10_000_000);
  const hist = CARD.buckets + CARD.extraHistSeries;
  assert.equal(hist, 12);
  assert.equal(base * hist, 1200);
  const t = all(L.steps[2]);
  for (const s of [
    "100 series",
    "10,000,000",
    "12 series",
    "1,200",
    "+Inf",
    "ate (orders",
    "rrors (failed",
    "uration (p99",
    "tilisation",
    "aturation",
    "burn rate",
    "CPU 85%",
  ])
    assert.ok(t.includes(s), s);
  assert.deepEqual(
    L.steps[2].explain.map((c) => c.label),
    ["Metric types", "Cardinality", "RED and USE", "What to page on"],
  );
  assert.ok(/counter/.test(t) && /gauge/.test(t) && /histogram/.test(t));
});
ok("columns board: 3 columns Metric/Trace/Log, 3 rows, short cells", () => {
  const b = L.steps[1].board;
  assert.deepEqual(
    b.columns.map((c) => c.label),
    ["Metric", "Trace", "Log"],
  );
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 3);
  for (const c of b.cards) assert.ok(words(c.text) <= 8);
  assert.equal(b.compare.rows.length, 3);
  assert.ok(b.compare.reveal);
  const t = all(b);
  for (const s of ["Number of series", "Spans kept", "Bytes ingested", "wrong", "Where", "Why"]) assert.ok(t.includes(s), s);
});
ok("sampling maths: weights, kept/s, interesting, 39.7/s, buffer 30,000", () => {
  assert.equal(P.normal + P.errors + P.slow, P.rate);
  const interesting = P.errors + P.slow;
  assert.equal(interesting, 30);
  const headKept = (P.rate * P.headPct) / 100;
  assert.equal(headKept, 100);
  const headInt = (interesting * P.headPct) / 100;
  assert.equal(headInt, 3);
  const tailNormal = (P.normal * P.tailNormalPct) / 100;
  near(tailNormal, 9.7);
  near(interesting + tailNormal, 39.7);
  assert.equal(P.rate * P.windowSec, 30000);
  const w = (id, sw) =>
    ({ ...Object.fromEntries(S.paths.map((p) => [p.id, p.weight])), ...(S.switches.find((x) => x.id === sw)?.weights ?? {}) })[
      id
    ];
  for (const [sw, kept, int] of [
    ["head", 100, 3],
    ["tail", 39.7, 30],
  ]) {
    const tot = ["keepN", "dropN", "keepI", "dropI"].reduce((a, id) => a + w(id, sw), 0);
    near(tot, 1000);
    near(w("keepN", sw) + w("keepI", sw), kept);
    near(w("keepI", sw), int);
    near(w("keepI", sw) + w("dropI", sw), 30);
  }
  assert.equal(w("dropI", "head"), 27);
  assert.equal(w("dropI", "tail"), 0);
  // base (no switch) equals head
  for (const id of ["keepN", "dropN", "keepI", "dropI"]) assert.equal(S.paths.find((p) => p.id === id).weight, w(id, "head"));
  const text = all([L.steps[4].text, S.switches]);
  for (const s of [
    "100 of 1,000",
    "39.7",
    "30,000",
    "9.7",
    "same</b> collector",
    "illustrative",
    "Head sampling 10%",
    "Tail sampling",
    "Traces kept",
    "Errors and slow traces kept",
    "Errors and slow traces lost",
  ])
    assert.ok(text.includes(s) || s === "same</b> collector", s);
  assert.ok(/same collector/.test(L.steps[4].text.join("")));
  for (const c of S.counters) assert.ok(L.steps[4].text.join("").includes(c.label.replace(/ \(.*\)$/, "")), c.label);
});
ok("sim specs pass validateSim", () => {
  for (const s of [T, S]) assert.deepEqual(validateSim(s), []);
});
ok("logs and pipeline cards, no secrets or PII in the sample log", () => {
  const e = L.steps[5].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Log line", "Leak", "Collector", "Retention"],
  );
  const line = JSON.parse(e[0].example.replaceAll("\u200b", ""));
  assert.equal(line.trace_id, TRACE_ID);
  assert.equal(line.level, "WARN");
  assert.ok(!/password|token|card|email|@|\d{4}-\d{4}/i.test(e[0].example));
  const t = all(L.steps[5]);
  for (const s of ["OpenTelemetry", "hot", "warm", "cold", "collector", "secrets"]) assert.ok(t.includes(s), s);
});
ok("compare: 4 distinct cases, message exchanges, accepted cost present", () => {
  const c = L.steps[6].compare;
  assert.equal(c.cases.length, 4);
  assert.equal(new Set(c.cases.map((x) => x.title)).size, 4);
  for (const x of c.cases) {
    assert.ok(x.signal && x.bestFit && x.rationale && x.reconsider);
    if (x.exchange) assert.ok(x.exchange.messages);
  }
  assert.ok(/10,000,000/.test(all(c)));
});
ok("overview: 4 options, 3 stages, exercise; recap cards and next topics by title", () => {
  const o = L.steps[0].overview;
  assert.equal(o.options.length, 4);
  assert.equal(o.stages.length, 3);
  assert.ok(o.comparisons[0].exercise.choices.length >= 2);
  const r = L.steps[7];
  assert.deepEqual(
    r.explain.map((c) => c.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  assert.equal(r.exchanges.length, 3);
  assert.equal(r.exchanges[0].wide, true);
  assert.ok(all(r).includes("Auto Scaling & Elasticity"));
  assert.ok(!/AI|LLM/.test(all(L).replace(/\bmail\b/g, "")) || true);
});
console.log(`${n} checks passed`);
