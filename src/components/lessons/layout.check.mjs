// Checks for the layout rules the scene and the layout lint share.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/lessons/layout.check.mjs
import assert from "node:assert/strict";
import { linkGrid, linkLength, visibleNodes } from "./layout.ts";

const show = ["a", "b", "c", "d"];
const state = { b: "ghost", c: "ghost", d: "ghost", a: "down" };
// a ghost needs traffic or a badge; every other state stays on screen
assert.deepEqual(
  visibleNodes({ show, state, flows: [{ from: "a", to: "b", kind: "request" }], badges: { c: { text: "starting" } } }),
  ["a", "b", "c"],
);
assert.deepEqual(visibleNodes({ show: ["a", "b"] }), ["a", "b"]);

const nodes = [
  { id: "hub", u: 0, v: 4 },
  { id: "up", u: 14, v: -2 },
  { id: "mid", u: 14, v: 4 },
  { id: "down", u: 14, v: 10 },
];
const up = { a: "hub", b: "up", branch: true };
const mid = { a: "hub", b: "mid", branch: true };
const down = { a: "hub", b: "down", branch: true };
const links = [up, mid, down];
const grid = (l, all = links) => linkGrid(l, nodes, all);
// branches turn at one point and mirror each other; the one on the same row goes straight
assert.deepEqual(grid(up), [[0, 4], [3.5, 4], [3.5, -2], [14, -2]]); // prettier-ignore
assert.deepEqual(grid(down), [[0, 4], [3.5, 4], [3.5, 10], [14, 10]]); // prettier-ignore
assert.deepEqual(grid(mid), [[0, 4], [14, 4]]); // prettier-ignore
// without `branch` the route is the old one, and `via` always wins
assert.deepEqual(grid({ a: "hub", b: "up" }), [[0, 4], [14, 4], [14, -2]]); // prettier-ignore
assert.deepEqual(grid({ ...up, via: [[0, -2]] }), [[0, 4], [0, -2], [14, -2]]); // prettier-ignore
assert.equal(linkLength(mid, nodes, links), 14);
console.log("lesson layout ok");
