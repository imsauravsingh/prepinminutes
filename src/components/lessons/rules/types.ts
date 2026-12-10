import type { ConfigValues, LessonStep, Tone } from "../types";

/** One row of "What just happened": + added, ~ changed, − removed. */
export interface LogLine {
  kind: "add" | "mod" | "del";
  text: string;
  tone?: Tone;
}

/**
 * PrepFlow with Configuration: a lesson's rules module.
 * Pure functions only, so they can be tested without a browser.
 * `R` is the lesson's own runtime state (timers, crashed parts, …).
 */
export interface RulesModule<R = unknown> {
  /** Runtime at step entry, from the step's starting values. */
  initRuntime(values: ConfigValues): R;
  /** True when nothing has happened since step entry (no events, no timers running). */
  isIdle(rt: R, values: ConfigValues): boolean;
  /** What the diagram shows for these values; `summary` is one short line of the result. */
  resolve(step: LessonStep, values: ConfigValues, rt: R): { view: LessonStep; summary: string };
  /** Controls that can't be used right now, with the reason shown to the reader. */
  disabled(values: ConfigValues, rt: R): Record<string, string>;
  /** Label for an event button in the current state (e.g. "Restore App 3"). */
  eventLabel?(id: string, values: ConfigValues, rt: R): string | null;
  /** A control changed. May adjust runtime (e.g. a new server starts booting). */
  onChange(id: string, prev: ConfigValues, next: ConfigValues, rt: R, t: number): { rt: R; log: LogLine[] };
  /** An event button was pressed. */
  onEvent(id: string, values: ConfigValues, rt: R, t: number): { rt: R; log: LogLine[] };
  /** Called on the clock (only while not paused). Return null when nothing changed. */
  tick(values: ConfigValues, rt: R, t: number): { rt: R; log: LogLine[] } | null;
  /** Human-readable value for the control's current setting. */
  format(id: string, value: ConfigValues[string]): string;
}
