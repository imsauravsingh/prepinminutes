// Checks for the API gateway lesson: engines, shown nodes, label limits, text sizes, the pipeline trace, the direction of the
// cost counters (illustrative numbers, direction only) and the boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/api-gateway-reverse-proxy.check.mjs
import assert from "node:assert/strict";
import { apiGatewayLesson as L, PIPELINE_SIM as T, GATEWAY_COST_SIM as G, COST_MODEL as M } from "./api-gateway-reverse-proxy.ts";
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

ok("8 steps in the owner's engine pattern, one diagram step for the topology, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "diagram",
    "exchanges+board:columns",
    "prepsim:trace",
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
    assert.ok(s.show.length <= 5);
    assert.ok(labels(s) <= 3, s.title);
    for (const f of s.focus ?? []) {
      assert.ok(labels(f.view) <= 3, f.id);
      for (const fl of f.view.flows ?? []) assert.ok(nodes.has(fl.from) && nodes.has(fl.to));
    }
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    assert.ok(plain(s.text.join(" ")).length <= 900, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("step 1: direct view has 3 lines and 3 addresses, gateway view one address", () => {
  const [d, g] = L.steps[1].focus;
  assert.equal(d.view.flows.filter((f) => f.to !== "gw").length, 3);
  assert.equal(d.view.metrics.addr[0], "3");
  assert.equal(g.view.metrics.addr[0], "1");
  assert.ok(g.view.flows.some((f) => f.from === "client" && f.to === "gw"));
});
ok("columns board: 5 rows x 3 columns, cells under 10 words, overlap stated", () => {
  const b = L.steps[2].board;
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 5);
  for (const c of b.cards) assert.ok(words(c.text) < 10);
  assert.equal(b.compare.rows.length, 5);
  assert.ok(/one product/i.test(L.steps[2].text.join(" ")));
});
ok("trace: 7 frames, stage advances, 401 never reaches the service, 504 after timeout, pointers only", () => {
  assert.equal(T.frames.length, 7);
  assert.ok(L.steps[3].text.join("").includes("7 frames"));
  assert.ok(/press the arrow/i.test(L.steps[3].text.join("")));
  const f = T.frames.map((x) => x.vars);
  assert.deepEqual(
    f.map((v) => v.stage),
    ["1 TLS", "2 Route", "3 Edge checks", "3 Edge checks", "4 Forward", "5 Response", "6 Error path"],
  );
  assert.equal(f[3].status, "401");
  assert.equal(f[3].svc, "No");
  assert.ok(T.frames[3].note.includes("never saw"));
  assert.equal(f[6].status, "504");
  assert.match(T.frames[6].note, /timeout/);
  assert.equal(f[5].status, "200");
  assert.match(T.frames[2].note, /auth and rate-limiting topics/);
  assert.match(T.frames[4].note, /service discovery/);
});
ok("sim specs pass validateSim", () => {
  for (const s of [T, G]) assert.deepEqual(validateSim(s), []);
});
const stats = (sw) => {
  const w = { ...Object.fromEntries(G.paths.map((p) => [p.id, p.weight])), ...(sw?.weights ?? {}) };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  const avg = G.paths.reduce((a, p) => a + w[p.id] * p.ms, 0) / tot;
  const pct = (ids) => (ids.reduce((a, id) => a + w[id], 0) / tot) * 100;
  return { avg, success: pct(["light", "heavy", "queued"]), heavy: pct(["heavy", "queued"]) };
};
const sw = Object.fromEntries(G.switches.map((x) => [x.id, x]));
ok("cost sim: one replica failing drops success to 0, two replicas stay high", () => {
  const base = stats();
  assert.equal(base.success, 100);
  assert.equal(stats(sw.oneFail).success, 0);
  assert.ok(stats(sw.twoFail).success > 95 && stats(sw.twoFail).success < 100);
  assert.equal(stats(sw.twoFail).success, 100 - M.twoReplicaFailPct);
  assert.ok(stats(sw.oneFail).avg > stats(sw.twoFail).avg && stats(sw.twoFail).avg > base.avg);
  assert.ok(sw.oneFail.down.includes("gw"));
});
ok("cost sim: heavy work raises added latency and gateway load; one replica is worse than two; switching back reverses", () => {
  const base = stats();
  const one = stats(sw.oneHeavy);
  const two = stats(sw.twoHeavy);
  assert.equal(base.heavy, 0);
  assert.ok(two.avg > base.avg && one.avg > two.avg);
  assert.ok(two.heavy > base.heavy && one.heavy >= two.heavy);
  assert.equal(stats(sw.one).avg, base.avg);
  assert.equal(two.avg, M.heavyMs);
  assert.equal(one.avg, M.queuedMs);
});
ok("notes and text carry the model's numbers and the step names the switches and counters", () => {
  assert.ok(sw.one.note.includes(`${M.lightMs} ms`));
  assert.ok(sw.oneFail.note.includes("3,000 ms") && M.timeoutMs === 3000);
  assert.ok(sw.twoFail.note.includes(`${M.twoReplicaFailPct}%`));
  assert.ok(sw.oneHeavy.note.includes(`${M.queuedMs} ms`));
  assert.ok(sw.twoHeavy.note.includes(`${M.heavyMs} ms`));
  const t = plain(L.steps[5].text.join(" "));
  assert.ok(/illustrative/i.test(t) && /illustrative/i.test(G.title));
  for (const id of ["oneFail", "twoFail"]) assert.ok(t.includes(sw[id].label), id);
  for (const c of ["Success rate", "Added latency"]) assert.ok(t.includes(c), c);
});
ok("overview: 4 roles with every field and a scenario pair with an exercise", () => {
  const o = L.steps[0].overview;
  assert.deepEqual(
    o.options.map((x) => x.name),
    ["Reverse proxy", "Load balancer", "API gateway", "BFF"],
  );
  for (const x of o.options)
    for (const k of ["interaction", "useWhen", "poorFit", "example", "benefit", "cost", "limitation"]) assert.ok(x[k], k);
  assert.ok(o.comparisons[0].exercise.choices.length >= 3);
});
ok("boundary cards: edge work, aggregation nuance, business rules out, per-record permissions in the service", () => {
  const e = L.steps[4].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Edge work", "Aggregation", "Business rules", "Permissions"],
  );
  assert.match(JSON.stringify(e), /slowest/);
  assert.match(JSON.stringify(e), /god gateway/);
});
ok("choose: 4 traffic types with an exchange each, each with a revisit condition, no AI", () => {
  const c = L.steps[6].compare;
  assert.deepEqual(
    c.cases.map((x) => x.bestFit),
    ["Reverse proxy", "API gateway", "Gateway + BFF", "Direct or mesh"],
  );
  for (const x of c.cases) assert.ok(x.exchange && x.reconsider && !/\b(AI|LLM)\b/.test(JSON.stringify(x)));
});
ok("recap: evidence → answer, covers TLS, single point of failure, business logic, service discovery", () => {
  const e = L.steps[7].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  const all = JSON.stringify(e) + L.steps[7].text.join(" ");
  for (const k of ["TLS", "single point of failure", "business logic", "service discovery"]) assert.ok(all.includes(k), k);
});
console.log(`${n} checks passed`);
