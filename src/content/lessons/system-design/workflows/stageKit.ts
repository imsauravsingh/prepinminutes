import type { StageBox, StageFact } from "@/components/workflow/stageRules";

/** Short builders for the boxes and figures of a StageWait scene. */
type Extra = Partial<Pick<StageBox, "tag" | "tone" | "fill" | "hot">>;
const make =
  (s: StageBox["s"]) =>
  (name: string, note?: string, extra: Extra = {}): StageBox => ({ name, note, s, ...extra });
export const ok = make("ok");
export const down = make("down");
export const idle = make("idle");
export const wait = make("wait");
export const plain = make("plain");
export const fact = (name: string, value: string, bad = false): StageFact => ({ name, value, ...(bad ? { bad } : {}) });
