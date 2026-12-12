// Checks for the authn/authz lesson: engines, label limits, recomputed times and rates, sim validity.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/authn-authz-identity.check.mjs
import assert from "node:assert/strict";
import {
  authnAuthzIdentityLesson as L,
  REFRESH_SIM as R,
  WINDOW_SIM as W,
  PKCE_SIM as P,
  WHERE_SIM as X,
  ACCESS_MIN,
} from "./authn-authz-identity.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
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
const min = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const times = (t) => [...t.matchAll(/\b(\d\d:\d\d)\b/g)].map((m) => m[1]);

ok("9 steps in the owner's pattern, RECAP last, no diagram", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "exchanges+board:columns",
    "chapters",
    "exchanges+explain",
    "prepsim:trace",
    "exchanges+explain",
    "prepsim:live",
    "compare",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
  assert.equal(L.level, "Intermediate");
  for (const s of L.steps) {
    assert.deepEqual(s.show, []);
    assert.ok(s.text.length >= 1 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 1100, `${s.title} ${plain(s.text.join(" ")).length}`);
    assert.ok(s.learned <= L.learn.length);
  }
});
ok("every sim passes validateSim", () => {
  for (const s of [R, W, P, ...L.steps[2].simChapters.map((c) => c.sim)]) assert.deepEqual(validateSim(s), [], s.title);
  assert.deepEqual(validateSim(X), []);
});
ok("refresh trace: access 10 min, rotation at 10:10, replay of R1 at 10:12, family revoked, A2 valid to 10:20", () => {
  assert.equal(R.frames.length, 7);
  assert.ok(/7 frames/.test(L.steps[2].simChapters[0].instruction));
  const v = R.frames.map((f) => f.vars);
  assert.equal(min(times(v[0].access)[0]) - min(v[0].time), ACCESS_MIN);
  assert.equal(v[1].time, "10:10");
  assert.equal(min(times(v[2].access)[0]) - min(v[2].time), ACCESS_MIN);
  assert.ok(/R1 used/.test(v[2].refresh));
  assert.equal(v[3].time, "10:12");
  assert.ok(/R1 sent again/.test(v[3].refresh));
  assert.ok(/revoked/.test(v[4].family) && /R2 stops now/.test(v[4].verdict));
  assert.equal(min("10:20") - min("10:12"), 8);
  assert.ok(/8 remaining minutes/.test(R.frames[4].note));
  assert.ok(/still passes/.test(v[5].verdict));
  assert.ok(/401/.test(v[6].verdict) && v[6].time === "10:20");
  for (let i = 1; i < v.length; i++) assert.ok(min(v[i].time) >= min(v[i - 1].time));
});
ok("stolen token: stolen 10:03, expires 10:10, window 7 min, worst case 10, denylist stops at once", () => {
  assert.equal(W.frames.length, 7);
  assert.ok(/7 frames/.test(L.steps[2].simChapters[1].instruction));
  const v = W.frames.map((f) => f.vars);
  assert.equal(min(times(v[0].token)[0]) - min(v[0].time), ACCESS_MIN);
  assert.equal(v[1].time, "10:03");
  assert.equal(min("10:10") - min("10:03"), 7);
  assert.ok(/7 minutes/.test(W.frames[4].note) && /10 minutes/.test(W.frames[4].note));
  assert.ok(v[2].call === "200 OK" && v[3].call === "200 OK" && v[4].call === "401");
  assert.ok(/^Replay/.test(plain(W.frames[5].note)));
  assert.equal(v[6].call, "401 at once");
  assert.ok(min(v[5].time) < min(v[1].time) + 2 && min(v[6].time) < min("10:10"));
});
ok("PKCE trace: 8 frames in order; id_token = who, access_token = what", () => {
  assert.equal(P.frames.length, 8);
  assert.ok(/8 frames/.test(L.steps[4].text.join("")) && /press the arrow/i.test(L.steps[4].text.join("")));
  const t = P.frames.map((f) => f.vars.msg + " " + f.vars.carries);
  assert.ok(/code_challenge/.test(t[1]) && /code=abc/.test(t[3]) && /code_verifier/.test(t[4]) && /access_token/.test(t[6]));
  const last = P.frames[7].note;
  assert.ok(/id_token.*who/.test(last) && /access_token.*what/.test(last));
});
ok("live sim: 100 req/s split, ON gives 12 x 403, OFF gives 12 leaks, no mTLS adds 10 of 110", () => {
  const w = (id) => X.paths.find((p) => p.id === id).weight;
  assert.equal(w("rej") + w("own") + w("x403") + w("leak") + w("spoof"), 100);
  assert.deepEqual([w("rej"), w("own"), w("x403"), w("leak")], [8, 80, 12, 0]);
  const sw = Object.fromEntries(X.switches.map((s) => [s.id, s.weights]));
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  assert.equal(sum(sw.ownOn), 100);
  assert.equal(sum(sw.ownOff), 100);
  assert.equal(sw.ownOff.x403, 0);
  assert.equal(sw.ownOff.leak / sum(sw.ownOff), 0.12);
  assert.equal(sw.noMtls.spoof / sum(sw.noMtls), 10 / 110);
  assert.equal(Math.round((100 * 10) / 110), 9);
  assert.ok(/12%/.test(X.switches[1].note) && /9%/.test(X.switches[2].note));
  assert.ok(/12 get/.test(X.switches[0].note));
  assert.ok(/100 requests per second/.test(L.steps[6].text.join("")));
});
ok("overview, compare, explain and exchanges have the required shape", () => {
  const o = L.steps[0].overview;
  assert.ok(o.options.length >= 3 && o.stages.length === 4 && o.comparisons.length === 1);
  assert.equal(L.steps[7].compare.cases.length, 4);
  assert.equal(new Set(L.steps[7].compare.cases.map((c) => c.title)).size, 4);
  const web = L.steps[7].compare.cases[0];
  assert.ok(/HttpOnly/.test(web.bestFit) && /localStorage/.test(web.rationale) && /Argon2id/.test(web.situation));
  assert.ok(/mTLS/.test(L.steps[7].compare.cases[3].bestFit) && /client credentials/.test(L.steps[7].compare.cases[3].bestFit));
  assert.equal(L.steps[3].explain.length, 4);
  assert.ok(/signed, not encrypted/.test(L.steps[3].explain[0].reasoning));
  assert.equal(L.steps[8].explain.map((e) => e.label).join("|"), "Evidence|Decision|Change the choice|Interview answer");
  assert.equal(L.steps[8].exchanges[0].wide, true);
  assert.ok(L.steps[1].board.compare.rows.length === 5 && L.steps[1].board.cards.length === 10);
  for (const s of L.steps) for (const e of s.exchanges ?? []) assert.ok(e.topology || e.messages.length === 2);
});
console.log(`${n} checks passed`);
