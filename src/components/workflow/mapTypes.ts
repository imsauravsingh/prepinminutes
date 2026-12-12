import type { Box } from "./layout";

export type MapIcon =
  | "phone"
  | "browser"
  | "partner"
  | "gateway"
  | "service"
  | "database"
  | "cache"
  | "queue"
  | "worker"
  | "balancer"
  | "lock"
  | "key"
  | "route"
  | "timer"
  | "chart"
  | "storage"
  | "person";
export type Tone = "plain" | "ok" | "bad" | "slow";

/** What a component shows inside its box. A topic picks the ones it needs. */
export type MapBody =
  /** Steps in order, with a lane for the answer on its way back. Places: "id.0", "id.1" …, "id.back", "id.reply". */
  | { type: "stages"; items: { name: string; note: string }[]; reply: string }
  /** A small table. Light a row with "id.0". */
  | { type: "rows"; rows: [string, string][] }
  /** A bucket of tokens. State: count. */
  | { type: "tokens"; size: number }
  /** A running total. State: count. */
  | { type: "count"; unit: string }
  /** Totals side by side. State: "0", "1" … */
  | { type: "bars"; items: { label: string; tone: Tone }[] }
  /** One fixed fact. */
  | { type: "fact"; text: string; short?: string };

export type MapNode = {
  title: string;
  /** Shorter title for the phone layout. */
  short?: string;
  icon?: MapIcon;
  body?: MapBody;
  wide: Box;
  tall: Box;
  /** First and last level (0 to 3) where it is on screen. */
  show: [number, number];
};
type Side = "left" | "right" | "top" | "bottom";
export type MapLink = {
  from: string;
  to: string;
  show: [number, number];
  /** A watching or lookup line rather than a road for requests. */
  quiet?: boolean;
  /** Default: left to right when wide, top to bottom when tall. */
  sides?: { wide: [Side, Side]; tall: [Side, Side] };
};

export type Status = "up" | "slow" | "down";
export type Patch = { status?: Status; text?: string; [count: string]: number | string | undefined };
type Change = { set?: Record<string, Patch>; add?: Record<string, Record<string, number>> };
/** A status line, for some levels only. */
export type Say = { text: string; show?: [number, number]; urgent?: boolean };

export type Stop = Change & {
  /** A node id, or a place inside it such as "gateway.2". */
  at: string;
  /** Seconds spent here, and seconds to get here. */
  stay: number;
  travel?: number;
  /** Inside a box: the card is not drawn while it is here. */
  hidden?: boolean;
  /** Starts again here without travelling, e.g. an answer the gateway writes itself. */
  jump?: boolean;
  label?: string;
  tone?: Tone;
  /** Shown on the stage once the check is done. */
  mark?: "ok" | "bad";
  /** Places that light up during this stop. */
  lights?: string[];
  say?: Say | Say[];
};
export type MapTrip = {
  id: string;
  about: string;
  start: number;
  label: string;
  tone?: Tone;
  show: [number, number];
  stops: Stop[];
};
export type MapEvent = Change & { t: number; say?: Say };

export type MapLevel = {
  name: string;
  short: string;
  adds?: string;
  text: string;
  wide: Box;
  tall: Box;
  parts: { at: string | string[]; name: string; text: string; watch: string }[];
};

/** A system built from components, with its own story. The same four levels, camera and controls as every PrepWorkflow. */
export type WorkflowMap = {
  kind: "workflow-map";
  title: string;
  nodes: Record<string, MapNode>;
  links: MapLink[];
  levels: [MapLevel, MapLevel, MapLevel, MapLevel];
  /** Node whose current visitor is named under the picture at the first two levels. */
  follow?: string;
  trips: MapTrip[];
  events: MapEvent[];
  begin: string;
};
