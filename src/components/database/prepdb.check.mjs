// node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/database/prepdb.check.mjs
import assert from "node:assert/strict";
import { buildScene } from "./scene.ts";
import { planMotion, rest } from "./plan.ts";
import { orderedPage } from "./orderedPage.ts";
import { cartLesson } from "./cartLesson.ts";

const at = (scene) => new Map([...scene.nodes.values()].map((n) => [n.id, rest(n)]));
const page = {
  table: "t",
  labelColumn: "name",
  sortColumn: "n",
  pageSize: 3,
  rows: [4, 9, 2, 9, 6, 1].map((value, i) => ({ id: i + 1, label: `row ${i}`, value })),
};
const sets = [cartLesson.scenarios[0].frames, ...[0, 3].map((offset) => orderedPage(page, false, offset).frames)];
const touch = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

for (const frames of sets)
  for (const stacked of [false, true]) {
    const scenes = frames.map((_, i) => buildScene(frames, i, stacked));
    for (const scene of scenes) {
      const items = [...scene.nodes.values()].filter((n) => ["row", "card", "cut"].includes(n.kind));
      for (const [i, a] of items.entries()) for (const b of items.slice(i + 1)) assert(!touch(a, b), `${a.id} overlaps ${b.id}`);
      for (const n of items) {
        const box = scene.nodes.get(n.zone === "app" ? "app" : `slab/${n.zone}`);
        assert(
          n.x >= box.x && n.x + n.w <= box.x + box.w && n.y >= box.y && n.y + n.h <= box.y + box.h,
          `${n.id} leaves its panel`,
        );
      }
    }
    for (let i = 1; i < scenes.length; i++) {
      for (const name of scenes[i].zones.keys())
        assert.deepEqual(scenes[i].zones.get(name), scenes[0].zones.get(name), "panels never resize");
      const plan = planMotion(at(scenes[i - 1]), scenes[i]);
      for (const t of plan.tweens) {
        const node = scenes[i].nodes.get(t.id);
        if (node) assert.deepEqual(t.to, rest(node), `${t.id} lands on its place`);
        else assert.equal(t.to.o, 0, `${t.id} leaves`);
      }
    }
  }

const cart = sets[0].map((_, i) => buildScene(sets[0], i, false));
const read = planMotion(at(cart[0]), cart[1]);
const row = read.tweens.find((t) => t.id === "result/11");
assert.equal(row.from.x, cart[1].nodes.get("source/11").x, "a result row leaves from its stored row");
assert(row.delay >= 620, "no row leaves before the request arrives");
const sorted = planMotion(at(buildScene(sets[1], 0, false)), buildScene(sets[1], 1, false));
assert(!sorted.tweens.some((t) => t.id.startsWith("source/")), "sorting never moves the stored table");
const refresh = planMotion(at(cart[3]), cart[4]);
const start = (id) => refresh.tweens.find((t) => t.id === id).delay;
assert(start("packet") < start("result/14") && start("result/14") < start("app/14"), "request, result, then app");
assert(!refresh.tweens.some((t) => t.id === "app/11"), "rows already on screen stay still");
// Two sessions: a commit flies onto a stored row that keeps its old value until the copy lands.
const tables = (stored, mine) => [
  { name: "T1", role: "session", columns: ["step", "v"], rows: mine },
  { name: "t", columns: ["id", "v"], rows: [{ id: "a", cells: [1, stored] }] },
];
const commit = [
  { label: "", sql: "", note: "", tables: tables(100, [{ id: "w", cells: ["write", 110] }]) },
  { label: "", sql: "", note: "", tables: tables(110, []), flights: [{ from: "T1/w", to: "t/a" }] },
];
const [held, landed] = commit.map((_, i) => buildScene(commit, i, false));
assert.deepEqual(landed.nodes.get("t/a").cells, [1, 100]);
assert.deepEqual(landed.nodes.get("flight/t/a").cells, [1, 110]);
const flight = planMotion(at(held), landed).tweens.find((t) => t.id === "flight/t/a");
assert.equal(flight.from.x, held.nodes.get("T1/w").x, "the copy leaves from the session even as that row clears");
assert.deepEqual(flight.to, rest(landed.nodes.get("t/a")));
console.log("prepdb ok");
