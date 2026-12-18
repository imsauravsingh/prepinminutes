/* What every live scene's timeline is made of. Times are illustrative seconds. */
export type Health = "ok" | "slow" | "down";
export type Said = { title: string; text: string };
/** Something travelling between two neighbours; `from` and `to` are places in the chain, left (or top) first. */
export type Message = { from: number; to: number; start: number; end: number; label: string; bad?: boolean };
/** One stretch of one row of the time bars. */
export type Span = { row: number; from: number; to: number; kind: "work" | "wait" | "pause"; bad?: boolean };
export type Beat = Said & { t: number; line: string };
export type SceneRun = { messages: Message[]; spans: Span[]; beats: Beat[]; end: number };
