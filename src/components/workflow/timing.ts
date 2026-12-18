/** PrepWorkflow timing, measured from the reference behaviour. Simulation times are in seconds, interface times in ms. */
export const SIM = {
  /** One trip round the loop on day one: three equal steps. */
  pass: 2.25,
  /** Share of a step spent at its node before moving on. */
  rest: 0.56,
  pick: 0.7,
  toGate: 0.7,
  review: 1.1,
  ship: 0.5,
  save: 1.2,
  alert: 2.4,
  shift: 0.35,
  /** Shortest time a status line stays up. */
  say: 1.2,
} as const;

/** `pace` slows the simulation so each event can be followed and its status line read. */
export const UI = { level: 1000, step: 760, pace: 0.75 } as const;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const inOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
/** 0 before `from`, 1 after `from + length`, eased between. */
export const ramp = (t: number, from: number, length: number) => inOut(clamp((t - from) / length));
/** A jump over several levels passes through the ones between, a little faster each. */
export const cameraTime = (levels: number) => UI.level * Math.max(0.35, levels) ** 0.58;
