import type { InfographicSpec } from "@/components/infographic/types";
import type { WorkflowMap, WorkflowPart } from "@/components/workflow/mapTypes";
import type { StepScene } from "@/components/workflow/StepPicture";
import type { DatabaseLesson } from "@/components/database/types";
import type { SimSpec } from "@/components/sim/types";

/**
 * Blocks: box, hex, cyl, crowd, people, cars, laptop, phone.
 * Flat scene pieces: zone (dashed floor region), panel (card with rows), queue (row of waiting
 * messages), topic (3D cylindrical pub/sub tube with flowing dots) and ring (consistent-hashing ring).
 */
export type LessonShape = "box" | "hex" | "cyl" | "crowd" | "people" | "cars" | "laptop" | "phone" | "zone" | "panel" | "queue" | "topic" | "ring";
/** request/response/lookup/slow are round dots; heavy = square; health = hollow ring; fail = red dot with ✕. */
export type FlowKind = "request" | "response" | "lookup" | "slow" | "heavy" | "health" | "fail";
/** busy = red and shaking; down = grey with ✕; ok = green glow underneath (healthy); ghost = faded copy; on screen only
 * while traffic or a badge is on it (visibleNodes in layout.ts). */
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
  arcs?: { label: string; color?: string; /** relative weight; absent = equal slices */ size?: number }[];
  keys?: (number | { at: number; tone?: "default" | "moved" | "hot" | "focus"; label?: string })[];
  /** Grid position: u runs down-right, v runs down-left on screen. For a panel it's the card centre. */
  u: number;
  v: number;
}

