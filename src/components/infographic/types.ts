/**
 * PrepFlow Infographic engine: a topic is explained as a vertical page of panels, in the order people learn
 * (familiar example → picture → try it → make it concrete → feel the cost → decide → use it → your turn → take it with you).
 *
 * Everything here is plain data, so Claude can write a spec and a script can check it before a person reviews it.
 * This engine is separate from PrepFlow (diagram) and PrepFlow with Configuration; it shares only the colour palette.
 */

/** Colour names from the shared palette (see Infographic.module.css). */
export type Tint = "amber" | "blue" | "pink" | "green" | "teal" | "purple" | "red" | "hero";

/** Text may use <b> for emphasis; nothing else is allowed (checked). */
export type Rich = string;

interface PanelBase {
  /** Small label above the title, e.g. "START WITH SOMETHING YOU KNOW". */
  kicker: string;
  title: string;
  lead?: Rich;
  /** Colour of the panel's side strip and number. */
  tint: Tint;
}

/** Tap a card, then a box. Used for the familiar analogy (panel 0). */
export interface SortPanel extends PanelBase {
  kind: "sort";
  /** Heading of the card list. */
  listTitle: string;
  bins: { id: string; title: string; help: string; tint: Tint }[];
  cards: { text: string; bin: string; why: string }[];
  /** Hint shown after a wrong drop. */
  hint: string;
  /** Message once all cards are sorted. */
  done: Rich;
  /** Dark bar that links the analogy to the real topic. */
  bridge?: Rich;
}

/** Two (or three) columns side by side, each with an optional drawing and tap-to-explain chips. */
export interface SplitPanel extends PanelBase {
  kind: "split";
  sides: {
    label: string;
    title: string;
    sub: string;
    tint: Tint;
    /** Authored SVG drawing (trusted content, checked to be an <svg> element). */
    svg?: string;
    chips: { label: string; tip: string }[];
  }[];
}

/** Sentences with 2–3 answer buttons each; every answer explains itself. */
export interface QuizPanel extends PanelBase {
  kind: "quiz";
  /** Optional rule of thumb shown above, as two boxes. */
  rule?: {
    a: { small: string; big: string; note: string; tint: Tint };
    b: { small: string; big: string; note: string; tint: Tint };
  };
  options: { id: string; label: string }[];
  items: { text: string; answer: string; why: string }[];
}

/** Cards that turn over: a vague word on the front, a testable fact on the back. */
export interface FlipPanel extends PanelBase {
  kind: "flip";
  cards: { front: string; back: string; note: string; tint: Tint }[];
}

/** A slider over a few levels; each level shows its number, a real-life comparison and what it takes. */
export interface LadderPanel extends PanelBase {
  kind: "ladder";
  legend: string;
  start: number;
  levels: {
    label: string;
    /** Big value, e.g. "53 minutes". */
    value: string;
    unit: string;
    like: string;
    need: string;
    /** 1–5 coins. */
    cost: number;
    tint: Tint;
    verdict: string;
    /** Bar length 0–100. */
    bar: number;
  }[];
}

/** You pick the winning side of each trade-off; a seesaw tips and explains. */
export interface TradeoffPanel extends PanelBase {
  kind: "tradeoff";
  /** yes: shown when the reader picks the winner; no: shown for the other side. */
  items: { left: string; right: string; win: "left" | "right"; context: string; yes: string; no: string }[];
}

/** Step through a short sequence (e.g. the first minutes of an interview), with a script line per step. */
export interface StepsPanel extends PanelBase {
  kind: "steps";
  steps: { mark: string; title: string; sub: string; tint: Tint; say: Rich }[];
}

/** Same method on other examples, plus a short self-check. */
export interface TransferPanel extends PanelBase {
  kind: "transfer";
  start: string;
  examples: { name: string; groups: { label: string; tint: Tint; items: string[] }[] }[];
  check: { q: string; options: string[]; answer: number; why: string }[];
  pass: string;
  fail: string;
}

/** The whole topic as one image (phone 4:5 or slide 16:9), downloadable as PNG or SVG. */
export interface ImagePanel extends PanelBase {
  kind: "image";
  poster: PosterSpec;
}

/** Opt-in: real cases in two columns, typically "use it" and "do not", each with the pick and one reason. */
export interface WhenPanel extends PanelBase {
  kind: "when";
  columns: { title: string; tint: Tint; items: { place: string; pick: string; why: string }[] }[];
}

export type Panel =
  SortPanel | SplitPanel | QuizPanel | FlipPanel | LadderPanel | TradeoffPanel | StepsPanel | TransferPanel | ImagePanel | WhenPanel;

export interface PosterSpec {
  eyebrow: string;
  title: string;
  sub: string;
  lists: { label: string; title: string; tint: Tint; items: string[] }[];
  test?: string;
  numbersTitle: string;
  numbers: { from: string; to: string; tint: Tint }[];
  stepsTitle: string;
  steps: { mark: string; label: string; tint: Tint }[];
  say: [string, string];
  credit: string;
}

export interface InfographicSpec {
  domain: string;
  /** Curriculum topic slug. */
  slug: string;
  title: string;
  panels: Panel[];
}
