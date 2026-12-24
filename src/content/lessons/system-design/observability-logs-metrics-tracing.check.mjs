// Checks for the core-concepts-first Observability lesson (6-step gold standard) + all preserved exports & sims.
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
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);

ok("lesson metadata preserves slug, title, level, minutes, and sets noLegend: true", () => {
  assert.equal(L.slug, "observability-logs-metrics-tracing");
  assert.equal(L.title, "Observability: Logging, Metrics & Distributed Tracing");
  assert.equal(L.level, "Intermediate");
  assert.equal(L.minutes, 14);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and moment counts", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    { short: "3 Signals", tag: "PROBLEM", kind: "obs-pillars", moments: 3 },
    { short: "Metrics & Alerts", tag: "TECHNIQUE", kind: "obs-metrics", moments: 4 },
    { short: "Tracing", tag: "TECHNIQUE", kind: "obs-tracing", moments: 4 },
    { short: "Logs & Pipeline", tag: "TECHNIQUE", kind: "obs-logs", moments: 4 },
    { short: "Choose", tag: "SOLUTION", kind: "obs-choose", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "obs-interview", moments: 5 },
  ];

  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
    assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
    assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
    assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
    assert.equal(s.scene?.moments?.length, exp.moments, `step ${i + 1} moments.length`);
    assert.ok(s.learned <= L.learn.length, `step ${i + 1} learned`);
  });

  assert.deepEqual(
    L.steps[0].scene.moments.map((m) => m.label),
    ["1 · Metrics (Alert)", "2 · Traces (Locate)", "3 · Logs (Explain)"],
  );
  assert.deepEqual(
    L.steps[1].scene.moments.map((m) => m.label),
    ["1 · Types (C / G / H)", "2 · Cardinality Trap", "3 · RED & USE", "4 · Symptom Alerts"],
  );
  assert.deepEqual(
    L.steps[2].scene.moments.map((m) => m.label),
    ["1 · Trace Waterfall", "2 · Find the Bottleneck", "3 · Queue traceparent", "4 · Sampling (Head vs Tail)"],
  );
  assert.deepEqual(
    L.steps[3].scene.moments.map((m) => m.label),
    ["1 · Structured JSON", "2 · Scrub Secrets / PII", "3 · OpenTelemetry", "4 · Hot / Warm / Cold"],
  );
  assert.deepEqual(
    L.steps[4].scene.moments.map((m) => m.label),
    ["1 · New service launch", "2 · Intermittent errors", "3 · Cost blow-up", "4 · Cross-queue delay"],
  );
  assert.deepEqual(
    L.steps[5].scene.moments.map((m) => m.label),
    ["Full flow", "Q1 · 3 Signals", "Q2 · Cardinality", "Q3 · Head vs Tail", "Q4 · Queue Context"],
  );
});

ok("Steps 2–4 include flowOverview with exact chain strips", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, ["Count fast signals", "Avoid user_id tags", "Apply RED / USE", "Page on symptoms"]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, ["Assign trace_id", "Pass traceparent", "Spot slow span", "Tail-sample errors"]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, ["Emit JSON + trace_id", "Scrub PII", "OTel collector", "Hot → Warm → Cold"]);
  for (const idx of [1, 2, 3]) {
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("clean copy hygiene: no '3D' jargon, no backticks in HTML, valid rpPill tones, Think of it like analogies, empty show/metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene?.moments ?? []) {
      assert.ok(m.html, `${s.short} -> ${m.label} html should be true`);
      assert.ok(!m.text.includes("`"), `literal backtick in ${s.short} -> ${m.label}`);
      assert.ok(m.text.includes("Think of it like…"), `missing analogy in ${s.short} -> ${m.label}`);
    }
  }
});

ok("key domain numbers, terms, and zero-PII sample log o-48213 preserved in lesson copy", () => {
  const full = JSON.stringify(L.steps);
  for (const needle of [
    "1,800 ms",
    "1,500 ms = 83%",
    "40 ms",
    "12 series",
    "20×5=100",
    "1,200",
    "10,000,000",
    "1,000 req/s",
    "100/s",
    "3 kept",
    "27 lost",
    "39.7/s",
    "30 kept",
    "0 lost",
    "30,000 buffered",
    "50 services",
    "o-48213",
    "OpenTelemetry",
    "traceparent",
    "W3C",
    "RED",
    "USE",
    "PII",
    "cardinality",
    "exclusive time",
  ]) {
    assert.ok(full.includes(needle), `missing key number/term in lesson copy: ${needle}`);
  }
  const logMoment = L.steps[3].scene.moments[0].text;
  const match = logMoment.match(/\{[^{}]*"order_id":"o-48213"[^{}]*\}/);
  assert.ok(match, "structured JSON sample log for o-48213 not found");
  const parsed = JSON.parse(match[0]);
  assert.equal(parsed.trace_id, TRACE_ID);
  assert.equal(parsed.level, "WARN");
  assert.equal(parsed.order_id, "o-48213");
  assert.ok(!/password|token|card|email|@|\d{4}-\d{4}/i.test(match[0]), "PII found in sample log");
});