export interface LessonLink {
  a: string;
  b: string;
  /** Grid waypoints; each one shares u or v with the previous point. */
  via?: [number, number][];
  /**
   * Leave `a` on one line shared with its other `branch` links, then turn off towards `b`. The engine places the turn,
   * so links that fan out from one block look alike. `via` wins when both are given.
   */
  branch?: boolean;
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

/* ---------- Board: lesson steps made of cards instead of a diagram ---------- */

/** A card on a board. `col` is the column it belongs in; `back` is what a flip card shows when turned. */
export interface BoardCard {
  id: string;
  text: string;
  /** Small line under the text (e.g. who asked for it). */
  sub?: string;
  col?: string;
  /** sort: why this column is right, shown after the reader places it. */
  why?: string;
  /** flip: the other side of the card. */
  back?: string;
  tone?: Tone;
}

export interface BoardColumn {
  id: string;
  label: string;
  help?: string;
  tone?: Tone;
}

/** One option of a "pick" board and what picking it shows. */
export interface BoardOption {
  id: string;
  label: string;
  rows: [string, string, Tone?][];
  verdict?: string;
}

/** A question card of a "brief" board: tap it and it zooms open to show how the number is worked out. */
export interface BriefCard {
  id: string;
  /** The question the candidate asks the interviewer. */
  ask: string;
  /** Short topic label, e.g. "Writes". */
  topic: string;
  /** The answer in one line, e.g. "≈ 40 per second". */
  answer: string;
  /** How we get there, one line each (simple HTML). */
  steps: string[];
  /** Optional bars to compare sizes; the longest bar is the largest value. */
  bars?: { label: string; value: number; text: string; tone?: Tone }[];
  /** What this number decides in the design. */
  decides: string;
}

/**
 * sort: cards wait in a tray; tap a card, then a column (right column → it stays, wrong → a reason).
 * columns: cards already placed in columns. flip: tap each card to turn it.
 * pick: choose one option and see what it costs.
 */
export type LessonBoard =
  | { mode: "sort"; prompt?: string; columns: BoardColumn[]; cards: BoardCard[] }
  | {
      mode: "columns";
      prompt?: string;
      columns: BoardColumn[];
      cards: BoardCard[];
      /**
       * Comparison table: the nth card of each column is row n. Rows appear one at a time
       * ("Next point") and the newest row is highlighted. `rows` labels each row (e.g. "Schema").
       */
      compare?: {
        rows?: string[];
        reveal?: boolean;
        /**
         * Guided reveal: the highlighted "Next point" button sits in the stage's top bar (next to
         * Full screen) so it never moves; `notes[n]` explains row n under the table; `summary`
         * is shown once every row is out.
         */
        guided?: boolean;
        notes?: string[];
        summary?: { title: string; points: string[] };
      };
    }
  | { mode: "flip"; prompt?: string; cards: BoardCard[] }
  | {
      /** Problem brief: what we are building, what is in scope, and the questions that size it. */
      mode: "brief";
      prompt?: string;
      what: string;
      /** e.g. a long URL and the short one it becomes. */
      example?: { from: string; to: string };
      jobs: { label: string; text: string }[];
      scope?: { inc: string[]; exc: string[] };
      cards: BriefCard[];
    }
  | {
      mode: "pick";
      guided?: boolean;
      prompt?: string;
      options: BoardOption[];
      /** null = nothing selected until the reader taps */ start?: string | null;
    };

/** Tap targets over the diagram: each one redraws the step with its own badges/states. */
export interface StepFocus {
  id: string;
  label: string;
  /** Optional promoted title for the right-side bubble panel. */
  title?: string;
  /** Changes applied to the step while this target is on. */
  view: Partial<Pick<LessonStep, "show" | "badges" | "state" | "flows" | "captions" | "metrics" | "explains">>;
  /** Line (or rich HTML cards when `html: true`) shown for this target. */
  text: string;
  html?: boolean;
}

export interface ExplanationCard {
  label: string;
  question: string;
  example: string;
  reasoning: string;
}

export interface DesignScenario {
  situation: string;
  choice: string;
  path: string[];
  benefit: string;
  cost: string;
}

export interface ScenarioPair {
  label: string;
  question: string;
  cases: [DesignScenario, DesignScenario];
  exercise?: {
    prompt: string;
    choices: { label: string; consequence: string }[];
  };
}

export interface ComparisonOption {
  name: string;
  interaction: string;
  useWhen: string;
  poorFit: string;
  example: string;
  benefit: string;
  cost: string;
  limitation: string;
}

export interface ExplanationOverview {
  /** Near-white panel instead of the default paper one. */
  tone?: "light";
  /** A PrepDB drill-down under the heading. The lesson's Back and Next walk its frames. */
  drill?: DatabaseLesson;
  options?: [ComparisonOption, ...ComparisonOption[]];
  comparisons?: [ScenarioPair, ...ScenarioPair[]];
  title: string;
  context: string;
  stages: { label: string; summary: string }[];
  /** The system at four zoom levels, shown before the comparison. See PrepWorkflow in README.md. */
  workflow?: WorkflowMap | WorkflowPart[];
  /** Infographic panels shown under the workflow, numbered from 1. */
  infographic?: InfographicSpec;
}

/**
 * A box-and-arrow picture drawn by ScalingTopology. Coordinates are in a viewBox (default 345 x 172) and are box centres.
 * A node is [x, y, label, sub?]; an edge is [fromIndex, toIndex, label?, dashed?]. Keep edges horizontal or vertical where you can.
 */
export interface TopologyLayout {
  nodes: [number, number, string, string?][];
  edges: [number, number, string?, boolean?][];
  /** Read by screen readers and shown as the SVG title. */
  description: string;
  width?: number;
  height?: number;
}

export interface ExchangeDiagram {
  /** A built-in scaling picture, or a custom layout such as the finished design. Replaces the message list when set. */
  topology?: "cache" | "replica" | "queue" | "shard" | TopologyLayout;
  /** Span the whole row of the diagram grid, for a final-design picture. */
  wide?: boolean;
  name: string;
  /** Message-diagram fields; not needed when `topology` is set. */
  caller?: string;
  service?: string;
  messages?: { direction: "send" | "receive"; label: string }[];
  takeaway: string;
}

export interface ComparisonCase {
  exchange?: ExchangeDiagram;
  title: string;
  situation: string;
  bestFit: string;
  signal: string;
  rationale: string;
  reconsider: string;
}

export interface ComparisonSpec {
  question: string;
  subject: string;
  cases: [ComparisonCase, ...ComparisonCase[]];
}

export interface SimulationChapter {
  label: string;
  instruction: string;
  sim: SimSpec | DatabaseLesson;
}

export interface LessonStep {
  compare?: ComparisonSpec;
  exchanges?: ExchangeDiagram[];
  /**
   * With `exchanges`: adds a first tab, under this label (e.g. "Final design"), that shows this step's own isometric
   * diagram from `show`, `flows` and `badges`. The exchange pictures move to a "Detail diagrams" tab.
   */
  sceneTab?: string;
  overview?: ExplanationOverview;
  /** A candidate-paced explanation. Supply one or more cards in teaching order. */
  explain?: [ExplanationCard, ...ExplanationCard[]];
  /**
   * The block the side panel is explaining: a dotted line joins it to the panel. Optional; when left out it is worked out
   * from the step (first badge, else where the last flow arrives, else the last block shown).
   */
  explains?: string;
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
  /** Ring arcs/keys for this step (replaces the node's own); `focus` is the index of a key to ring-highlight. */
  rings?: Record<
    string,
    {
      arcs?: { label: string; color?: string; size?: number }[];
      keys?: (number | { at: number; tone?: "default" | "moved" | "hot" | "focus"; label?: string })[];
      focus?: number;
    }
  >;
  metrics: Record<string, [string, Tone?]>;
  text: string[];
  note?: { type: "tip" | "insight" | "warn" | "next"; title: string; text: string };
  /** Prefix each row with "+ " (added), "~ " (changed) or "− " (removed); no prefix means added. */
  callout?: { pos?: "bl" | "br" | "tl" | "tr"; title: string; items: string[]; hot?: number };
  changed?: string[];
  learned: number;
  /** How large the diagram is drawn: 1 fills the stage. Default 0.9 (1 on phones), see DEFAULT_ZOOM in scene.ts. */
  zoom?: number;
  config?: StepConfig;
  /** Board format: the step shows cards instead of the diagram. */
  board?: LessonBoard;
  /** Tap targets over the diagram (the first one starts on). */
  focus?: StepFocus[];
  /** Promote the active focus view directly into the right-side bubble panel (no "IN THIS SECTION" box). */
  promoteFocus?: boolean;
  /** Promote the active PrepCompare case directly into the right-side bubble panel. */
  promoteCompare?: boolean;
  /** Auto-play traffic dots on arrival (opt-in only for continuous flow diagrams like Front door). */
  autoPlay?: boolean;
  /** Optional "View full flow" button + modal overview inside the right-side bubble panel. */
  flowOverview?: {
    buttonLabel?: string;
    title: string;
    subtitle?: string;
    /** Optional 1-line summary chain shown above the numbered steps (e.g. ["Client", "TLS", "Service", "Client"]). */
    chain?: string[];
    items: { badge?: string; label: string; detail: string; tone?: "ok" | "bad" | "warn" | "info" }[];
  };
  /** Optional kicker label shown above the promoted right-side heading. */
  sectionLabel?: string;
  /** PrepSim: a simulation drawn in the stage instead of the diagram. */
  database?: DatabaseLesson;
  sim?: SimSpec;
  /** A picture moved by Back and Next, one moment at a time (see StepPicture). */
  scene?: StepScene;
  simChapters?: [SimulationChapter, ...SimulationChapter[]];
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
  /** Hide the dot legend (lessons with no traffic). */
  noLegend?: boolean;
}
