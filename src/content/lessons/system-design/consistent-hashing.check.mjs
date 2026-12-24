// Checks for the Consistent Hashing lesson: the maths behind every number, ring layouts and PrepSim specs.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/consistent-hashing.check.mjs
import assert from "node:assert/strict";
import { consistentHashingLesson as L, MODN_SIM, POINTS_SIM } from "./consistent-hashing.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

/** Seeded generator (mulberry32), uniform in [0, 1). */
const rng = (a) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const NODES = ["A", "B", "C", "D"];
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

/* ---------- step 1: hash mod N ---------- */
const hashes = (() => {
  const r = rng(2024);
  return Array.from({ length: 10000 }, () => Math.floor(r() * 100000));
})();
ok("mod 4 → mod 5: a key stays only when both remainders match; exactly 4 in 20 hash values stay", () => {
  let stay = 0;
  for (let h = 0; h < 20; h++) if (h % 4 === h % 5) stay++;
  assert.equal(stay, 4);
  let moved = 0;
  for (let h = 0; h < 100000; h++) if (h % 4 !== h % 5) moved++;
  assert.equal(moved / 100000, 0.8);
});
const movedCount = hashes.filter((h) => h % 4 !== h % 5).length;
ok("seeded 10,000 keys: moved count matches the last frames and is about 80%", () => {
  assert.equal(movedCount, 8062);
  near(movedCount / 10000, 0.8, 0.02);
  assert.equal(MODN_SIM.frames.at(-2).vars.moved, "8,062 of 10,000");
});
ok("per-key frames show the real remainders and a correct running counter", () => {
  let moved = 0;
  for (let i = 0; i < 8; i++) {
    const h = hashes[i];
    if (h % 4 !== h % 5) moved++;
    const f = MODN_SIM.frames[i + 1];
    assert.equal(f.vars.h, String(h));
    assert.equal(f.vars.old, `server ${h % 4}`);
    assert.equal(f.vars.new, `server ${h % 5}`);
    assert.equal(f.vars.moved, `${moved} of ${i + 1}`);
    assert.equal(f.tone, h % 4 === h % 5 ? "good" : "bad");
    assert.ok(f.note.includes(`${h} mod 4 = ${h % 4}`) && f.note.includes(`${h % 5}`));
  }
  assert.equal(moved, 6);
});

/* ---------- ring helpers (positions are percent of the ring) ---------- */
const bounds = (arcs) => {
  let acc = 0;
  const total = arcs.reduce((p, a) => p + a.size, 0);
  assert.equal(total, 100);
  return arcs.map((a) => ({ label: a.label, t0: acc, t1: (acc += a.size) }));
};
/** The next server clockwise from `pos`: the arc that ends at or after it. */
const ownerOf = (arcs, pos) => bounds(arcs).find((b) => pos <= b.t1).label;
const posOf = (k) => Math.round((typeof k === "number" ? k : k.at) * 100);
const toneOf = (k) => (typeof k === "number" ? "default" : k.tone || "default");
const ringOf = (i) => L.steps[i].rings.ring;
const shareOf = (arcs) => {
  const s = {};
  for (const b of bounds(arcs)) s[b.label] = (s[b.label] || 0) + (b.t1 - b.t0);
  return s;
};
const KEYS = ringOf(2).keys;

ok("every ring step: arcs add to 100, keys inside the ring, focus points at a focus key", () => {
  for (let i = 1; i <= 6; i++) {
    const r = ringOf(i);
    bounds(r.arcs);
    for (const k of r.keys) assert.ok(posOf(k) >= 0 && posOf(k) < 100);
    if (r.focus !== undefined) assert.equal(toneOf(r.keys[r.focus]), "focus");
  }
});

/* ---------- steps 2-3: the rule and the wrap-around ---------- */
ok("step 2: k1 at 24 is owned by B; equal arcs of 25% with A wrapping round", () => {
  const r = ringOf(1);
  assert.equal(posOf(r.keys[r.focus]), 24);
  assert.equal(ownerOf(r.arcs, 24), "B");
  assert.deepEqual(shareOf(r.arcs), { A: 25, B: 25, C: 25, D: 25 });
  assert.equal(r.arcs[0].label, r.arcs.at(-1).label);
});
ok("step 3: k2 at 94 has no server before the end, so it wraps to A", () => {
  const r = ringOf(2);
  assert.equal(posOf(r.keys[r.focus]), 94);
  const arcs = r.arcs;
  const last = bounds(arcs).at(-1);
  assert.equal(last.label, "A");
  assert.ok(94 > bounds(arcs).at(-2).t1); // beyond the last other server
  assert.equal(ownerOf(arcs, 94), "A");
});

