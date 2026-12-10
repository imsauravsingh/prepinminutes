import { effects, transitions, type EffectName, type Phase, type TransitionName, type TransitionPreset } from "./presets";
import { DUR, type Dir } from "./tokens";

/**
 * PrepMotion engine: plain TypeScript on the Web Animations API. No React, no dependencies.
 *
 * Every call returns a handle with `finished` (true = ran to the end, false = cancelled)
 * and `cancel()`. Starting a new animation on an element that is still moving begins from
 * where it is right now, so rapid clicks never jump. Nothing is locked: the newest call wins.
 */

/** The minimum an element needs; real DOM elements satisfy it, and so do test fakes. */
export type Animatable = {
  animate(frames: Keyframe[], opts: KeyframeAnimationOptions): Animation;
};

export type Handle = {
  /** Resolves true when every animation ran to the end, false if any was cancelled. */
  finished: Promise<boolean>;
  cancel(): void;
  /** Jump to the end state. */
  finish(): void;
};

export type MotionPolicy = {
  /** "auto" follows the OS setting; "reduce" or "full" force it. */
  reduced: "auto" | "reduce" | "full";
  /** Multiplies every duration and delay. 0 makes everything instant. */
  speed: number;
};

const policy: MotionPolicy = { reduced: "auto", speed: 1 };

export function setMotionPolicy(next: Partial<MotionPolicy>) {
  Object.assign(policy, next);
}

export function getMotionPolicy(): Readonly<MotionPolicy> {
  return policy;
}

