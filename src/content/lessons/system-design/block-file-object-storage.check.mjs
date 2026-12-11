// Checks for the storage lesson. Run:
// node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/block-file-object-storage.check.mjs
import assert from "node:assert/strict";
import { blockFileObjectLesson as L, MPU_SIM as MPU, DURABILITY_SIM as DUR, SCHEMES } from "./block-file-object-storage.ts";
import { validateSim } from "../../../components/sim/validate.ts";

const ok = (name, fn) => {
  fn();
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

ok("8 steps in the owner's engine pattern, object and upload diagrams kept, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "exchanges+board:columns",
    "diagram",
    "prepsim:trace",
    "diagram",
    "prepsim:live",
    "compare",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
});
ok("text length, no AI content", () => {
  for (const s of L.steps) {
    assert.ok(s.text.join("").length <= 900, `${s.short} ${s.text.join("").length}`);
    assert.ok(!/\b(AI|LLM)\b/.test(JSON.stringify(s)));
  }
});
ok("diagram steps: nodes exist, <=5 nodes, <=3 labels per view, links exist", () => {
  for (const i of [2, 4]) {
    const s = L.steps[i];
    assert.ok(s.show.length <= 5);
    for (const id of s.show) assert.ok(nodes.has(id));
    assert.ok(s.focus.length >= 4);
    for (const f of s.focus) {
      assert.ok(labels(f.view) <= 3, f.id);
      for (const fl of f.view.flows ?? []) {
        assert.ok(s.show.includes(fl.from) && s.show.includes(fl.to));
        assert.ok(
          L.links.some((l) => (l.a === fl.from && l.b === fl.to) || (l.a === fl.to && l.b === fl.from)),
          `${fl.from}-${fl.to}`,
        );
      }
    }
  }
});
ok("columns board: 3 cols, 6 rows, cells <=8 words", () => {
  const b = L.steps[1].board;
  assert.equal(b.columns.length, 3);
  assert.equal(b.compare.rows.length, 6);
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 6);
  for (const c of b.cards) assert.ok(words(c.text) <= 8, c.text);
});
ok("choose: block, file, object, object lock; recap covers presign, multipart, CDN, erasure coding, tiers", () => {
  assert.deepEqual(
    L.steps[6].compare.cases.map((c) => c.bestFit),
    ["Block", "File", "Object + CDN", "Object + object lock"],
  );
  for (const c of L.steps[6].compare.cases) assert.ok(c.exchange && c.reconsider);
  const e = L.steps[7].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  const all = JSON.stringify(e);
  for (const k of ["presigned", "Multipart", "CDN", "Erasure coding", "archive tiers", "bearer token"])
    assert.ok(all.includes(k), k);
});
ok("multipart: 4 parts of 100 MB, retry only part 3", () => {
  validateSim(MPU);
  assert.ok(MPU.frames.length >= 6);
  const f = MPU.frames;
  const total = 4 * 100;
  assert.equal(f[2].vars.sent, String(total - 100));
  assert.equal(f[3].vars.resent, "100");
  assert.equal(f[4].vars.sent, String(total));
  assert.ok(Number(f[4].vars.resent) < Number(f[4].vars.single));
  assert.equal(f[6].vars.billed, "200");
  assert.equal(f[7].vars.billed, "0");
  // S3 limits: 10,000 parts x 5 GiB = 48.8 TiB (rounded)
  assert.equal(Math.round(((10000 * 5) / 1024) * 10) / 10, 48.8);
});
ok("durability maths: overhead (k+m)/k and tolerance m", () => {
  const o = Object.fromEntries(SCHEMES.map((s) => [s.id, [(s.k + s.m) / s.k, s.m]]));
  assert.deepEqual(o.rep, [3, 2]);
  assert.deepEqual(o.ec63, [1.5, 3]);
  assert.equal(o.ec104[0].toFixed(1), "1.4");
  assert.equal(o.ec104[1], 4);
});
ok("durability sim: switches readable iff failures <= m; rebuild ms = 10 per piece", () => {
  validateSim(DUR);
  const cases = {
    rep2: ["rep", 2],
    rep3: ["rep", 3],
    ec63a: ["ec63", 3],
    ec63b: ["ec63", 4],
    ec104a: ["ec104", 4],
    ec104b: ["ec104", 5],
  };
  for (const sw of DUR.switches) {
    const [id, failed] = cases[sw.id];
    const s = SCHEMES.find((x) => x.id === id);
    const lost = sw.weights.lost === 100;
    assert.equal(lost, failed > s.m, sw.id);
    assert.ok(sw.label.includes(`${failed} drives fail`));
    if (!lost && s.k > 1) assert.equal(sw.ms.deg, 10 * s.k);
  }
});