/* ---------- step 4: add a node ---------- */
const before = ringOf(2).arcs;
const added = ringOf(3);
const sameKeys = (a, b) => assert.deepEqual(a.keys.map(posOf), b.keys.map(posOf));
ok("step 4: same key dots; moved keys are exactly the ones whose owner changed, all to the new node", () => {
  sameKeys(added, { keys: KEYS });
  const moved = KEYS.map(posOf).filter((p) => ownerOf(before, p) !== ownerOf(added.arcs, p));
  assert.deepEqual(moved, [41, 46, 50, 54]);
  for (const p of moved) {
    assert.equal(ownerOf(added.arcs, p), "E");
    assert.equal(ownerOf(before, p), "C"); // one neighbour only
  }
  const toned = added.keys.filter((k) => toneOf(k) === "moved").map(posOf);
  assert.deepEqual(toned, moved);
  assert.equal(moved.length / KEYS.length, 0.2);
});
ok("step 4: the new node owns about 1/5 of the ring and no old pair of servers swaps keys", () => {
  const s = shareOf(added.arcs);
  assert.equal(s.E, 19);
  near(s.E / 100, 1 / 5, 0.02);
  for (const p of KEYS.map(posOf)) {
    const o = ownerOf(before, p);
    const nw = ownerOf(added.arcs, p);
    assert.ok(o === nw || nw === "E");
  }
});
ok("step 4: ring moves about 1/N, hash mod N about N/(N+1), and the lesson text says 20% vs 80%", () => {
  assert.ok(
    movedCount / 10000 >
      3.5 * (KEYS.map(posOf).filter((p) => ownerOf(before, p) !== ownerOf(added.arcs, p)).length / KEYS.length),
  );
  assert.ok(L.steps[3].text.join(" ").includes("20%") && L.steps[3].text.join(" ").includes("80%"));
});

/* ---------- step 5: remove a node ---------- */
ok("step 5: C's keys all land on D, the next server clockwise, and nothing else changes", () => {
  const dead = ringOf(4);
  const moved = KEYS.map(posOf).filter((p) => ownerOf(before, p) !== ownerOf(dead.arcs, p));
  assert.deepEqual(moved, [41, 46, 50, 54, 58, 60]);
  for (const p of moved) {
    assert.equal(ownerOf(before, p), "C");
    assert.equal(ownerOf(dead.arcs, p), "D");
  }
  assert.deepEqual(dead.keys.filter((k) => toneOf(k) === "moved").map(posOf), moved);
  const s = shareOf(dead.arcs);
  assert.equal(s.D, 2 * shareOf(before).D);
  assert.equal(s.C, undefined);
});

/* ---------- step 6: one point per server, seeded ---------- */
ok("step 6: seed 8 gives points 16/30/63/70; shares 46/14/33/7; busiest ÷ quietest ≈ 6.6×", () => {
  const r = rng(8);
  const pts = Array.from({ length: 4 }, () => Math.round(r() * 100)).sort((a, b) => a - b);
  assert.deepEqual(pts, [16, 30, 63, 70]);
  const share = { A: pts[0] + 100 - pts[3], B: pts[1] - pts[0], C: pts[2] - pts[1], D: pts[3] - pts[2] };
  assert.deepEqual(shareOf(ringOf(5).arcs), share);
  assert.deepEqual(share, { A: 46, B: 14, C: 33, D: 7 });
  near(46 / 7, 6.6, 0.05);
  const hot = ringOf(5)
    .keys.filter((k) => toneOf(k) === "hot")
    .map(posOf);
  assert.ok(hot.length > 0);
  for (const p of hot) assert.equal(ownerOf(ringOf(5).arcs, p), "A");
  assert.equal(
    ringOf(5)
      .keys.map(posOf)
      .filter((p) => ownerOf(ringOf(5).arcs, p) === "A").length,
    hot.length,
  );
});

