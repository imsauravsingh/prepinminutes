import type { CallWaitSpec } from "./callRules";
import type { TlsWaitSpec, WebWaitSpec } from "./netRules";
import type { OrderCountSpec, OrderWatchSpec } from "./orderRules";
import type { PromiseWaitSpec } from "./promiseRules";
import type { QueueWaitSpec } from "./queueRules";
import type { ScaleWaitSpec } from "./scaleRules";
import type { SpofWaitSpec } from "./spofRules";
import type { StageWaitSpec } from "./stageRules";
import type { StateWaitSpec } from "./stateRules";
import type { CacheWaitSpec } from "./cacheRules";
import type { CdnWaitSpec } from "./cdnRules";
import type { BalanceWaitSpec } from "./balanceRules";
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
  | "person"
  | "event"
  | "breaker"
  | "page"
  | "search"
  | "shield";
export type Tone = "plain" | "ok" | "bad" | "slow";

/** What a component shows inside its box. A topic picks the ones it needs. */
export type MapBody =
  /** Steps in order, with a lane for the answer on its way back. Places: "id.0", "id.1" …, "id.back", "id.reply". */
  | { type: "stages"; items: { name: string; note: string }[]; reply?: string }
  /** A small table. Light a row with "id.0". State "0", "1" … replaces a value. */
  | { type: "rows"; rows: [string, string][] }
  /** A bucket of tokens. State: count. */
  | { type: "tokens"; size: number }
  /** A running total. State: count. */
  | { type: "count"; unit: string }
  /** Totals side by side. State: "0", "1" … */
  | { type: "bars"; items: { label: string; tone: Tone }[] }
  /** One fact. State: note replaces it. */
  | { type: "fact"; text: string; short?: string }
  /** Waiting places. State: items, changed with push and pull. */
  | { type: "slots"; size: number }
  /** Numbered messages that stay. State: count is how many were written, and each reader's name is how many it has read. */
  | { type: "log"; size: number; readers: string[] }
  /** Threads or connections. State: count is how many are busy. */
  | { type: "pool"; size: number }
  /** One of a few states at a time. State: on is its index. */
  | { type: "states"; items: string[] }
  /** One measurement against a limit. State: count. From `warn` upwards it is shown as a problem (downwards with `low`). */
  | { type: "gauge"; max: number; unit: string; warn: number; low?: boolean }
  /** Where the time went. State: count is how many bars are drawn. */
  | { type: "spans"; total: number; items: { label: string; from: number; to: number; tone?: Tone }[] }
  /** Pages from root to leaf. Light a page with "id.0", counted from the top. */
  | { type: "tree"; levels: string[][] }
  /** Cells in a grid. Light one with "id.0". State "0", "1" … replaces a label; an empty one is free space. */
  | { type: "blocks"; cols: number; cells: string[] }
  /** A message queue drawn as a pipe: in on the left, out on the right (`back` turns it round), oldest first. State: items, as for slots. */
  | { type: "pipe"; size: number; back?: boolean }
  /*
   * Living pictures of one protocol between its two named ends, timed by the story clock. See MapArt.
   */
  /** An open postcard that `reader`, on the way, can read; `reply` comes back. */
  | { type: "postcard"; ends: [string, string]; lines: string[]; reply: string; reader: string }
  /** A locked tunnel. With `steps` it shows a handshake, then sealed data; with `lines`, a postcard travelling inside. */
  | { type: "tunnel"; ends: [string, string]; reader: string; steps?: string[]; lines?: string[]; reply?: string }
  /** A border around other nodes, such as a zone or a team. `strong` draws its name large. */
  | { type: "group"; of: string[]; strong?: boolean };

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

export type Status = "up" | "slow" | "down" | "off";
export type Patch = { status?: Status; text?: string; [count: string]: number | string | undefined };
export type Change = {
  set?: Record<string, Patch>;
  add?: Record<string, Record<string, number>>;
  /** Put a label in a node's waiting places, or take it out. */
  push?: Record<string, string>;
  pull?: Record<string, string>;
};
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
  /** Short lines under the level text. */
  notes?: string[];
  /** Headed blocks of short lines, for a level that explains ideas rather than parts (`parts` is then empty). */
  sections?: { title: string; lines: string[] }[];
  /** `down` and `tool` are optional short lines: what happens if it is slow or down, and a real example. */
  parts: { at: string | string[]; name: string; text: string; watch?: string; down?: string; tool?: string }[];
};

/** One lane's share of one moment: the messages, then what it means in plain words. */
type RaceCell = {
  lines: { text: string; way: "go" | "back"; lost?: boolean }[];
  /** Said where a message would be, when there is none. */
  none?: string;
  /** What reaches the app; "" is a packet that never came. `time.share` is the length of its bar, 1 being the slowest. */
  gets?: string[];
  time?: { share: number; word: string };
  /** Opt-in: one measurement in place of messages. A stopwatch dial or an order counter; `share` 0 to 1 fills it. */
  meter?: { kind: "watch" | "count"; value: number; unit: string; share: number; note: string };
  /** Opt-in: plain-word boxes in place of messages, each with a short heading. One beat each. */
  facts?: { head: string; text: string; tone?: "ok" | "bad" }[];
  say: string;
};
/** Two ways of one job through the same numbered moments, side by side. See RaceWait.tsx. */
export type RaceWaitSpec = {
  kind: "race-wait";
  title: string;
  /** Does not play by itself: it opens on the first moment, and Next, Step or Play go on. */
  manual?: boolean;
  /** Two ways, or (opt-in) three: with three, a phone stacks the lanes under each moment. */
  lanes: { name: string; what: string }[];
  steps: { name: string; differs?: string; bubble?: { title: string; parts: { label: string; text: string }[] }; lanes: RaceCell[] }[];
  sections: { title: string; lines: string[] }[];
};

/** A lesson about more than one thing shows them one after another, each with its own map. */
export type WorkflowPart = { name: string; what: string } & (
  | { map: WorkflowMap; scene?: never }
  /** Opt-in: a live scene (CallWait, QueueWait, WebWait, TlsWait, RaceWait, OrderWatch or OrderCount.tsx, by `kind`) in place of a map. */
  | { scene: CallWaitSpec | QueueWaitSpec | WebWaitSpec | TlsWaitSpec | RaceWaitSpec | PromiseWaitSpec | SpofWaitSpec | ScaleWaitSpec | StateWaitSpec | CacheWaitSpec | CdnWaitSpec | BalanceWaitSpec | StageWaitSpec | OrderWatchSpec | OrderCountSpec; map?: never }
);

/** A system built from components, with its own story. The same four levels, camera and controls as every PrepWorkflow. */
export type WorkflowMap = {
  kind: "workflow-map";
  title: string;
  nodes: Record<string, MapNode>;
  links: MapLink[];
  levels: [MapLevel, MapLevel, MapLevel, MapLevel];
  /** Fewer than four levels: only this many tabs, and Next leads on after the last. The rest repeat it, unseen. */
  views?: number;
  /** A small heading over every level in the side panel, so two parts of a lesson are never mixed up. */
  heading?: string;
  /** Node whose current visitor is named under the picture at the first two levels. */
  follow?: string;
  /** Does not play by itself: Play or Step starts it. */
  manual?: boolean;
  /** Which node the dotted line from the picture to the side panel points at: the latest one at or before the clock. Also styles the panel as a bubble. */
  talks?: { t: number; at?: string; show?: [number, number] }[];
  /** Stage width (px) under which the tall phone layout is used. Default 660. */
  tallBelow?: number;
  trips: MapTrip[];
  events: MapEvent[];
  begin: string;
};
