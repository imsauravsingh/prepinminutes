import { DIST, DUR, EASE, type Dir } from "./tokens";

/**
 * PrepMotion presets: animations described as data, never hardcoded in components.
 *
 * A phase is one animation (enter or exit). `frames(dir)` gets the direction
 * (+1 forward, −1 back) so one preset serves both Next and Back.
 * Only transform and opacity are animated, so the browser never re-lays out.
 */

export type Frames = Keyframe[];

export type Phase = {
  frames: (dir: Dir) => Frames;
  duration: number;
  easing: string;
  /** Delay before this phase starts, in ms. For enters in a swap this is the overlap. */
  delay?: number;
  /**
   * What reduced motion does with this phase:
   * "fade" (default) keeps a short opacity fade, "none" skips it entirely.
   */
  reduced?: "fade" | "none";
};

/** An enter/exit pair, used by Swap, Presence, Reveal. */
export type TransitionPreset = { enter: Phase; exit: Phase };

/** A one-off effect on an element that stays (shake, flash, pop). */
export type EffectPreset = Phase;

const x = (v: number | string) => `translateX(${typeof v === "number" ? `${v}px` : v})`;
const y = (v: number | string) => `translateY(${typeof v === "number" ? `${v}px` : v})`;
const neg = (v: string) => `-${v}`;
const signed = (v: string, s: number) => (s < 0 ? neg(v) : v);

const enter = (frames: Phase["frames"], duration: number = DUR.enter, delay = 0, easing: string = EASE.out): Phase => ({
  frames,
  duration,
  easing,
  delay,
});
const exit = (frames: Phase["frames"], duration: number = DUR.exit, easing: string = EASE.in): Phase => ({
  frames,
  duration,
  easing,
});

export const transitions = {
  /** Opacity only. */
  fade: {
    enter: enter(() => [{ opacity: 0 }, { opacity: 1 }], DUR.sm, 40),
    exit: exit(() => [{ opacity: 1 }, { opacity: 0 }], DUR.xs),
  },
  /** Step panels: old content leaves against the direction, new content arrives from ahead (measured 170 / 120+380). */
  slideFade: {
    enter: enter(
      (d) => [
        { opacity: 0, transform: x(DIST.panel * d) },
        { opacity: 1, transform: "none" },
      ],
      DUR.enter,
      120,
    ),
    exit: exit(
      (d) => [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: x(-DIST.panel * d) },
      ],
      DUR.exit,
    ),
  },
  /** Slide without fade, for content that is clipped by its container. */
  slide: {
    enter: enter((d) => [{ transform: x(`${100 * d}%`) }, { transform: "none" }], DUR.enter, 0, EASE.inOut),
    exit: exit((d) => [{ transform: "none" }, { transform: x(`${-100 * d}%`) }], DUR.enter, EASE.inOut),
  },
  /** Numbers / step counters: vertical odometer (measured 272 / 51+340). */
  rollY: {
    enter: enter(
      (d) => [
        { opacity: 0, transform: y(signed(DIST.roll, d)) },
        { opacity: 1, transform: "none" },
      ],
      DUR.roll,
      51,
    ),
    exit: exit(
      (d) => [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: y(signed(DIST.roll, -d)) },
      ],
      272,
    ),
  },
  /** Button labels: horizontal roll (measured 272 / 51+340, 55%). */
  rollX: {
    enter: enter(
      (d) => [
        { opacity: 0, transform: x(signed(DIST.label, d)) },
        { opacity: 1, transform: "none" },
      ],
      DUR.roll,
      51,
    ),
    exit: exit(
      (d) => [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: x(signed(DIST.label, -d)) },
      ],
      272,
    ),
  },
  /** Tags: cross-fade on the roll clock (measured 224 / 42+280). */
  tag: {
    enter: enter(() => [{ opacity: 0 }, { opacity: 1 }], 280, 42),
    exit: exit(() => [{ opacity: 1 }, { opacity: 0 }], 224),
  },
  /** Code blocks / dense text: quick fade (measured 110 / 200). */
  lines: {
    enter: enter(() => [{ opacity: 0 }, { opacity: 1 }], DUR.sm, 60),
    exit: exit(() => [{ opacity: 1 }, { opacity: 0 }], DUR.xs),
  },
  scale: {
    enter: enter(() => [{ transform: "scale(0.94)" }, { transform: "none" }], DUR.md),
    exit: exit(() => [{ transform: "none" }, { transform: "scale(0.94)" }]),
  },
  scaleFade: {
    enter: enter(
      () => [
        { opacity: 0, transform: "scale(0.96)" },
        { opacity: 1, transform: "none" },
      ],
      DUR.md,
    ),
    exit: exit(() => [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "scale(0.96)" },
    ]),
  },
  /** Card flip around Y; direction picks the way it turns. */
  flip: {
    enter: enter(
      (d) => [
        { opacity: 0, transform: `perspective(800px) rotateY(${-90 * d}deg)` },
        { opacity: 1, transform: "perspective(800px) rotateY(0deg)" },
      ],
      DUR.md,
      DUR.md / 2,
    ),
    exit: exit(
      (d) => [
        { opacity: 1, transform: "perspective(800px) rotateY(0deg)" },
        { opacity: 0, transform: `perspective(800px) rotateY(${90 * d}deg)` },
      ],
      DUR.md / 2,
    ),
  },
  /** Dropdowns and menus (measured 160 opacity / 280 transform, 6px). */
  dropdown: {
    enter: enter(
      () => [
        { opacity: 0, transform: y(-6) },
        { opacity: 1, transform: "none" },
      ],
      280,
    ),
    exit: exit(
      () => [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: y(-6) },
      ],
      160,
    ),
  },
  /** Command palette / dialog box (measured 180 opacity / 320 transform, 8px). */
  dialog: {
    enter: enter(
      () => [
        { opacity: 0, transform: y(-DIST.nudge) },
        { opacity: 1, transform: "none" },
      ],
      DUR.md,
    ),
    exit: exit(
      () => [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: y(-DIST.nudge) },
      ],
      180,
    ),
  },
  /** Backdrop behind a dialog. */
  scrim: {
    enter: enter(() => [{ opacity: 0 }, { opacity: 1 }], 180, 0, "ease-out"),
    exit: exit(() => [{ opacity: 1 }, { opacity: 0 }], 180, "ease-out"),
  },
  /** Side drawer from the left (measured 320, −100% −16px). */
  drawerLeft: {
    enter: enter(
      () => [
        { opacity: 0, transform: "translateX(calc(-100% - 16px))" },
        { opacity: 1, transform: "none" },
      ],
      DUR.md,
    ),
    exit: exit(
      () => [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateX(calc(-100% - 16px))" },
      ],
      DUR.md,
      EASE.out,
    ),
  },
  /** Toasts (measured: in from −8px at .98, out up 6px). */
  toast: {
    enter: enter(
      () => [
        { opacity: 0, transform: `${y(-DIST.nudge)} scale(0.98)` },
        { opacity: 1, transform: "none" },
      ],
      DUR.md,
    ),
    exit: exit(
      () => [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: y(-6) },
      ],
      DUR.sm,
    ),
  },
  /** List items in a staggered reveal. */
  rise: {
    enter: enter(
      () => [
        { opacity: 0, transform: y(10) },
        { opacity: 1, transform: "none" },
      ],
      DUR.enter,
    ),
    exit: exit(() => [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: y(10) },
    ]),
  },
} satisfies Record<string, TransitionPreset>;

