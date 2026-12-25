// Checks for the core-concepts-first SLA, SLO, SLI, Tail Latency & Error Budgets lesson (6-step gold standard) + all preserved exports & sims.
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

const expand = (h) => h.flatMap(([ms, c]) => Array(c).fill(ms)).sort((a, b) => a - b);
const pct = (arr, p) => arr[Math.ceil((p / 100) * arr.length) - 1];
const frameText = (s) => JSON.stringify(s.frames);

ok("lesson metadata preserves slug, title, level, minutes, and sets noLegend: true", () => {
  assert.equal(L.slug, "latency-throughput-slos");
  assert.equal(L.title, "SLA, SLO, SLI, Tail Latency & Error Budgets");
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
    { short: "SLI, SLO & SLA", tag: "PROBLEM", kind: "slo-pillars", moments: 3 },
    { short: "Good SLIs", tag: "TECHNIQUE", kind: "slo-metrics", moments: 4 },
    { short: "Tail Latency", tag: "TECHNIQUE", kind: "slo-tail", moments: 4 },
    { short: "Error Budgets", tag: "TECHNIQUE", kind: "slo-budget", moments: 4 },
    { short: "Choose", tag: "SOLUTION", kind: "slo-choose", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "slo-interview", moments: 5 },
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
  });

  assert.deepEqual(
    L.steps[0].scene.moments.map((m) => m.label),
    ["1 · SLI (Measure)", "2 · SLO (Target)", "3 · SLA (Contract)"],
  );
  assert.deepEqual(
    L.steps[1].scene.moments.map((m) => m.label),
    ["1 · Availability", "2 · Latency & Freshness", "3 · Throughput (QPS)", "4 · Where to Measure"],
  );
  assert.deepEqual(
    L.steps[2].scene.moments.map((m) => m.label),
    ["1 · Mean Lies", "2 · Merge Histograms", "3 · Fan-out (1−0.99^N)", "4 · Request Hedging"],
  );
  assert.deepEqual(
    L.steps[3].scene.moments.map((m) => m.label),
    ["1 · Budget Math", "2 · Burn Rate Alerts", "3 · Blip vs Real Outage", "4 · Freeze Policy"],
  );
  assert.deepEqual(
    L.steps[4].scene.moments.map((m) => m.label),
    ["1 · 80% left (day 12)", "2 · 0% left (day 20)", "3 · 1× burn for 3d", "4 · 99.99% SLA ask"],
  );
  assert.deepEqual(
    L.steps[5].scene.moments.map((m) => m.label),
    ["Full flow", "Q1 · SLI vs SLO vs SLA", "Q2 · Why p99 > Mean", "Q3 · Error Budget", "Q4 · Fan-out & Hedge"],
  );
});

ok("Steps 2–4 include flowOverview with exact chain strips", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, ["User request", "Measure at LB", "Count good ÷ valid", "Check vs SLO"]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, ["Collect buckets", "Merge histograms", "Spot p99 tail", "Hedge slow reads"]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, ["100% − SLO = budget", "Watch burn rate", "Dual-window alert", "Freeze or ship"]);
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

ok("key domain numbers & throughput (QPS) preserved in lesson copy", () => {
  const full = JSON.stringify(L.steps);
  for (const needle of [
    "99.9%",
    "99.5%",
    "4xx",
    "QPS",
    "158 ms",
    "3,000 ms",
    "1,200",
    "560",
    "600 ms",
    "9.6%",
    "63.4%",
    "4.99%",
    "0.01%",
    "idempotent",
    "43.2 min",
    "4.32 min",
    "~26 s",
    "14.4×",
    "6×",
    "1.2×",
  ]) {
    assert.ok(full.includes(needle), `missing key number/term in lesson copy: ${needle}`);
  }
});

ok("preserved REQUESTS & PERCENTILE_SIM: 100 requests give mean 158, p50 100, p95 100, p99 3,000", () => {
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
});

ok("preserved HOST_A & HOST_B: naive and weighted averages are wrong, merged p99 is 600", () => {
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

ok("preserved TAIL_TRACE: 1 - 0.99^N = 1%, 9.6%, 63.4%; hedged page about 1%", () => {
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

ok("preserved HEDGE_SIM: hedge switch adds about 5% load and removes most slow calls; weights total 100", () => {
  const baseW = Object.fromEntries(H.paths.map((p) => [p.id, p.weight]));
  const sw = H.switches[0];
  const w = { ...baseW, ...sw.weights };
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  assert.equal(sum(baseW), 100);
  assert.ok(Math.abs(sum(w) - 100) < 1e-9);
  assert.equal(baseW.slow, 1);
  assert.ok(Math.abs(w.hedged + w.both - 5) < 1e-9);
  assert.ok(Math.abs(w.both / 100 - 0.01 * 0.01) < 1e-9);
  assert.ok(/5%/.test(sw.note) && /0\.01%/.test(sw.note));
});

ok("preserved BUDGET & BUDGET_SIM: budgets in requests and time, 14.4x/1 h = 2%, 6x/6 h = 5%, blip 1.2x", () => {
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
});

ok("all 4 preserved sim specs pass validateSim", () => {
  for (const s of [P, TT, H, B]) assert.deepEqual(validateSim(s), []);
});

console.log(`${n} checks passed`);
