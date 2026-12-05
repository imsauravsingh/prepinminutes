export type LessonShape = "box" | "hex" | "cyl" | "crowd" | "laptop";
/** request/response/lookup/slow are round dots; heavy = square; health = hollow ring; fail = red dot with ✕. */
export type FlowKind = "request" | "response" | "lookup" | "slow" | "heavy" | "health" | "fail";
/** busy = red and shaking; down = grey with ✕; ok = green glow underneath (healthy). */
export type NodeState = "busy" | "down" | "ok";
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
  /** Grid position: u runs down-right, v runs down-left on screen. */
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

export interface LessonStep {
  short: string;
  tag: "PROBLEM" | "TECHNIQUE" | "SOLUTION" | "RECAP";
  title: string;
  show: string[];
  state?: Record<string, NodeState>;
  flows?: LessonFlow[];
  badges?: Record<string, LessonBadge>;
  /** CPU meter chips above blocks: 0–100. */
  meters?: Record<string, number>;
  metrics: Record<string, [string, Tone?]>;
  text: string[];
  note?: { type: "tip" | "warn"; title: string; text: string };
  callout?: { pos?: "bl" | "br" | "tl" | "tr"; title: string; items: string[]; hot?: number };
  changed?: string[];
  learned: number;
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
}
