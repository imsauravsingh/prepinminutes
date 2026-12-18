/** Pure maths for the PrepFlow ring shape (kept free of DOM so it can be checked in node). */
export type RingKeyTone = "default" | "moved" | "hot" | "focus";
export interface RingArcSpec {
  label: string;
  color?: string;
  /** Relative weight; absent on every arc = equal slices. */
  size?: number;
}
export type RingKeySpec = number | { at: number; tone?: RingKeyTone; label?: string };
export interface RingOverride {
  arcs?: RingArcSpec[];
  keys?: RingKeySpec[];
  focus?: number;
}

/** Start/end position (0-1 around the ring) for each arc. Missing or invalid sizes count as 1. */
export function ringArcAngles(arcs: { size?: number }[]): { t0: number; t1: number }[] {
  const w = arcs.map((a) => (typeof a.size === "number" && a.size > 0 ? a.size : 1));
  const total = w.reduce((p, c) => p + c, 0) || 1;
  let acc = 0;
  return w.map((v) => {
    const t0 = acc / total;
    acc += v;
    return { t0, t1: acc / total };
  });
}

export function ringKey(k: RingKeySpec): { at: number; tone: RingKeyTone; label?: string } {
  return typeof k === "number" ? { at: k, tone: "default" } : { at: k.at, tone: k.tone || "default", label: k.label };
}
