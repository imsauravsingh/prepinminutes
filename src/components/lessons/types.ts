/**
 * Blocks: box, hex, cyl, crowd, laptop, phone.
 * Flat scene pieces: zone (dashed floor region), panel (card with rows), queue (row of waiting
 * messages) and ring (consistent-hashing ring).
 */
export type LessonShape = "box" | "hex" | "cyl" | "crowd" | "laptop" | "phone" | "zone" | "panel" | "queue" | "ring";
/** request/response/lookup/slow are round dots; heavy = square; health = hollow ring; fail = red dot with ✕. */
export type FlowKind = "request" | "response" | "lookup" | "slow" | "heavy" | "health" | "fail";
/** busy = red and shaking; down = grey with ✕; ok = green glow underneath (healthy); ghost = faded "before" copy. */
export type NodeState = "busy" | "down" | "ok" | "ghost";

export interface PanelContent {
  rows: string[];
  /** Index of the row to mark as wrong (red). */
  hot?: number;
  /** Index of the row to mark as right (green). */
  good?: number;
}
export type Tone = "good" | "bad" | "warn";

export interface LessonNode {
  id: string;
  /** Name printed on top of the block; use "\n" for two lines. */
  label?: string;
  sub?: string;
  caption?: string;
  /** Icon for the caption pill (see ICONS in scene.ts). */
  captionIcon?: string;
  shape?: LessonShape;
  color?: string;
  icon?: string;
  size?: number;
  /** zone: size in grid units along u and v; the zone starts at (u, v). */
  w?: number;
  h?: number;
  /** zone: floor colour. */
  tone?: "green" | "neutral" | "red";
  /** panel: rows shown until a step overrides them with `panels`. */
  panel?: PanelContent;
  /** queue: messages waiting until a step overrides it with `queues`. */
  count?: number;
  /** ring: arcs owned by each node, in order around the ring, plus key dots (0–1 around the ring). */
  arcs?: { label: string; color?: string }[];
  keys?: number[];
  /** Grid position: u runs down-right, v runs down-left on screen. For a panel it's the card centre. */
  u: number;
  v: number;
}

export interface LessonLink {
  a: string;
  b: string;
  /** Grid waypoints; each one shares u or v with the previous point. */
  via?: [number, number][];
  dash?: boolean;
  /** Last step index (0-based) where this link is still drawn. */
  until?: number;
}

export interface LessonFlow {
  from: string;
  to: string;
  kind: FlowKind;
  count?: number;
  speed?: number;
  label?: string;
  /** Icon for the label pill (see ICONS in scene.ts). */
  labelIcon?: string;
  labelAt?: number;
}

export interface LessonBadge {
  text: string;
  tone?: Tone;
  icon?: string;
}

/* ---------- PrepFlow with Configuration ---------- */

export type ConfigValue = number | boolean | string;
export type ConfigValues = Record<string, ConfigValue>;

/** A control shown in the step panel's "Try it" card. */
export type ConfigControl =
  | { id: string; kind: "slider"; label: string; help?: string; values: number[]; unit?: string }
  | { id: string; kind: "stepper"; label: string; help?: string; min: number; max: number }
  | { id: string; kind: "choice"; label: string; help?: string; options: { value: string; label: string }[] }
  | { id: string; kind: "toggle"; label: string; help?: string }
  | { id: string; kind: "event"; label: string; help?: string; icon?: string };

export interface LessonConfig {
  /** Id of the rules module that turns (step, values, runtime) into what the diagram shows. */
  rules: string;
  controls: ConfigControl[];
}

/** Per-step configuration. Steps without it show no "Try it" card. */
export interface StepConfig {
  /** Values the step starts from (may include hidden values the rules use). */
  set: ConfigValues;
  /** Controls that can't be changed on this step. */
  lock?: string[];
  /** Controls not shown on this step. */
  hide?: string[];
  /** The one control to try, with a hint line. */
  try?: { control: string; text: string };
}

export interface LessonStep {
  short: string;
  tag: "PROBLEM" | "TECHNIQUE" | "SOLUTION" | "RECAP";
  title: string;
  show: string[];
  state?: Record<string, NodeState>;
  flows?: LessonFlow[];
  badges?: Record<string, LessonBadge>;
  /** Caption text under a block for this step (replaces the node's own caption). */
  captions?: Record<string, string>;
  /** Panel rows for this step. */
  panels?: Record<string, PanelContent>;
  /** Messages waiting in a queue for this step. */
  queues?: Record<string, number>;
  /** CPU meter chips above blocks: 0–100. */
  meters?: Record<string, number>;
  metrics: Record<string, [string, Tone?]>;
  text: string[];
  note?: { type: "tip" | "insight" | "warn" | "next"; title: string; text: string };
  /** Prefix each row with "+ " (added), "~ " (changed) or "− " (removed); no prefix means added. */
  callout?: { pos?: "bl" | "br" | "tl" | "tr"; title: string; items: string[]; hot?: number };
  changed?: string[];
  learned: number;
  config?: StepConfig;
}

export interface Lesson {
  slug: string;
  title: string;
  subtitle: string;
  level: string;
  minutes: number;
  nodes: LessonNode[];
  links: LessonLink[];
  /** icon: users | activity | timer | alert | heart | server | gauge */
  metricsSpec: { id: string; label: string; icon?: string }[];
  learn: string[];
  steps: LessonStep[];
  config?: LessonConfig;
}
