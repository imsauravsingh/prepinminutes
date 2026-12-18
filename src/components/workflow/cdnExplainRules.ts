/*
 * Rules for the two CDN explainer scenes in lesson steps: the cache key (a warehouse) and Cache-Control (a journey).
 * Plain data in, the picture model out. CdnExplain.tsx draws them. Numbers are illustrative.
 */
export type KeyParts = { utm: boolean; cookie: boolean };
export const KEY_TAGS = ["a", "b", "c"];

/** The keys the edge builds for the first n boxes, the slots on its shelf, and the hit ratio. */
export function keyState(parts: KeyParts, n: number) {
  const keys = KEY_TAGS.slice(0, n).map((g, i) => `dish.jpg${parts.utm ? `?utm=${g}` : ""}${parts.cookie ? `#sid${i + 1}` : ""}`);
  const slots: { key: string; count: number }[] = [];
  const hits: boolean[] = [];
  for (const k of keys) {
    const s = slots.find((x) => x.key === k);
    if (s) {
      s.count++;
      hits.push(true);
    } else {
      slots.push({ key: k, count: 1 });
      hits.push(false);
    }
  }
  const ratio = Math.round((hits.filter(Boolean).length / n) * 100);
  return { keys, slots, hits, ratio, asks: slots.length };
}

export type Header = "maxage" | "smaxage" | "private" | "nostore";
export type TtlStage = "first" | "again" | "after";
export const HEADERS: Record<Header, { name: string; browser: number; edge: number }> = {
  maxage: { name: "max-age=60", browser: 60, edge: 60 },
  smaxage: { name: "s-maxage=3600", browser: 0, edge: 3600 },
  private: { name: "private", browser: 60, edge: 0 },
  nostore: { name: "no-store", browser: 0, edge: 0 },
};
/** Seconds since the first load, at each stage. */
export const STAGE_AT: Record<TtlStage, number> = { first: 0, again: 30, after: 7200 };
export const KEEP_TEXT = (s: number) => (s === 0 ? "never" : s < 3600 ? `${s} seconds` : "1 hour");

export type Shelf = "kept" | "blocked" | "expired";
/** Who holds the photo and who answers, for one header at one stage. */
export function ttlState(h: Header, stage: TtlStage) {
  const { browser, edge } = HEADERS[h];
  const t = STAGE_AT[stage];
  const shelf = (keep: number): Shelf => (keep === 0 ? "blocked" : t > keep ? "expired" : "kept");
  const from: "browser" | "edge" | "origin" =
    stage === "first" ? "origin" : browser > t ? "browser" : edge > t ? "edge" : "origin";
  const ms = from === "browser" ? 0 : from === "edge" ? 5 : 40;
  return { b: shelf(browser), e: shelf(edge), from, ms, t };
}
