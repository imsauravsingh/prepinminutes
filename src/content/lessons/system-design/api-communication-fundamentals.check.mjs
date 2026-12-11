// Checks for the API communication lesson: engines, shown nodes, label limits, text sizes, the direction of the trace and
// real-time counters (illustrative numbers, direction only), the notes' numbers and the boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/api-communication-fundamentals.check.mjs
import assert from "node:assert/strict";
import {
  apiCommunicationLesson as L,
  SCREEN_SIM as T,
  REALTIME_SIM as R,
  REALTIME_MODEL as M,
} from "./api-communication-fundamentals.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) => (s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : s.config ? "tryit" : "diagram");
const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;
const words = (t) => t.trim().split(/\s+/).length;

ok("8 steps with the planned engines, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "diagram",
    "board:sort",
    "prepsim:trace",
    "diagram",
    "prepsim:live",
    "board:columns",
    "board:pick",
    "board:flip",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
});
ok("shown nodes exist, at most 3 labels per view, text sizes", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    for (const v of [s, ...(s.focus ?? []).map((f) => f.view)]) assert.ok(labels(v) <= 3, s.short);
    for (const f of s.focus ?? []) for (const fl of [...(f.view.flows ?? [])]) assert.ok(nodes.has(fl.from) && nodes.has(fl.to));
    assert.ok(s.text.length >= 2 && s.text.length <= 4, s.short);
    assert.ok(s.text.join("").length <= 900, `${s.short}: ${s.text.join("").length}`);
    assert.ok(s.learned >= 1 && s.learned <= L.learn.length);
  }
});
ok("REST step shows 200, 201 and 404", () => {
  const t = JSON.stringify(L.steps[0].focus);
  for (const c of ["200 OK", "201 Created", "404 Not Found"]) assert.ok(t.includes(c), c);
});
ok("sim specs are valid", () => {
  for (const s of [T, R]) assert.deepEqual(validateSim(s), []);
});
ok("trace: REST 3 calls and more KB than GraphQL 1; N+1 up, batching down, deep query rejected", () => {
  const f = T.frames.map((x) => Object.fromEntries(Object.entries(x.vars).map(([k, v]) => [k, Number(v)])));
  assert.equal(T.frames.length, 5);
  assert.equal(f[0].trips, 3);
  assert.equal(f[1].trips, 1);
  assert.ok(f[0].kb > f[1].kb);
  assert.ok(f[2].work > f[1].work);
  assert.equal(f[2].work, 21);
  assert.ok(f[3].work < f[2].work);
  assert.match(T.frames[4].note, /rejected/);
});
const stats = (sw) => {
  const w = { ...Object.fromEntries(R.paths.map((p) => [p.id, p.weight])), ...(sw?.weights ?? {}) };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  const avg = R.paths.reduce((a, p) => a + w[p.id] * p.ms, 0) / tot;
  return { avg, empty: w.pollEmpty / tot, held: (w.lp + w.sse + w.ws) / tot };
};
const sw = Object.fromEntries(R.switches.map((x) => [x.id, x]));
const fmt = (x) => Math.round(x).toLocaleString("en-US");
ok("real-time: polling has most empty polls and highest delay (about half the interval); pushes hold connections", () => {
  const poll = stats();
  assert.equal(poll.avg, (M.pollIntervalS * 1000) / 2);
  assert.ok(poll.empty > 0.5 && poll.held === 0);
  for (const id of ["lp10", "sse10", "ws10"]) {
    const s = stats(sw[id]);
    assert.ok(s.avg < poll.avg / 10, id);
    assert.equal(s.empty, 0);
    assert.equal(s.held, 1);
  }
  const m = M.modes;
  assert.ok(m.poll.reqPerClientS > m.longpoll.reqPerClientS && m.longpoll.reqPerClientS > m.ws.reqPerClientS);
  assert.ok(m.poll.delayMs > m.longpoll.delayMs && m.longpoll.delayMs > m.sse.delayMs && m.sse.delayMs >= m.ws.delayMs);
  assert.ok(!m.poll.holds && m.ws.holds);
});
ok("notes carry the numbers the model gives", () => {
  const req = (mode, c) => fmt(M.modes[mode].reqPerClientS * c);
  assert.ok(sw.poll100.note.includes(`${req("poll", 100000)} requests/s`));
  assert.ok(sw.lp10.note.includes(`${req("longpoll", 10000)} requests/s`));
  assert.ok(sw.lp100.note.includes(`${req("longpoll", 100000)} requests/s`));
  assert.ok(L.steps[4].text.join("").includes(`${req("poll", 10000)} requests/s`));
  for (const [id, c] of [
    ["lp10", "10,000"],
    ["lp100", "100,000"],
    ["sse10", "10,000"],
    ["sse100", "100,000"],
    ["ws10", "10,000"],
    ["ws100", "100,000"],
  ])
    assert.ok(sw[id].note.includes(c), id);
  assert.ok(/sticky|stateful/i.test(L.steps[4].text.join("") + sw.ws100.note));
});
ok("sort board: GET, PUT, DELETE safe; POST, PATCH need a key; reasons under 20 words", () => {
  const b = L.steps[1].board;
  const col = Object.fromEntries(b.cards.map((c) => [c.id, c.col]));
  assert.deepEqual(col, { get: "safe", put: "safe", delete: "safe", post: "key", patch: "key" });
  for (const c of b.cards) assert.ok(c.why && words(c.why) < 20 && words(c.text) < 12);
});
ok("columns board: 5 rows x 3 columns, cells under 10 words", () => {
  const b = L.steps[5].board;
  assert.equal(b.compare.rows.length, 5);
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 5);
  for (const c of b.cards) assert.ok(words(c.text) < 10, c.text);
});
ok("pick board: 6 scenarios, start null, reasons, pagination and versioning present", () => {
  const b = L.steps[6].board;
  assert.equal(b.start, null);
  assert.ok(b.options.length >= 4);
  for (const o of b.options) assert.ok(o.verdict && o.rows.some((r) => r[2] === "good") && o.rows.some((r) => r[2] === "bad"));
  const t = JSON.stringify(b);
  assert.ok(/cursor/.test(t) && /\/v2/.test(t));
  assert.ok(/cursor/.test(L.steps[1].text.join("")) && /version/i.test(L.steps[1].text.join("")));
});
ok("flip board covers idempotent, cursor, N+1, protobuf, HTTP/2, SSE vs WebSocket", () => {
  const t = JSON.stringify(L.steps[7].board.cards);
  for (const k of ["Idempotent", "Cursor", "N+1", "protobuf", "HTTP/2", "SSE", "WebSocket"]) assert.ok(t.includes(k), k);
});
console.log(`${n} checks passed`);