ok("preserved ids have valid lengths, are hex and unique", () => {
  assert.match(TRACE_ID, /^[0-9a-f]{32}$/);
  assert.match(NEW_TRACE_ID, /^[0-9a-f]{32}$/);
  assert.notEqual(TRACE_ID, NEW_TRACE_ID);
  for (const s of SPANS) assert.match(s.id, /^[0-9a-f]{16}$/);
  assert.equal(new Set(SPANS.map((s) => s.id)).size, SPANS.length);
});

const byName = Object.fromEntries(SPANS.map((s) => [s.name, s]));
const dur = (s) => s.end - s.start;

ok("preserved SPANS & TRACE_SIM waterfall maths: durations, 83%, exclusive time 40 ms, children inside parents", () => {
  assert.equal(dur(byName["checkout.order"]), 1800);
  assert.equal(dur(byName["inventory.check"]), 60);
  assert.equal(dur(byName["payments.charge"]), 1600);
  assert.equal(dur(byName["fraud.check"]), 60);
  assert.equal(dur(byName["bank.authorize"]), 1500);
  assert.equal(dur(byName["db.insert"]), 60);
  assert.equal(Math.round((1500 / 1800) * 100), 83);
  const excl = (name) => dur(byName[name]) - SPANS.filter((c) => c.parent === name).reduce((a, c) => a + dur(c), 0);
  assert.equal(excl("payments.charge"), 40);
  for (const s of SPANS.filter((x) => x.parent)) {
    const p = byName[s.parent];
    assert.ok(s.start >= p.start && s.end <= p.end, s.name);
  }
  assert.equal(T.frames.length, 9);
  const hdr = T.frames.map((f) => f.vars.header).filter((h) => h.startsWith("00-"));
  assert.equal(hdr.length, 5);
  for (const h of hdr) assert.match(h, /^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);
  assert.ok(hdr.every((h) => h.includes(TRACE_ID)));
});

ok("preserved CARD maths: 20×5=100, 12 histogram series, 1,200 vs 10,000,000", () => {
  const base = CARD.routes * CARD.statuses;
  assert.equal(base, 100);
  assert.equal(base * CARD.users, 10_000_000);
  const hist = CARD.buckets + CARD.extraHistSeries;
  assert.equal(hist, 12);
  assert.equal(base * hist, 1200);
});

ok("preserved SAMPLING & SAMPLING_SIM maths: head 100/s (3 kept, 27 lost), tail 39.7/s (30 kept, 0 lost, 30,000 buffered)", () => {
  assert.equal(P.normal + P.errors + P.slow, P.rate);
  const interesting = P.errors + P.slow;
  assert.equal(interesting, 30);
  assert.equal((P.rate * P.headPct) / 100, 100);
  assert.equal((interesting * P.headPct) / 100, 3);
  const tailNormal = (P.normal * P.tailNormalPct) / 100;
  near(tailNormal, 9.7);
  near(interesting + tailNormal, 39.7);
  assert.equal(P.rate * P.windowSec, 30000);
  const w = (id, sw) =>
    ({ ...Object.fromEntries(S.paths.map((p) => [p.id, p.weight])), ...(S.switches.find((x) => x.id === sw)?.weights ?? {}) })[id];
  for (const [sw, kept, int] of [
    ["head", 100, 3],
    ["tail", 39.7, 30],
  ]) {
    const tot = ["keepN", "dropN", "keepI", "dropI"].reduce((a, id) => a + w(id, sw), 0);
    near(tot, 1000);
    near(w("keepN", sw) + w("keepI", sw), kept);
    near(w("keepI", sw), int);
  }
  assert.equal(w("dropI", "head"), 27);
  assert.equal(w("dropI", "tail"), 0);
});

ok("preserved sim specs pass validateSim", () => {
  for (const s of [T, S]) assert.deepEqual(validateSim(s), []);
});

console.log(`${n} checks passed`);
