// Checks for the core-concepts-first Circuit Breakers, Retries, Jitter & Bulkheads lesson (6-step gold standard)
// + preserved simulation and engine-demo exports.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/circuit-breaker-bulkhead.check.mjs
import assert from "node:assert/strict";
import {
  circuitBreakerLesson as L,
  CIRCUIT_BREAKER_DEMO as DEMO,
  NUMBERS as N,
  POOL_SIM,
  DEADLINE_SIM,
  BREAKER_SIM,
  BREAKER_LIVE,
  BULKHEAD_LIVE,
} from "./circuit-breaker-bulkhead.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const num = (s) => Number(String(s).replace(/,/g, ""));
const all = (s) => JSON.stringify(s);

ok("lesson metadata preserves slug, level, minutes, and sets noLegend: true", () => {
  assert.equal(L.slug, "circuit-breaker-bulkhead");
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
    { short: "3 Pillars", tag: "PROBLEM", kind: "resilience-pillars", moments: 3 },
    { short: "Circuit Breaker", tag: "TECHNIQUE", kind: "resilience-breaker", moments: 4 },
    { short: "Safe Retries", tag: "TECHNIQUE", kind: "resilience-retries", moments: 4 },
    { short: "Bulkheads", tag: "TECHNIQUE", kind: "resilience-bulkhead", moments: 4 },
    { short: "Choose", tag: "SOLUTION", kind: "resilience-choose", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "resilience-interview", moments: 5 },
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
    ["1 · Circuit Breaker", "2 · Safe Retries", "3 · Bulkheads"],
  );
  assert.deepEqual(
    L.steps[1].scene.moments.map((m) => m.label),
    ["1 · Closed (Normal)", "2 · Open (Fail Fast)", "3 · Half-Open (Probe)", "4 · Thresholds & State"],
  );
  assert.deepEqual(
    L.steps[2].scene.moments.map((m) => m.label),
    ["1 · Retryable Errors", "2 · Backoff + Jitter", "3 · Idempotency Key", "4 · Retry Amplification"],
  );
  assert.deepEqual(
    L.steps[3].scene.moments.map((m) => m.label),
    ["1 · Slow Kills Pool", "2 · Separate Pools", "3 · Deadlines", "4 · Honest Fallbacks"],
  );
  assert.deepEqual(
    L.steps[4].scene.moments.map((m) => m.label),
    ["1 · Payments slow", "2 · Flaky 503s", "3 · Optional recs down", "4 · 429 rate-limit"],
  );
  assert.deepEqual(
    L.steps[5].scene.moments.map((m) => m.label),
    ["Full flow", "Q1 · Breaker vs Retry", "Q2 · Why Jitter", "Q3 · Slow vs Down", "Q4 · Bulkhead + Fallback"],
  );
});

ok("Steps 2–4 include flowOverview with exact chain strips", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, [
    "Normal calls",
    "50% failures",
    "Open (fail fast)",
    "Half-open probes",
    "Recover",
  ]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, [
    "503 / timeout",
    "Check idempotent",
    "Backoff + jitter",
    "10% retry budget",
  ]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, [
    "Shared pool clogs",
    "Split bulkheads",
    "Pass deadline",
    "Honest fallback",
  ]);
  for (const idx of [1, 2, 3]) {
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks, valid rpPill tones, Think of it like… analogies", () => {
  const fullJson = all(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene.moments) {
      assert.equal(m.html, true, `${s.short}/${m.label} html should be true`);
      assert.ok(!m.text.includes("`"), `literal backtick in ${s.short}/${m.label}`);
      assert.ok(m.text.includes("Think of it like…"), `missing analogy in ${s.short}/${m.label}`);
    }
  }
});

ok("key resilience numbers & outside-in composition order preserved in lesson copy", () => {
  const full = all(L);
  for (const token of [
    "200 req/s",
    "50",
    "threads = rate × latency",
    "2,000 ms",
    "800 ms",
    "Idempotency-Key: k-91",
    "429",
    "Retry-After: 2 s",
    "100, 200, 400, 800 ms",
    "5,400 req/s",
    "220 req/s",
    "50%",
    "30 s",
    "6.7 req/s",
    "97%",
    "never fake success",
    "Fallback → Deadline → Retry → Breaker → Bulkhead → Timeout",
  ]) {
    assert.ok(full.toLowerCase().includes(token.toLowerCase()), `missing key token: ${token}`);
  }
});

ok("preserved CIRCUIT_BREAKER_DEMO has metadata and overview, explain+exchanges, compare steps", () => {
  assert.equal(DEMO.slug, "circuit-breaker-bulkhead");
  assert.equal(DEMO.level, "Intermediate");
  assert.equal(DEMO.minutes, 14);
  assert.ok(DEMO.nodes.length >= 3 && DEMO.links.length >= 2 && DEMO.metricsSpec.length >= 3 && DEMO.learn.length >= 5);
  assert.ok(DEMO.steps.some((s) => s.overview), "missing overview step in DEMO");
  assert.ok(DEMO.steps.some((s) => s.explain && s.exchanges), "missing explain+exchanges step in DEMO");
  const cmp = DEMO.steps.find((s) => s.compare);
  assert.ok(cmp, "missing compare step in DEMO");
  assert.equal(cmp.compare.cases.length, 4);
});

