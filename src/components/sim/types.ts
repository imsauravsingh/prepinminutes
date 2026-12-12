/**
 * PrepSim (Prep Simulation) spec, version 1.
 * Plain data only: the renderer never runs code from a spec. Check a spec with validateSim().
 *
 * trace: a value that changes step by step (an algorithm, an encoding, a pointer walk).
 * live:  requests flowing through a few parts, with live counters and optional "what if" switches.
 */
export type SimTone = "good" | "bad" | "warn";

export interface TraceFrame {
  /** Value per var id for this frame. */
  vars: Record<string, string>;
  /** Cells of the tape (e.g. the short code being built); "" = empty slot. */
  tape?: string[];
  /** Tape cell to highlight. */
  tapeHot?: number;
  /** Var id to highlight. */
  hot?: string;
  /** One line explaining this frame (simple HTML: <b>, <code>). */
  note: string;
  tone?: SimTone;
}

export interface TraceSim {
  v: 1;
  kind: "trace";
  title: string;
  /** text: the value is a short phrase, shown smaller and wrapped instead of a big mono number. */
  vars: { id: string; label: string; text?: boolean }[];
  tapeLabel?: string;
  /** Tape cells hold words, not single characters: cells size to their text and wrap. */
  tapeWide?: boolean;
  frames: TraceFrame[];
  /** Seconds per frame at 1× speed. */
  pace?: number;
}

export interface LiveNode {
  id: string;
  label: string;
  sub?: string;
  /** Block colour key, same names as PrepFlow: client, server, cache, db, lb, dns, cdn. */
  color?: string;
}

export interface LivePath {
  id: string;
  label: string;
  /** Share of requests that take this path (relative). */
  weight: number;
  /** Node ids visited in order; the dot goes there and back. */
  hops: string[];
  /** Latency of one request on this path, in ms. */
  ms: number;
  tone?: SimTone;
}

export interface LiveCounter {
  label: string;
  /** total = requests done; avg = average ms; count/pct of one path or several added up. */
  value: "total" | "avg" | { path: string | string[]; as: "count" | "pct" };
  /** Turn red/green past a limit (e.g. avg > 10 → bad). */
  warnAbove?: number;
}

export interface LiveSwitch {
  id: string;
  label: string;
  help?: string;
  /** Replacement weights / latencies while the switch is on. */
  weights?: Record<string, number>;
  ms?: Record<string, number>;
  /** Nodes drawn as down while the switch is on. */
  down?: string[];
  /** Line shown while the switch is on. */
  note?: string;
}

export interface LiveSim {
  v: 1;
  kind: "live";
  title: string;
  nodes: LiveNode[];
  paths: LivePath[];
  counters: LiveCounter[];
  switches?: LiveSwitch[];
  /** Dots started per second at 1× speed. */
  rate?: number;
  /** What one dot stands for, e.g. "1 dot ≈ 1,000 redirects". */
  scale?: string;
}

export type SimSpec = TraceSim | LiveSim;
