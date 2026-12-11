// Checks for the service discovery lesson: engines, nodes, label limits, lifecycle trace, tuning sim direction (illustrative) and boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/service-discovery-health.check.mjs
import assert from "node:assert/strict";
import { serviceDiscoveryLesson as L, LIFECYCLE_SIM as T, TUNE_SIM as S, TUNE_MODEL as M } from "./service-discovery-health.ts";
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
const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;
const words = (t) => t.trim().split(/\s+/).length;
const plain = (t) => t.replace(/<[^>]+>/g, "");

ok("8 steps in the owner's engine pattern, one diagram step for the moved instance, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "diagram",
    "prepsim:trace",
    "exchanges+board:columns",
    "exchanges+explain",
    "prepsim:live",
    "compare",
    "exchanges+explain",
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
    assert.ok(s.text.length >= 1 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 1100, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("step 1: fixed call ok, replaced call fails, registry stage succeeds", () => {
  const [f, r, g] = L.steps[1].focus;
  assert.ok(f.view.flows.every((x) => x.kind === "request"));
  assert.ok(r.view.flows.some((x) => x.kind === "fail" && x.to === "b"));
  assert.equal(r.view.state.reg, "ghost");
  assert.ok(g.view.flows.some((x) => x.from === "caller" && x.to === "reg" && x.kind === "lookup"));
  assert.ok(g.view.flows.some((x) => x.to === "b" && x.kind === "request"));
  assert.equal(g.view.state.reg, "ok");
  assert.equal(g.view.metrics.call[0], "ok");
});
ok("lifecycle trace: 8 frames, stale entry returned, then expired and absent", () => {
  assert.equal(T.frames.length, 8);
  assert.ok(/8 frames/.test(L.steps[2].text.join("")) && /press the arrow/i.test(L.steps[2].text.join("")));
  const v = T.frames.map((x) => x.vars);
  for (const k of ["Register", "Heartbeat", "Lookup", "crash", "TTL expiry", "Lookup again"])
    assert.ok(
      v.some((x) => x.stage.includes(k)),
      k,
    );
  const stale = v.findIndex((x) => x.listed === "A, B" && /B dead/.test(x.lookup));
  const gone = v.findIndex((x) => x.listed === "A" && x.lookup === "A");
  assert.ok(stale >= 0 && gone > stale);
  assert.match(T.frames[4].note, /2 of 3/);
  assert.match(T.frames[5].note, /15 s/);
  assert.match(JSON.stringify(T.frames), /fault-tolerance-failover/);
  assert.match(JSON.stringify(T.frames), /circuit-breaker-bulkhead/);
});
ok("columns board: 3 rows x 3 columns, short cells, DNS TTL cost, named examples", () => {
  const b = L.steps[3].board;
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 3);
  assert.deepEqual(
    b.columns.map((c) => c.label),
    ["Who looks up", "Strength", "Cost"],
  );
  for (const c of b.cards) assert.ok(words(c.text) < 10);
  assert.equal(b.compare.rows.length, 3);
  assert.ok(b.compare.reveal);
  assert.ok(
    /TTL/.test(JSON.stringify(b)) &&
      /Kubernetes Services/.test(JSON.stringify(b)) &&
      /cloud load balancers/.test(JSON.stringify(b)),
  );
});
ok("check cards: stuck → liveness, warming → readiness, database out of both, optional feature degrades", () => {
  const e = L.steps[4].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Stuck", "Not ready yet", "Shared dependency", "Optional feature"],
  );
  assert.match(e[0].reasoning, /Liveness/);
  assert.match(e[1].reasoning, /readiness/);
  assert.match(e[2].reasoning, /out of liveness/);
});
ok("sim spec passes validateSim", () => {
  for (const s of [T, S]) assert.deepEqual(validateSim(s), []);
});
const sw = Object.fromEntries(
  S.switches.map((x) => {
    const w = { ...Object.fromEntries(S.paths.map((p) => [p.id, p.weight])), ...x.weights };
    const m = { ...Object.fromEntries(S.paths.map((p) => [p.id, p.ms])), ...x.ms };
    const tot = Object.values(w).reduce((a, b) => a + b, 0);
    const avg = S.paths.reduce((a, p) => a + w[p.id] * m[p.id], 0) / tot;
    return [x.id, { tot, avg, dead: (w.toDead / tot) * 100, wrong: (w.wrong / tot) * 100 }];
  }),
);
const model = (iMs, t, slow) => {
  const det = iMs * t;
  const dead = (det / 1000) * M.deadPctPerSecond;
  const wrong = slow ? Math.round((1 - (1 - M.missChance ** t) ** (M.windowS / (iMs / 1000))) * 100) : 0;
  return { det, dead, wrong };
};
ok("every switch matches the model: detection, dead share and wrongly removed, weights total 100", () => {
  for (const [id, iMs, t, slow] of [
    ["L3c", M.longMs, 3, 0],
    ["L1c", M.longMs, 1, 0],
    ["S3c", M.shortMs, 3, 0],
    ["S1c", M.shortMs, 1, 0],
    ["L3s", M.longMs, 3, 1],
    ["L1s", M.longMs, 1, 1],
    ["S3s", M.shortMs, 3, 1],
    ["S1s", M.shortMs, 1, 1],
  ]) {
    const e = model(iMs, t, slow);
    assert.equal(sw[id].tot, 100, id);
    assert.equal(sw[id].avg, e.det, id);
    assert.equal(sw[id].dead, e.dead, id);
    assert.equal(sw[id].wrong, e.wrong, id);
  }
});
ok(
  "direction: short interval lowers detection and dead requests; threshold 1 + slow removes more, threshold 3 less but slower",
  () => {
    assert.ok(sw.S3c.avg < sw.L3c.avg && sw.S1c.avg < sw.L1c.avg);
    assert.ok(sw.S3c.dead < sw.L3c.dead && sw.S1c.dead < sw.L1c.dead);
    assert.ok(sw.S1s.wrong > sw.S3s.wrong && sw.L1s.wrong > sw.L3s.wrong);
    assert.ok(sw.S1c.avg < sw.S3c.avg && sw.L1c.avg < sw.L3c.avg);
    assert.ok(sw.S3s.avg > sw.S1s.avg);
    assert.ok(sw.S1s.wrong > sw.L1s.wrong);
    assert.ok(sw.L3c.wrong === 0 && sw.S1c.wrong === 0);
  },
);
ok("notes carry the numbers, text names switches and counters, says illustrative", () => {
  const raw = Object.fromEntries(S.switches.map((x) => [x.id, x]));
  assert.ok(
    raw.L3c.note.includes("15,000 ms") &&
      raw.S1c.note.includes("1,000 ms") &&
      raw.L1s.note.includes("46%") &&
      raw.S1s.note.includes("95%"),
  );
  assert.ok(raw.L3c.down.includes("dead"));
  const t = plain(L.steps[5].text.join(" "));
  assert.ok(/illustrative/i.test(t) && /illustrative/i.test(S.title));
  for (const k of ["Detection time", "Requests sent to the dead instance", "Healthy instances wrongly removed"])
    assert.ok(t.includes(k), k);
  for (const id of ["L3c", "S1c", "L1s", "S1s", "S3s"]) assert.ok(t.includes(raw[id].label), id);
});
ok("choose: 4 situations with revisit conditions, no AI", () => {
  const c = L.steps[6].compare.cases;
  assert.equal(c.length, 4);
  for (const x of c) assert.ok(x.reconsider && x.rationale && !/\b(AI|LLM)\b/.test(JSON.stringify(x)));
});
ok("recap covers lifecycle, check types and pointers", () => {
  const e = L.steps[7].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  const all = (JSON.stringify(e) + L.steps[7].text.join(" ")).toLowerCase();
  for (const k of ["register", "liveness", "readiness", "fault-tolerance-failover", "circuit-breaker-bulkhead", "cached"])
    assert.ok(all.includes(k), k);
});
console.log(`${n} checks passed`);
