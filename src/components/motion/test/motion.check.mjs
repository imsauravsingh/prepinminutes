// Unit checks for PrepMotion (no browser needed).
// Run: npm run check:motion
import assert from "node:assert/strict";
import { DUR, EASE } from "../tokens.ts";
import { effects, transitions } from "../presets.ts";
import { effect, enter, exit, play, sequence, setMotionPolicy, stagger, stop, swap } from "../engine.ts";

let n = 0;
const ok = async (name, fn) => {
  await fn();
  n++;
  console.log("ok -", name);
};

/** A stand-in element that records animate() calls and lets the test finish or cancel them. */
function fakeEl() {
  const calls = [];
  return {
    calls,
    animate(frames, opts) {
      let res, rej;
      const listeners = {};
      const a = {
        frames,
        opts,
        state: "running",
        finished: new Promise((r, j) => ((res = r), (rej = j))),
        addEventListener: (t, f) => (listeners[t] ??= []).push(f),
        finish() {
          if (a.state !== "running") return;
          a.state = "finished";
          res(a);
          listeners.finish?.forEach((f) => f());
        },
        cancel() {
          if (a.state !== "running") return;
          a.state = "cancelled";
          rej(new Error("AbortError"));
          listeners.cancel?.forEach((f) => f());
        },
      };
      a.finished.catch(() => {});
      calls.push(a);
      return a;
    },
  };
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const reset = () => setMotionPolicy({ reduced: "full", speed: 1 });
reset();

const ALLOWED = new Set(["opacity", "transform", "offset", "easing", "boxShadow", "height"]);

await ok("every preset only animates compositor-friendly properties", () => {
  for (const [name, p] of Object.entries(transitions))
    for (const phase of [p.enter, p.exit])
      for (const d of [1, -1])
        for (const f of phase.frames(d))
          for (const k of Object.keys(f)) assert.ok(k === "opacity" || k === "transform" || k === "offset", `${name}: ${k}`);
  for (const [name, e] of Object.entries(effects))
    for (const f of e.frames(1)) for (const k of Object.keys(f)) assert.ok(ALLOWED.has(k), `${name}: ${k}`);
});

await ok("leaving is never slower than arriving", () => {
  for (const [name, p] of Object.entries(transitions)) assert.ok(p.exit.duration <= p.enter.duration, name);
});

await ok("timings match the measured reference", () => {
  const t = transitions;
  assert.deepEqual([t.slideFade.exit.duration, t.slideFade.exit.easing], [170, EASE.in]);
  assert.deepEqual([t.slideFade.enter.duration, t.slideFade.enter.delay, t.slideFade.enter.easing], [380, 120, EASE.out]);
  assert.deepEqual([t.rollY.exit.duration, t.rollY.enter.duration, t.rollY.enter.delay], [272, 340, 51]);
  assert.deepEqual([t.rollX.exit.duration, t.rollX.enter.duration, t.rollX.enter.delay], [272, 340, 51]);
  assert.deepEqual([t.tag.exit.duration, t.tag.enter.duration, t.tag.enter.delay], [224, 280, 42]);
  assert.deepEqual([t.lines.exit.duration, t.lines.enter.duration], [110, 200]);
  assert.deepEqual([t.dropdown.exit.duration, t.dropdown.enter.duration], [160, 280]);
  assert.equal(t.dialog.enter.duration, 320);
  assert.equal(t.drawerLeft.enter.duration, 320);
  assert.deepEqual([effects.shake.duration, effects.tug.duration, effects.tug.delay, effects.pop.duration], [500, 700, 150, 350]);
});

await ok("direction mirrors: Next and Back move opposite ways", () => {
  const s = transitions.slideFade;
  assert.equal(s.enter.frames(1)[0].transform, "translateX(48px)");
  assert.equal(s.enter.frames(-1)[0].transform, "translateX(-48px)");
  assert.equal(s.exit.frames(1)[1].transform, "translateX(-48px)");
  assert.equal(s.exit.frames(-1)[1].transform, "translateX(48px)");
  assert.equal(transitions.rollY.exit.frames(1)[1].transform, "translateY(-100%)");
  assert.equal(transitions.rollY.exit.frames(-1)[1].transform, "translateY(100%)");
  assert.equal(transitions.rollY.enter.frames(-1)[0].transform, "translateY(-100%)");
});

await ok("enter holds its start pose during the delay, exit keeps its end pose", () => {
  const el = fakeEl();
  enter(el, "slideFade");
  exit(el, "slideFade", { interrupt: false });
  assert.equal(el.calls[0].opts.fill, "backwards");
  assert.equal(el.calls[0].opts.delay, 120);
  assert.equal(el.calls[1].opts.fill, "forwards");
});

await ok("swap plays exit on the old element and enter on the new one, same direction", async () => {
  const a = fakeEl(),
    b = fakeEl();
  const h = swap(a, b, "slideFade", -1);
  assert.equal(a.calls[0].frames[1].transform, "translateX(48px)");
  assert.equal(b.calls[0].frames[0].transform, "translateX(-48px)");
  a.calls[0].finish();
  b.calls[0].finish();
  assert.equal(await h.finished, true);
});

await ok("a new animation on a moving element cancels the old one (no stacking on one element)", async () => {
  const el = fakeEl();
  enter(el, "slideFade");
  enter(el, "slideFade", { dir: -1 });
  assert.equal(el.calls[0].state, "cancelled");
  assert.equal(el.calls[1].state, "running");
  stop(el);
  assert.equal(el.calls[1].state, "cancelled");
});

await ok("cancel resolves finished as false; completion resolves true", async () => {
  const el = fakeEl();
  const h1 = enter(el, "fade");
  h1.cancel();
  assert.equal(await h1.finished, false);
  const h2 = enter(el, "fade");
  el.calls[1].finish();
  assert.equal(await h2.finished, true);
});

await ok("sequence runs steps in order and cancel skips the rest", async () => {
  const el = fakeEl();
  const seq = sequence([() => effect(el, "pop", { interrupt: false }), () => effect(el, "pop", { interrupt: false })]);
  await tick();
  assert.equal(el.calls.length, 1);
  el.calls[0].finish();
  await tick();
  assert.equal(el.calls.length, 2);
  seq.cancel();
  assert.equal(await seq.finished, false);
});

await ok("stagger offsets each element by the gap", () => {
  const els = [fakeEl(), fakeEl(), fakeEl()];
  stagger(els, "rise", 50);
  assert.deepEqual(
    els.map((e) => e.calls[0].opts.delay),
    [0, 50, 100],
  );
});

await ok("reduced motion: movement dropped, short fade kept, shakes skipped", () => {
  setMotionPolicy({ reduced: "reduce" });
  const el = fakeEl();
  enter(el, "slideFade");
  const a = el.calls[0];
  assert.ok(a.opts.duration <= DUR.reduced);
  assert.ok(a.frames.every((f) => !("transform" in f)));
  assert.deepEqual(
    a.frames.map((f) => f.opacity),
    [0, 1],
  );
  const s = fakeEl();
  effect(s, "shake");
  assert.equal(s.calls.length, 0);
  reset();
});

await ok("speed multiplies durations; speed 0 jumps to the end", () => {
  setMotionPolicy({ speed: 2 });
  const el = fakeEl();
  enter(el, "slideFade");
  assert.deepEqual([el.calls[0].opts.duration, el.calls[0].opts.delay], [760, 240]);
  setMotionPolicy({ speed: 0 });
  const z = fakeEl();
  enter(z, "slideFade");
  assert.equal(z.calls[0].opts.duration, 0);
  reset();
});

await ok("missing or non-animatable elements are ignored safely", async () => {
  assert.equal(await play(null, transitions.fade.enter).finished, true);
  assert.equal(await enter({}, "fade").finished, true);
});

console.log(`\n${n} checks passed`);
