// Checks for the core-concepts-first Rate Limiting & Admission Control lesson (6-step gold standard) + all 8 preserved exports.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/rate-limiting-admission-control.check.mjs
import assert from "node:assert/strict";
import {
  rateLimitingLesson as L,
  MODEL as M,
  BOUNDARY_SIM as A,
  SLIDING_SIM as B,
  BUCKET_SIM as C,
  REDIS_SIM as R,
  ADMIT as D,
  ADMIT_SIM as S,
} from "./rate-limiting-admission-control.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

// Algorithms for verifying preserved MODEL & sim exports
const fixedWindow = (events, limit, win) => {
  const c = {};
  let allowed = 0;
  for (const t of events) {
    const w = Math.floor(t / win);
    c[w] = c[w] ?? 0;
    if (c[w] < limit) (c[w]++, allowed++);
  }
  return allowed;
};
const slidingLog = (events, limit, win) => {
  const log = [];
  let allowed = 0;
  for (const t of events) {
    while (log.length && log[0] <= t - win) log.shift();
    if (log.length < limit) (log.push(t), allowed++);
  }
  return allowed;
};
const slidingCounter = (prev, cur, elapsed, win) => prev * ((win - elapsed) / win) + cur;
const tokenBucket = (cap, refill, tokens, dt, reqs) => {
  const t = Math.min(cap, tokens + refill * dt);
  const a = Math.min(t, reqs);
  return { allowed: a, rejected: reqs - a, left: t - a };
};
const leaky = (cap, rate, queue, dt, reqs) => {
  const q = Math.max(0, queue - rate * dt);
  const a = Math.min(cap - q, reqs);
  return { queued: a, dropped: reqs - a, q: q + a };
};

ok("lesson metadata preserves slug, Intermediate level, and sets noLegend: true", () => {
  assert.equal(L.slug, "rate-limiting-admission-control");
  assert.equal(L.level, "Intermediate");
  assert.equal(L.noLegend, true);
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and moment counts", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    { short: "3 Pillars", tag: "PROBLEM", kind: "ratelimit-pillars", moments: 3 },
    { short: "Algorithms", tag: "TECHNIQUE", kind: "ratelimit-algos", moments: 4 },
    { short: "Distributed", tag: "TECHNIQUE", kind: "ratelimit-distributed", moments: 4 },
    { short: "Admission Ctrl", tag: "TECHNIQUE", kind: "ratelimit-admission", moments: 4 },
    { short: "Choose", tag: "SOLUTION", kind: "ratelimit-choose", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "ratelimit-interview", moments: 5 },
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
    ["1 · Why Limit Traffic", "2 · Rate Limiter (Per-User)", "3 · Admission Control (Load)"],
  );
});

ok("Steps 2–4 include flowOverview with exact chain strips", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, ["Request", "Check quota", "Allow (200) or Reject (429)"]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, ["3 Gateways", "Atomic Redis check", "Accurate global limit"]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, ["Spike", "In-flight cap full", "Shed cheap calls", "Protect checkout"]);
  for (const idx of [1, 2, 3]) {
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("clean copy hygiene: no '3D' jargon, no invalid rpPill tone='good', empty show/metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="good"/.test(fullJson), "found invalid rpPill tone='good'");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
  }
});

ok("Step 6 Interview moments sync 1-to-1 and clearly name algorithms, Redis+Lua, and Admission Control", () => {
  const moments = L.steps[5].scene?.moments ?? [];
  assert.equal(moments.length, 5);
  const prefixes = ["Full flow", "Q1 · Algorithm?", "Q2 · Race cond", "Q3 · Redis down?", "Q4 · 429 vs 503"];
  prefixes.forEach((prefix, idx) => {
    assert.ok(moments[idx].label.startsWith(prefix), `moment ${idx} label "${moments[idx].label}" should start with "${prefix}"`);
  });
  for (const m of moments) {
    const combined = `${m.label} ${m.text}`.toLowerCase();
    assert.ok(
      combined.includes("token bucket") || combined.includes("sliding window"),
      `missing algorithm reference in ${m.label}`,
    );
    assert.ok(combined.includes("redis") && combined.includes("lua"), `missing Redis+Lua reference in ${m.label}`);
    assert.ok(combined.includes("admission control"), `missing Admission Control reference in ${m.label}`);
  }
});

ok("preserved exports: MODEL, BOUNDARY_SIM, SLIDING_SIM, BUCKET_SIM maths hold", () => {
  const ev = [...Array(M.boundary.before).fill(59.5), ...Array(M.boundary.after).fill(60.5)];
  assert.equal(fixedWindow(ev, M.limit, M.windowS), 200);
  assert.equal(slidingLog(ev, M.limit, M.windowS), 100);
  assert.match(A.frames[3].vars.out, /Fixed 200/);
  assert.match(A.frames[3].vars.out, /Log 100/);

  const { prev, cur, elapsedS } = M.sliding;
  assert.equal(slidingCounter(prev, cur, elapsedS, M.windowS), 99);
  assert.equal(slidingCounter(prev, cur + 1, elapsedS, M.windowS), 100);
  assert.match(B.frames[1].vars.est, /63 \+ 36 = 99/);

  const b = M.bucket;
  const t0 = tokenBucket(b.capacity, b.refillPerS, b.capacity, 0, b.burst);
  assert.deepEqual([t0.allowed, t0.rejected, t0.left], [10, 4, 0]);
  const t3 = tokenBucket(b.capacity, b.refillPerS, t0.left, b.laterS, b.laterReqs);
  assert.deepEqual([t3.allowed, t3.rejected], [6, 0]);
  const l0 = leaky(b.capacity, b.refillPerS, 0, 0, b.burst);
  assert.deepEqual([l0.queued, l0.dropped], [10, 4]);
  assert.equal(l0.q / b.refillPerS, 5);
  assert.match(C.frames[1].vars.token, /10 allowed, 4 get 429/);
});

ok("preserved exports: REDIS_SIM, ADMIT, ADMIT_SIM maths and validateSim pass", () => {
  const r = M.redis;
  assert.equal(r.nodes * r.tokensPerNode, r.budget);
  assert.equal(1 / r.tokensPerNode, 0.04);
  assert.equal(R.frames.length, 7);

  assert.equal(D.rate * D.fastS, D.slots);
  assert.equal(D.rate * D.slowS, 100);
  assert.equal(D.checkoutSlots + D.browseSlots, D.slots);
  for (const sw of S.switches) {
    assert.equal(
      Object.values(sw.weights).reduce((acc, v) => acc + v, 0),
      100,
      sw.id,
    );
  }
  for (const sim of [A, B, C, R, S]) assert.deepEqual(validateSim(sim), []);
});

console.log(`${n} checks passed`);