export function prefersReduced(): boolean {
  if (policy.reduced !== "auto") return policy.reduced === "reduce";
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/** Animations this engine started, per element, so they can be interrupted and cleaned up. */
const live = new WeakMap<object, Set<Animation>>();

const done: Handle = { finished: Promise.resolve(true), cancel() {}, finish() {} };

function track(el: object, a: Animation) {
  let set = live.get(el);
  if (!set) live.set(el, (set = new Set()));
  set.add(a);
  const drop = () => set!.delete(a);
  a.addEventListener?.("finish", drop);
  a.addEventListener?.("cancel", drop);
}

/** Still moving? (Cancel events fire asynchronously, so the set alone can be stale.) */
const moving = (a: Animation) => a.playState === undefined || (a.playState !== "idle" && a.playState !== "finished");

function hasMoving(el: object) {
  const set = live.get(el);
  if (!set) return false;
  for (const a of set) if (!moving(a)) set.delete(a);
  return set.size > 0;
}

/** Current values of the animated properties mid-animation, so the next animation starts there. */
function currentPose(el: Animatable, props: string[]): Keyframe | null {
  if (typeof getComputedStyle !== "function" || typeof Element === "undefined" || !(el instanceof Element)) return null;
  const cs = getComputedStyle(el) as unknown as Record<string, string>;
  const pose: Keyframe = {};
  for (const p of props) if (p !== "offset" && p !== "easing" && p !== "composite") pose[p] = cs[p];
  return pose;
}

/** Cancel everything PrepMotion is running on this element. */
export function stop(el: Animatable) {
  const set = live.get(el);
  if (!set) return;
  for (const a of [...set]) a.cancel();
  set.clear();
}

export type PlayOptions = {
  dir?: Dir;
  /** Extra delay added to the phase's own delay (ms). */
  delay?: number;
  /** Keep the end state after finishing (exits) or apply the start state during the delay (enters). */
  fill?: FillMode;
  /** Start from the element's current pose and cancel what it was doing. Default true. */
  interrupt?: boolean;
};

/** Play one phase (enter, exit or effect) on an element. */
export function play(el: Animatable | null | undefined, phase: Phase, opts: PlayOptions = {}): Handle {
  if (!el || typeof el.animate !== "function") return done;
  const dir = opts.dir ?? 1;
  const reduced = prefersReduced();
  if (reduced && phase.reduced === "none") return done;

  let frames = phase.frames(dir);
  let duration = phase.duration;
  let delay = (phase.delay ?? 0) + (opts.delay ?? 0);
  if (reduced) {
    // Keep only the opacity part, short. Movement, scale and rotation are dropped.
    const ops = frames.map((f) => ("opacity" in f ? { opacity: f.opacity } : {}));
    frames = ops.some((f) => "opacity" in f) ? ops : [{ opacity: 1 }, { opacity: 1 }];
    duration = Math.min(duration, DUR.reduced);
    delay = Math.min(delay, DUR.reduced / 2);
  }
  duration *= policy.speed;
  delay *= policy.speed;

  if (opts.interrupt !== false && hasMoving(el)) {
    // read the pose before cancelling, while the running animation still applies
    const pose = frames.length ? currentPose(el, Object.keys(frames[0])) : null;
    stop(el);
    if (pose) frames = [{ ...frames[0], ...pose }, ...frames.slice(1)];
  }

  if (duration <= 0) {
    // speed 0: jump straight to the end without an animation
    const a = el.animate([frames[frames.length - 1]], { duration: 0, fill: opts.fill ?? "none" });
    return {
      finished: a.finished.then(
        () => true,
        () => false,
      ),
      cancel: () => a.cancel(),
      finish: () => {},
    };
  }

  const a = el.animate(frames, { duration, delay, easing: phase.easing, fill: opts.fill ?? "both" });
  track(el, a);
  return {
    finished: a.finished.then(
      () => true,
      () => false,
    ),
    cancel: () => {
      a.cancel();
      live.get(el)?.delete(a);
    },
    finish: () => a.finish(),
  };
}

const resolve = (p: TransitionName | TransitionPreset): TransitionPreset => (typeof p === "string" ? transitions[p] : p);

export function enter(el: Animatable | null | undefined, preset: TransitionName | TransitionPreset, opts: PlayOptions = {}) {
  return play(el, resolve(preset).enter, { fill: "backwards", ...opts });
}

export function exit(el: Animatable | null | undefined, preset: TransitionName | TransitionPreset, opts: PlayOptions = {}) {
  return play(el, resolve(preset).exit, { fill: "forwards", ...opts });
}

export function effect(el: Animatable | null | undefined, name: EffectName | Phase, opts: PlayOptions = {}) {
  return play(el, typeof name === "string" ? effects[name] : name, { fill: "none", ...opts });
}

/** Replace content: the old element leaves, the new one arrives from the other side, overlapping. */
export function swap(
  oldEl: Animatable | null | undefined,
  newEl: Animatable | null | undefined,
  preset: TransitionName | TransitionPreset,
  dir: Dir = 1,
): Handle {
  return parallel([exit(oldEl, preset, { dir }), enter(newEl, preset, { dir })]);
}

/** Same phase on several elements, each starting `gap` ms after the previous one. */
export function stagger(
  els: Iterable<Animatable | null | undefined>,
  preset: TransitionName | TransitionPreset,
  gap = 40,
  opts: PlayOptions & { phase?: "enter" | "exit" } = {},
): Handle {
  const run = opts.phase === "exit" ? exit : enter;
  return parallel([...els].map((el, i) => run(el, preset, { ...opts, delay: (opts.delay ?? 0) + i * gap })));
}

/** Combine handles that run together. */
export function parallel(handles: Handle[]): Handle {
  return {
    finished: Promise.all(handles.map((h) => h.finished)).then((r) => r.every(Boolean)),
    cancel: () => handles.forEach((h) => h.cancel()),
    finish: () => handles.forEach((h) => h.finish()),
  };
}

/**
 * Run steps one after another. Each step starts when the previous one ends.
 * Cancelling stops the current step and skips the rest.
 */
export function sequence(steps: (() => Handle)[]): Handle {
  let current: Handle | null = null;
  let cancelled = false;
  const finished = (async () => {
    for (const step of steps) {
      if (cancelled) return false;
      current = step();
      if (!(await current.finished)) return false;
    }
    return !cancelled;
  })();
  return {
    finished,
    cancel: () => {
      cancelled = true;
      current?.cancel();
    },
    finish: () => current?.finish(),
  };
}

/** Animate an element's height from `from` to its natural height. Used by Swap and Collapse. */
export function morphHeight(el: (Animatable & { style?: CSSStyleDeclaration }) | null, from: number, to: number): Handle {
  if (!el || from === to || prefersReduced()) return done;
  return play(
    el,
    {
      frames: () => [{ height: `${from}px` }, { height: `${to}px` }],
      duration: DUR.height,
      easing: transitions.slideFade.enter.easing,
    },
    { fill: "none", interrupt: true },
  );
}

export const motion = { play, enter, exit, effect, swap, stagger, parallel, sequence, stop, morphHeight, setMotionPolicy };
