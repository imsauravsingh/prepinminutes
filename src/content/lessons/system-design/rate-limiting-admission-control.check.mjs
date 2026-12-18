// Checks for the rate limiting lesson: engines, algorithms implemented here and compared with the sims, Redis race, Little's law.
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

// Algorithms
const fixedWindow = (events, limit, win) => {
  const c = {};
  let ok = 0;
  for (const t of events) {
    const w = Math.floor(t / win);
    c[w] = c[w] ?? 0;
    if (c[w] < limit) (c[w]++, ok++);
  }
  return ok;
};
const slidingLog = (events, limit, win) => {
  const log = [];
  let ok = 0;
  for (const t of events) {
    while (log.length && log[0] <= t - win) log.shift();
    if (log.length < limit) (log.push(t), ok++);
  }
  return ok;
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

ok("8 steps in the owner's pattern, RECAP last, level Intermediate", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "exchanges+board:columns",
    "chapters",
    "prepsim:trace",
    "exchanges+explain",
    "prepsim:live",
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
});
ok("boundary burst: fixed window 200 in 1 s, sliding log 100", () => {
  const ev = [...Array(M.boundary.before).fill(59.5), ...Array(M.boundary.after).fill(60.5)];
  assert.equal(fixedWindow(ev, M.limit, M.windowS), 200);
  assert.equal(slidingLog(ev, M.limit, M.windowS), 100);
  const f = A.frames;
  assert.match(f[3].vars.out, /Fixed 200/);
  assert.match(f[3].vars.out, /Log 100/);
  assert.match(f[3].note, /200 in 1 second/);
});
ok("sliding window counter: 99 allows, then 100 rejects", () => {
  const { prev, cur, elapsedS } = M.sliding;
  const e = slidingCounter(prev, cur, elapsedS, M.windowS);
  assert.equal(e, 99);
  assert.ok(e < M.limit);
  assert.equal(slidingCounter(prev, cur + 1, elapsedS, M.windowS), 100);
  assert.match(B.frames[1].vars.est, /= 63 \+ 36 = 99|63 \+ 36 = 99/);
  assert.match(B.frames[2].vars.est, /100/);
  assert.match(B.frames[2].vars.cur, /37/);
});
ok(
  "token bucket 14 gives 10 allowed, 4 rejected, then 6 of 6 after 3 s; leaky bucket queues 10, drops 4, 10th leaves at 5 s",
  () => {
    const b = M.bucket;
    const t0 = tokenBucket(b.capacity, b.refillPerS, b.capacity, 0, b.burst);
    assert.deepEqual([t0.allowed, t0.rejected, t0.left], [10, 4, 0]);
    const t3 = tokenBucket(b.capacity, b.refillPerS, t0.left, b.laterS, b.laterReqs);
    assert.deepEqual([t3.allowed, t3.rejected], [6, 0]);
    const l0 = leaky(b.capacity, b.refillPerS, 0, 0, b.burst);
    assert.deepEqual([l0.queued, l0.dropped], [10, 4]);
    assert.equal(l0.q / b.refillPerS, 5);
    const l3 = leaky(b.capacity, b.refillPerS, l0.q, b.laterS, b.laterReqs);
    assert.deepEqual([l3.q - l3.queued, l3.queued, l3.dropped], [4, 6, 0]);
    assert.equal(l3.q / b.refillPerS + b.laterS, 8);
    assert.match(C.frames[1].vars.token, /10 allowed, 4 get 429/);
    assert.match(C.frames[1].vars.leaky, /10 queued, 4 dropped/);
    assert.match(C.frames[2].vars.token, /6 of 6/);
    assert.match(C.frames[3].note, /10 \/ 2 per second/);
    const t5 = tokenBucket(b.capacity, b.refillPerS, t3.left, 2, 0).left;
    assert.equal(t5, 4);
    assert.equal(C.frames[3].vars.token, `${t5} tokens`);
    assert.match(C.frames[3].note, /holds <b>4<\/b> tokens/);
  },
);
ok("Redis race: GET+SET gives 101, atomic INCR rejects the second; local+global cuts calls to 1 in 25 (4%)", () => {
  const r = M.redis;
  let store = r.count;
  const reads = [store, store];
  let allowed = 0;
  for (const rd of reads) if (rd < r.budget) (allowed++, (store = rd + 1));
  assert.equal(allowed, 2);
  assert.equal(r.count + allowed, 101);
  assert.equal(store, 100);
  let c = r.count;
  const res = [1, 2].map(() => {
    c += 1;
    return { v: c, allow: c <= r.budget };
  });
  assert.deepEqual(
    res.map((x) => x.v),
    [100, 101],
  );
  assert.deepEqual(
    res.map((x) => x.allow),
    [true, false],
  );
  assert.equal(r.nodes * r.tokensPerNode, r.budget);
  assert.equal(1 / r.tokensPerNode, 0.04);
  const t = JSON.stringify(R.frames);
  for (const re of [
    /reads 99/,
    /sets 100/,
    /True count 101/,
    /returns 100/,
    /returns 101/,
    /EXPIRE 60/,
    /Lua/,
    /50,000/,
    /1 call per 25/,
    /4 gateways x 25 tokens = 100/,
    /4%/,
  ])
    assert.match(t, re);
  assert.ok(
    String(R.frames.length) && /7 frames/.test(L.steps[3].text.join("")) && /press the arrow/i.test(L.steps[3].text.join("")),
  );
  assert.equal(R.frames.length, 7);
});
ok("chapters step says frame counts", () => {
  const c = L.steps[2].simChapters;
  assert.deepEqual(
    c.map((x) => x.sim.frames.length),
    [4, 3, 4],
  );
  assert.match(c[0].instruction, /4 frames/);
  assert.match(c[1].instruction, /3 frames/);
  assert.match(c[2].instruction, /4 frames/);
});
ok("Retry-After: 15 s at :45, 1 s for an empty bucket refilling 2/s", () => {
  assert.equal(60 - 45, 15);
  assert.equal(Math.ceil(1 / M.bucket.refillPerS), 1);
  const t = JSON.stringify(L.steps[4]);
  assert.match(t, /Retry-After: 15/);
  assert.match(t, /Retry-After: 1/);
  assert.match(t, /fail-open|Fail <b>open<\/b>|fail closed|Fail closed|<b>Fail closed<\/b>/);
});
ok("admission sim: Little's law and slot shares match every switch", () => {
  const inflight = (r, s) => r * s;
  assert.equal(inflight(D.rate, D.fastS), D.slots);
  assert.equal(D.slots / D.fastS, D.rate);
  assert.equal(inflight(D.rate, D.slowS), 100);
  const slotRate = D.slots / D.slowS;
  const w = Object.fromEntries(S.switches.map((s) => [s.id, s.weights]));
  assert.deepEqual(w.rateFast, { co: 100, br: 0, slow: 0, rej: 0 });
  assert.deepEqual(w.rateSlow, { co: slotRate, br: 0, slow: D.rate - slotRate, rej: 0 });
  assert.deepEqual(w.concSlow, { co: slotRate, br: 0, slow: 0, rej: D.rate - slotRate });
  const browseDemand = D.rate - D.checkoutDemand;
  const coShare = (slotRate * D.checkoutDemand) / D.rate;
  assert.deepEqual(w.flood, { co: coShare, br: slotRate - coShare, slow: 0, rej: D.rate - slotRate });
  const co = Math.min(D.checkoutDemand, D.checkoutSlots / D.slowS);
  const br = Math.min(browseDemand, D.browseSlots / D.slowS);
  assert.deepEqual(w.priority, { co, br, slow: 0, rej: D.rate - co - br });
  assert.equal(co, D.checkoutDemand);
  assert.equal(D.checkoutSlots + D.browseSlots, D.slots);
  for (const s of S.switches)
    assert.equal(
      Object.values(s.weights).reduce((a, b) => a + b, 0),
      100,
      s.id,
    );
});
ok("columns board: 5 rows x 4 columns, short cells", () => {
  const b = L.steps[1].board;
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 5);
  assert.equal(b.compare.rows.length, 5);
  for (const c of b.cards) assert.ok(words(c.text) <= 8, c.text);
  assert.ok(b.compare.reveal);
});
ok("explain cards: 4 cases, compare has 4 distinct cases, recap cards", () => {
  assert.equal(L.steps[4].explain.length, 4);
  const c = L.steps[6].compare.cases;
  assert.equal(c.length, 4);
  assert.equal(new Set(c.map((x) => x.title)).size, 4);
  assert.deepEqual(
    L.steps[7].explain.map((x) => x.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  assert.match(JSON.stringify(L.steps[7]), /Backpressure and Load Shedding/);
  assert.match(JSON.stringify(L.steps[0]), /shared NAT|NAT/);
});
ok("sim specs pass validateSim", () => {
  for (const s of [A, B, C, R, S]) assert.deepEqual(validateSim(s), []);
});
console.log(`${n} checks passed`);
