/* PIM Decide: the data shapes. Authors fill these in; the engine draws them. */
export type Tone = "good" | "bad" | "old" | "empty";
export type Chip = { t: string; tone: Tone };
export type Mark = {
  on: "pop" | "pops" | "chip" | "origin" | "shield" | "user" | "badge";
  /** pop index, first chip, or user index */
  i?: number;
  /** last chip, to ring several chips together */
  j?: number;
  /** short label (about 30 characters) */
  text?: string;
  /** centre of the label, when the default place is taken */
  at?: [number, number];
};
export type Beat = {
  /** the sentence under the picture; it names what the marks point at */
  cap: string;
  pops: { name: string; chips: Chip[] }[];
  users: { name: string; bad?: boolean }[];
  flow: "none" | "edge" | "shield" | "origin";
  shield?: boolean;
  origin: { load: number; big?: boolean };
  badge?: string;
  marks?: Mark[];
};
export type Phase = "problem" | "why" | "fix";
export type Story = { problem: Beat[]; why: Beat[]; fix: Beat[] };