export const effects = {
  /** Rejected input (measured: −7/6/−4/2px, 500ms). */
  shake: {
    frames: () => [
      { transform: "none" },
      { transform: x(-7), offset: 0.15 },
      { transform: x(6), offset: 0.35 },
      { transform: x(-4), offset: 0.55 },
      { transform: x(2), offset: 0.75 },
      { transform: "none" },
    ],
    duration: 500,
    easing: EASE.ease,
    reduced: "none",
  },
  /** Blocked action (measured: −14/3/−4px, 700ms after 150ms). */
  tug: {
    frames: () => [
      { transform: "none" },
      { transform: x(-14), offset: 0.3 },
      { transform: x(3), offset: 0.55 },
      { transform: x(-4), offset: 0.75 },
      { transform: "none" },
    ],
    duration: 700,
    delay: 150,
    easing: EASE.ease,
    reduced: "none",
  },
  /** Something appeared that matters (measured: scale .4 → 1, overshoot, 350ms). */
  pop: {
    frames: () => [
      { opacity: 0, transform: "scale(0.4)" },
      { opacity: 1, transform: "none" },
    ],
    duration: 350,
    easing: EASE.pop,
  },
  /** Draw attention to a changed item: a soft glow that fades. Colour comes from --pm-flash. */
  flash: {
    frames: () => [{ boxShadow: "0 0 0 3px var(--pm-flash, rgba(255,108,71,.45))" }, { boxShadow: "0 0 0 0 transparent" }],
    duration: 1200,
    easing: "ease-out",
    reduced: "none",
  },
  /** Bars growing from zero (measured: scaleX 0 → 1, 600ms). */
  grow: {
    frames: () => [{ transform: "scaleX(0)" }, { transform: "none" }],
    duration: DUR.move,
    easing: EASE.ease,
  },
} satisfies Record<string, EffectPreset>;

export type TransitionName = keyof typeof transitions;
export type EffectName = keyof typeof effects;
