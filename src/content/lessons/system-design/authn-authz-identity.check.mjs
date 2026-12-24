// Checks for the core-concepts-first Authentication, Authorization & Identity lesson (6-step gold standard) + all preserved sim exports.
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

const plain = (t) => t.replace(/<[^>]+>/g, "");
const min = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const times = (t) => [...t.matchAll(/\b(\d\d:\d\d)\b/g)].map((m) => m[1]);

ok("lesson metadata preserves slug, title, level, minutes, and sets noLegend: true", () => {
  assert.equal(L.slug, "authn-authz-identity");
  assert.equal(L.title, "Authentication, Authorization & Identity");
  assert.equal(L.level, "Intermediate");
  assert.equal(L.minutes, 14);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.equal(ACCESS_MIN, 10);
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    {
      short: "AuthN vs AuthZ",
      tag: "PROBLEM",
      kind: "auth-pillars",
      labels: ["1 · Who? (AuthN)", "2 · May You? (AuthZ)", "3 · Identity Flows"],
    },
    {
      short: "Sessions & JWT",
      tag: "TECHNIQUE",
      kind: "auth-sessions",
      labels: ["1 · Session Cookie", "2 · Signed JWT", "3 · JWT Anatomy & JWKS", "4 · Rotation & Revoke"],
    },
    {
      short: "OAuth + PKCE",
      tag: "TECHNIQUE",
      kind: "auth-oauth",
      labels: ["1 · Redirect + State", "2 · PKCE Challenge", "3 · Code Exchange", "4 · ID vs Access Token"],
    },
    {
      short: "Roles & Access",
      tag: "TECHNIQUE",
      kind: "auth-rbac",
      labels: ["1 · 401 vs 403", "2 · RBAC & Scopes", "3 · ABAC & IDOR Fix", "4 · Service mTLS"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "auth-choose",
      labels: ["1 · Web login", "2 · Mobile app", "3 · Partner API", "4 · Service-to-service"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "auth-interview",
      labels: ["Full flow", "Q1 · Session vs JWT", "Q2 · Revoke JWT", "Q3 · 401 vs 403 / IDOR", "Q4 · OAuth + PKCE"],
    },
  ];

  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
    assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
    assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
    assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
    assert.deepEqual(
      s.scene?.moments?.map((m) => m.label),
      exp.labels,
      `step ${i + 1} moment labels`,
    );
  });
});

ok("Steps 2–4 include flowOverview with exact chain strips", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, ["Sign in", "Issue cookie or JWT", "Verify per call", "Rotate / revoke"]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, ["Redirect + S256", "User approves", "Exchange code + verifier", "Use tokens"]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, ["Gateway 401", "Check role/scope", "Check owner (IDOR)", "Internal mTLS"]);
  for (const idx of [1, 2, 3]) {
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("copy hygiene: no '3D' jargon, no backticks in HTML, valid rpPill tones, Think of it like… in every moment", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    assert.ok(s.learned <= L.learn.length, `${s.short} learned`);
    for (const m of s.scene?.moments ?? []) {
      assert.equal(m.html, true, `${s.short} / ${m.label} html`);
      assert.ok(!m.text.includes("`"), `${s.short} / ${m.label} has literal backtick`);
      assert.ok(m.text.includes("<small>Think of it like…</small>"), `${s.short} / ${m.label} missing Think of it like…`);
    }
  }
});

ok("preserves key technical numbers and concepts across lesson copy", () => {
  const full = JSON.stringify(L);
  for (const needle of [
    "Argon2id",
    "bcrypt",
    "HttpOnly; Secure; SameSite=Lax",
    "RS256",
    "kid",
    "R1→R2",
    "F1",
    "1 ms",
    "S256(V)",
    "state",
    "9001",
    "9002",
    "100 req/s",
    "+10",
  ]) {
    assert.ok(full.includes(needle), `missing key concept/number: ${needle}`);
  }
});

ok("every preserved sim passes validateSim", () => {
  for (const s of [R, W, P, X]) assert.deepEqual(validateSim(s), [], s.title);
});

ok("preserved REFRESH_SIM: access 10 min, rotation at 10:10, replay of R1 at 10:12, family revoked, A2 valid to 10:20", () => {
  assert.equal(R.frames.length, 7);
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

ok("preserved WINDOW_SIM: stolen 10:03, expires 10:10, window 7 min, worst case 10, denylist stops at once", () => {
  assert.equal(W.frames.length, 7);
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

ok("preserved PKCE_SIM: 8 frames in order; id_token = who, access_token = what", () => {
  assert.equal(P.frames.length, 8);
  const t = P.frames.map((f) => f.vars.msg + " " + f.vars.carries);
  assert.ok(/code_challenge/.test(t[1]) && /code=abc/.test(t[3]) && /code_verifier/.test(t[4]) && /access_token/.test(t[6]));
  const last = P.frames[7].note;
  assert.ok(/id_token.*who/.test(last) && /access_token.*what/.test(last));
});

ok("preserved WHERE_SIM: 100 req/s split, ON gives 12 x 403, OFF gives 12 leaks, no mTLS adds 10 of 110", () => {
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
});

console.log(`${n} checks passed`);
