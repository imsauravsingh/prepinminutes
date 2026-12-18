// Checks for the circuit breaker lesson: engines, nodes, text sizes, thread maths, retry amplification, deadline budget, sims.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/circuit-breaker-bulkhead.check.mjs
import assert from "node:assert/strict";
import {
  circuitBreakerLesson as L,
  NUMBERS as N,
  POOL_SIM,
  DEADLINE_SIM,
  BREAKER_SIM,
  BREAKER_LIVE,
  BULKHEAD_LIVE,
} from "./circuit-breaker-bulkhead.ts";
import { validateSim } from "../../../components/sim/validate.ts";

const ok = (name, fn) => {
  fn();
  console.log("ok -", name);
};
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
const num = (s) => Number(String(s).replace(/,/g, ""));
const all = (s) => JSON.stringify(s);

ok("8 steps in the owner's engine pattern, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "chapters",
    "exchanges+explain",
    "chapters",
    "prepsim:live",
    "exchanges+board:columns",
    "compare",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
  assert.equal(L.level, "Intermediate");
  const nodes = new Set(L.nodes.map((x) => x.id));
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id));
    assert.ok(s.text.length >= 1 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 1100, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
});
ok("threads = rate x latency: 20, 50, 200, 1,000, 1, 160", () => {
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
  assert.ok(
    /6 frames/.test(all(L.steps[1].simChapters[0].instruction)) && /press the arrow/i.test(L.steps[1].simChapters[0].instruction),
  );
});
ok("deadline budget: 2,000 ms, 800 per attempt, third skipped with 400 left", () => {
  assert.equal(DEADLINE_SIM.frames.length, 7);
  assert.ok(/7 frames/.test(L.steps[1].simChapters[1].instruction));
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
  const ceil = [0, 1, 2, 3].map((n) => 100 * 2 ** n);
  assert.deepEqual(ceil, [100, 200, 400, 800]);
  const t = all(L.steps[2]);
  for (const s of ["27 attempts", "5,400", "100, 200, 400, 800", "50, 100, 200, 400", "220"]) assert.ok(t.includes(s), s);
});
ok("breaker: 10 of 20 = 50%, 3 probes, 30 s, reopen branch", () => {
  assert.equal(10 / 20, 0.5);
  assert.equal(BREAKER_SIM.frames.length, 7);
  assert.ok(/7 frames/.test(L.steps[3].simChapters[0].instruction));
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
ok("bulkhead: 200 x 3 = 600 needed, 20 / 3 = 6.7 served, 193.3 fallback, about 97% fast", () => {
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
  const t = all(L.steps[4]);
  assert.ok(t.includes("600") && t.includes("6.7"));
});
ok("fallbacks: payments never fakes success; composition order stated", () => {
  const t = all(L.steps[5]) + all(L.steps.at(-1));
  assert.ok(/never (a )?fake success|never fakes success|never show .paid/i.test(t));
  const comp = L.steps[5].exchanges[0].topology.nodes.map((n) => n[2]);
  assert.deepEqual(comp, ["Fallback", "Deadline", "Retry", "Breaker", "Bulkhead", "Timeout + call"]);
  assert.ok(
    all(L.steps.at(-1)).includes(
      "fallback( deadline( retry with budget and jitter( breaker( bulkhead( per-attempt timeout( call )))))",
    ),
  );
  assert.ok(all(L.steps.at(-1)).includes("Retry sits outside the breaker"));
});
ok("choose: 4 scenarios; recap cards in order", () => {
  const c = L.steps[6].compare.cases;
  assert.equal(c.length, 4);
  assert.equal(new Set(c.map((x) => x.title)).size, 4);
  for (const x of c) if (x.exchange) assert.ok(x.exchange.messages);
  assert.deepEqual(
    L.steps.at(-1).explain.map((e) => e.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  assert.equal(L.steps.at(-1).exchanges.length, 3);
  assert.ok(L.steps.at(-1).exchanges[0].wide);
});
ok("every sim passes validateSim", () => {
  for (const s of [POOL_SIM, DEADLINE_SIM, BREAKER_SIM, BREAKER_LIVE, BULKHEAD_LIVE]) {
    const r = validateSim(s);
    assert.deepEqual(r, [], JSON.stringify(r));
  }
});
