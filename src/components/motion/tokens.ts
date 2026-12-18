/**
 * PrepMotion design tokens: the one place timing, easing and distance live.
 * Values come from measuring the reference behaviour (see docs/01-reference-analysis.md).
 * Leaving is always faster than arriving; entering starts slightly before leaving ends.
 */

export const EASE = {
  /** Things arriving or settling into place. */
  out: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  /** Things leaving. */
  in: "cubic-bezier(0.4, 0, 1, 1)",
  /** Something that stays on screen and moves (list reorder, progress). */
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  /** Small overshoot for badges and pops. */
  pop: "cubic-bezier(0.2, 0.8, 0.2, 1.4)",
  linear: "linear",
  /** Plain ease for colour/flash style effects. */
  ease: "ease",
} as const;

/** Durations in ms. */
export const DUR = {
  /** Fast exits of small content (code lines). */
  xs: 110,
  /** Panel exit. */
  exit: 170,
  /** Small parts: chips, arrows, menus' opacity. */
  sm: 200,
  /** Roll in/out of a single value. */
  roll: 340,
  /** Overlays, drawers, accordions. */
  md: 320,
  /** Container height changes. */
  height: 350,
  /** Panel enter. */
  enter: 380,
  /** Things that move but stay (reorder, progress). */
  move: 600,
  /** Maximum duration used when the user prefers reduced motion. */
  reduced: 120,
} as const;

/** Travel distances. */
export const DIST = {
  /** Content panels slide this far. */
  panel: 48,
  /** Menus and toasts nudge this far. */
  nudge: 8,
  /** Odometer roll of a value, as a % of its own size. */
  roll: "100%",
  /** Horizontal roll of a label, as a % of its own width. */
  label: "55%",
} as const;

/** How a swap overlaps: the enter starts after this fraction of the enter duration. */
export const SWAP_ENTER_DELAY = 0.15;

/** Exit length relative to the enter of the same preset (0.45–0.8 measured). */
export const EXIT_RATIO = 0.8;

export type Dir = 1 | -1;
