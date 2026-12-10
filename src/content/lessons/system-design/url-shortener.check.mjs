// Checks for the URL Shortener lesson and its PrepSim specs.
import assert from "node:assert/strict";
import { urlShortenerLesson as L, BASE62_SIM, CACHE_SIM, WHATIF_SIM } from "./url-shortener.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const A = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const b62 = (x) => {
  let s = "";
  do {
    s = A[x % 62] + s;
    x = Math.floor(x / 62);
  } while (x > 0);
  return s;
};

ok("every PrepSim spec in the lesson is valid", () => {
  for (const s of [BASE62_SIM, CACHE_SIM, WHATIF_SIM]) assert.deepEqual(validateSim(s), [], s.title);
  for (const st of L.steps) if (st.sim) assert.deepEqual(validateSim(st.sim), []);
});
ok("base62 frames match real encoding", () => {
  assert.equal(b62(11157), "2TX");
  assert.equal(b62(11158), "2TY");
  assert.equal(BASE62_SIM.frames[4].tape.join(""), "2TX");
  assert.equal(BASE62_SIM.frames[5].tape.join(""), "2TY");
  for (const f of BASE62_SIM.frames.slice(1, 4)) {
    const n0 = Number(f.vars.n);
    assert.equal(Number(f.vars.q), Math.floor(n0 / 62));
    assert.equal(Number(f.vars.r), n0 % 62);
    assert.equal(f.vars.c, A[n0 % 62]);
  }
});
ok("62^7 is about 3.5 trillion and lasts ~2,900 years at 100M/month", () => {
  assert.ok(Math.abs(62 ** 7 / 1e12 - 3.5) < 0.05);
  assert.ok(Math.abs(62 ** 7 / 1.2e9 - 2900) < 100);
});
ok("cache sim averages under 10 ms; cache down goes over", () => {
  const avg = (paths) => {
    const w = paths.reduce((a, p) => a + p.weight, 0);
    return paths.reduce((a, p) => a + (p.weight * p.ms) / w, 0);
  };
  assert.ok(avg(CACHE_SIM.paths) < 10);
  const down = WHATIF_SIM.switches.find((s) => s.id === "down");
  assert.ok(avg(WHATIF_SIM.paths.map((p) => ({ ...p, weight: down.weights[p.id] ?? p.weight, ms: down.ms?.[p.id] ?? p.ms }))) > 10);
});
ok("every shown node exists and steps use one engine each", () => {
  const ids = new Set(L.nodes.map((x) => x.id));
  for (const st of L.steps) {
    st.show.forEach((id) => assert.ok(ids.has(id), id));
    assert.ok([!!st.board, !!st.sim].filter(Boolean).length <= 1);
  }
});
ok("a broken spec is refused", () => {
  assert.ok(validateSim({ ...CACHE_SIM, paths: [{ ...CACHE_SIM.paths[0], hops: ["user", "nope"] }] }).length > 0);
  assert.ok(validateSim({ v: 2 }).length > 0);
});
console.log(`${n} checks passed`);