/* ---------- step 7: virtual nodes (laid out with jitter, seed 17) ---------- */
const vring = (seed) => {
  const q = rng(seed);
  let own = [];
  for (let tries = 0; tries < 1000; tries++) {
    own = [];
    for (let k = 0; k < 3; k++) {
      const a = [...NODES];
      for (let i = 3; i > 0; i--) {
        const j = Math.floor(q() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      own.push(...a);
    }
    if (own.every((x, i) => i === 0 || x !== own[i - 1])) break;
  }
  const pos = own.map((_, i) => (i === 11 ? 100 : Math.round(((i + 1) * 100) / 12 + (Math.floor(q() * 3) - 1))));
  return own.map((nm, i) => ({ label: nm, size: pos[i] - (i ? pos[i - 1] : 0) }));
};
ok("step 7: 12 interleaved arcs, 3 per server, seeded layout; spread ≈ 1.5×", () => {
  const arcs = ringOf(6).arcs.map(({ label, size }) => ({ label, size }));
  assert.deepEqual(arcs, vring(17));
  assert.equal(arcs.length, 12);
  for (const nm of NODES) assert.equal(arcs.filter((a) => a.label === nm).length, 3);
  arcs.forEach((a, i) => i && assert.notEqual(a.label, arcs[i - 1].label));
  assert.ok(Math.min(...arcs.map((a) => a.size)) >= 6); // labels stay readable
  const s = shareOf(arcs);
  assert.deepEqual(s, { A: 24, B: 20, C: 29, D: 27 });
  near(29 / 20, 1.5, 0.06);
});

/* ---------- step 8: points per server ---------- */
const loads = (pts, dead) => {
  const s = (dead ? pts.filter((x) => x.n !== dead) : pts).slice().sort((a, b) => a.p - b.p);
  const out = { A: 0, B: 0, C: 0, D: 0 };
  s.forEach((x, i) => (out[x.n] += x.p - (i ? s[i - 1].p : s.at(-1).p - 1)));
  return out;
};
const gen = (seed, counts) => {
  const q = rng(seed);
  const pts = [];
  for (const nm of NODES) for (let i = 0; i < counts[nm]; i++) pts.push({ n: nm, p: q() });
  return pts;
};
const pct = (L2, nm) => `${Math.round(L2[nm] * 100)}%`;
const ratio = (L2, names = NODES) => {
  const v = names.map((x) => L2[x]);
  return Math.max(...v) / Math.min(...v);
};
ok("step 8: every frame of the points sim matches the seeded calculation", () => {
  const one = [
    { n: "A", p: 0.16 },
    { n: "B", p: 0.3 },
    { n: "C", p: 0.63 },
    { n: "D", p: 0.7 },
  ];
  const ten = gen(12, { A: 10, B: 10, C: 10, D: 10 });
  const hundred = gen(11, { A: 100, B: 100, C: 100, D: 100 });
  const weighted = gen(11, { A: 100, B: 100, C: 100, D: 200 });
  const rows = [one, ten, hundred];
  rows.forEach((pts, i) => {
    const l = loads(pts);
    const v = POINTS_SIM.frames[i].vars;
    assert.deepEqual(
      [v.a, v.b, v.c, v.d],
      NODES.map((x) => pct(l, x)),
    );
    assert.equal(v.spread, `${ratio(l).toFixed(1)}×`);
  });
  assert.ok(ratio(loads(one)) > 6 && ratio(loads(hundred)) < 1.2 && ratio(loads(ten)) < ratio(loads(one)));
  // C dies
  const d1 = loads(one, "C");
  const v3 = POINTS_SIM.frames[3].vars;
  assert.deepEqual(
    [v3.a, v3.b, v3.d],
    ["A", "B", "D"].map((x) => pct(d1, x)),
  );
  assert.equal(v3.c, "dead");
  assert.equal(Math.round((d1.D - loads(one).D) * 100), Math.round(loads(one).C * 100)); // D takes all of C
  const d100 = loads(hundred, "C");
  const v4 = POINTS_SIM.frames[4].vars;
  assert.deepEqual(
    [v4.a, v4.b, v4.d],
    ["A", "B", "D"].map((x) => pct(d100, x)),
  );
  assert.equal(v4.spread, `${ratio(d100, ["A", "B", "D"]).toFixed(1)}×`);
  for (const x of ["A", "B", "D"]) {
    const g = (d100[x] - loads(hundred)[x]) * 100;
    assert.ok(g > 7 && g < 10, `survivor ${x} gains ${g}`);
  }
  // weight = number of points
  const w = loads(weighted);
  const v5 = POINTS_SIM.frames[5].vars;
  assert.deepEqual(
    [v5.a, v5.b, v5.c, v5.d],
    NODES.map((x) => pct(w, x)),
  );
  near(w.D / ((w.A + w.B + w.C) / 3), 2, 0.3);
});

/* ---------- structure ---------- */
ok("PrepSim specs are valid", () => {
  for (const s of [MODN_SIM, POINTS_SIM]) assert.deepEqual(validateSim(s), [], s.title);
  for (const st of L.steps) if (st.sim) assert.deepEqual(validateSim(st.sim), []);
});
ok("learned never decreases and stays within the learn list", () => {
  let prev = 0;
  for (const st of L.steps) {
    assert.ok(st.learned >= prev && st.learned <= L.learn.length);
    prev = st.learned;
  }
  assert.equal(prev, L.learn.length);
});
ok("every shown node exists, metrics use declared ids, one engine per step", () => {
  const ids = new Set(L.nodes.map((x) => x.id));
  const mids = new Set(L.metricsSpec.map((m) => m.id));
  for (const st of L.steps) {
    st.show.forEach((id) => assert.ok(ids.has(id), id));
    Object.keys(st.metrics).forEach((k) => assert.ok(mids.has(k), k));
    Object.keys(st.rings || {}).forEach((id) => assert.ok(ids.has(id)));
    assert.ok([st.board, st.sim, st.scene, st.show.length ? 1 : 0].filter(Boolean).length === 1, st.title);
    assert.ok(st.text.length >= 1 && st.text.length <= 4);
  }
  assert.equal(L.steps.length, 10);
});
ok("O5 board: three systems with equal rows; no unverified claims (no Karger bound, no pre-4.0 token default)", () => {
  const b = L.steps[8].board;
  const per = ["d", "m", "e"].map((c) => b.cards.filter((x) => x.col === c).length);
  assert.deepEqual(per, [3, 3, 3]);
  assert.equal(b.compare.rows.length, 3);
  const all = JSON.stringify(L);
  assert.ok(!/256|Karger|log N/i.test(all));
  assert.ok(/Cassandra 4\.0/.test(all) && /16/.test(all));
});

console.log(`\n${n} checks passed`);