ok("preserved POOL_SIM: threads = rate x latency (20, 50, 200, 1,000, 1, 160)", () => {
  const need = POOL_SIM.frames.map((f) => f.vars.need);
  const lat = [0.1, 0.25, 1, 5, 0.005, 0.8];
  assert.equal(need.length, lat.length);
  lat.forEach((l, i) => {
    const [, lhs, rhs] = need[i].match(/^200 × ([\d.]+) = ([\d,]+)$/);
    assert.equal(Number(lhs), l);
    assert.equal(Math.round(N.rate * l), num(rhs));
  });
  assert.equal(N.rate * N.fastS, 20);
  assert.equal(N.rate * N.slowS, 1000);
  assert.equal(N.pool / N.slowS, 10);
});

ok("preserved DEADLINE_SIM: 2,000 ms, 800 per attempt, third skipped with 400 left", () => {
  assert.equal(DEADLINE_SIM.frames.length, 7);
  const left = DEADLINE_SIM.frames.map((f) => num(f.vars.left.replace(" ms", "")));
  assert.equal(left[0], N.deadlineMs);
  assert.equal(N.deadlineMs - 2 * N.attemptMs, 400);
  assert.deepEqual(left, [2000, 2000, 1200, 1200, 400, 400, 400]);
  assert.ok(400 < N.attemptMs && N.attemptMs < N.deadlineMs);
  assert.ok(/skipped/.test(DEADLINE_SIM.frames[5].vars.act));
});

ok("retry maths: 3^3 = 27, 5,400 req/s, 10% budget = 20 extra, 220 total, ceilings 100..800", () => {
  const amp = N.tries ** N.layers;
  assert.equal(amp, 27);
  assert.equal(N.rate * amp, 5400);
  assert.equal(N.rate * N.budget, 20);
  assert.equal(Math.round(N.rate * (1 + N.budget)), 220);
  const ceil = [0, 1, 2, 3].map((k) => 100 * 2 ** k);
  assert.deepEqual(ceil, [100, 200, 400, 800]);
});

ok("preserved BREAKER_SIM & BREAKER_LIVE: 10 of 20 = 50%, 3 probes, 30 s, reopen branch", () => {
  assert.equal(10 / 20, 0.5);
  assert.equal(BREAKER_SIM.frames.length, 7);
  const w = BREAKER_SIM.frames.map((f) => f.vars.window);
  assert.ok(w[1].startsWith("8 of 20") && 8 / 20 < 0.5);
  assert.ok(w[2].startsWith("10 of 20"));
  assert.ok(BREAKER_SIM.frames[3].vars.state.includes("30 s"));
  assert.ok(BREAKER_SIM.frames[4].vars.window.includes("3 probe"));
  assert.ok(w[5].startsWith("3 of 3") && BREAKER_SIM.frames[5].vars.state.startsWith("Closed"));
  assert.ok(BREAKER_SIM.frames[6].vars.state.startsWith("Open"));
  assert.ok(all(BREAKER_SIM).includes("illustrative"));
  const slow = BREAKER_LIVE.switches.find((s) => s.id === "nobreaker");
  const open = BREAKER_LIVE.switches.find((s) => s.id === "open");
  assert.equal(BREAKER_LIVE.paths.find((p) => p.id === "slow").ms, N.slowS * 1000);
  assert.equal(BREAKER_LIVE.paths.find((p) => p.id === "fast").ms, 1);
  assert.equal(slow.weights.slow, 100);
  assert.equal(open.weights.fast, 100);
  assert.equal(N.rate * 0.001, 0.2);
  assert.ok(open.note.includes("0.2 threads") && slow.note.includes("1,000 threads"));
});

ok("preserved BULKHEAD_LIVE: 200 x 3 = 600 needed, 20 / 3 = 6.7 served, 193.3 fallback, ~97% fast", () => {
  assert.equal(N.rate * N.recsSlowS, 600);
  const served = N.recsPool / N.recsSlowS;
  assert.equal(served.toFixed(1), "6.7");
  const b = BULKHEAD_LIVE.switches.find((s) => s.id === "bulkhead");
  assert.ok(Math.abs(b.weights.late - served) < 0.01);
  assert.ok(Math.abs(b.weights.fb - (N.rate - served)) < 0.01);
  assert.ok(Math.abs(b.weights.fb + b.weights.late - N.rate) < 0.01);
  assert.equal(Math.round((b.weights.fb / N.rate) * 100), 97);
  assert.equal(BULKHEAD_LIVE.paths.find((p) => p.id === "late").ms, N.recsSlowS * 1000);
  assert.ok(b.note.includes("6.7") && b.note.includes("193.3"));
});

ok("every preserved sim passes validateSim", () => {
  for (const s of [POOL_SIM, DEADLINE_SIM, BREAKER_SIM, BREAKER_LIVE, BULKHEAD_LIVE]) {
    const r = validateSim(s);
    assert.deepEqual(r, [], JSON.stringify(r));
  }
});

console.log(`${n} checks passed`);
