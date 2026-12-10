"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getRules, type LogLine } from "./rules";
import type { ConfigValue, ConfigValues, Lesson, LessonStep } from "./types";

/** One row of "What just happened". */
export interface LogEntry extends LogLine {
  key: number;
  /** Seconds since the step was opened. */
  t: number;
  /** The result after this change, e.g. "busiest App 2 at 100% · p95 900 ms". */
  detail?: string;
}

interface Sim {
  step: number;
  rt: unknown;
  t: number;
  log: LogEntry[];
}

const TICK = 0.25;
const EMPTY: ConfigValues = {};
let logKey = 0;

const same = (a: ConfigValues, b: ConfigValues) => {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
};

function addLog(old: LogEntry[], lines: LogLine[], detail: string, t: number): LogEntry[] {
  if (!lines.length) return old;
  const rows = lines.map((l, k) => ({ ...l, key: ++logKey, t, detail: k === lines.length - 1 ? detail : undefined }));
  return [...rows, ...old].slice(0, 5);
}

/**
 * PrepFlow with Configuration: state for the "Try it" card.
 * The diagram is always (step, values, runtime) → view; lessons without config get the authored step.
 */
export function useLessonConfig(lesson: Lesson, cur: number, paused: boolean) {
  const rules = useMemo(() => getRules(lesson.config?.rules), [lesson]);
  const step = lesson.steps[cur];
  const cfg = rules ? step.config : undefined;
  const [memo, setMemo] = useState<Record<number, ConfigValues>>({});
  const values = cfg ? (memo[cur] ?? cfg.set) : EMPTY;

  const fresh = useCallback(
    (i: number, vals?: ConfigValues): Sim => {
      const c = lesson.steps[i].config;
      return { step: i, rt: rules && c ? rules.initRuntime(vals ?? memo[i] ?? c.set) : null, t: 0, log: [] };
    },
    [lesson, rules, memo],
  );
  const [sim, setSim] = useState<Sim>(() => fresh(cur));
  // a new step starts from its own values and a clean runtime (keeps the values the reader set before)
  if (sim.step !== cur) setSim(fresh(cur));
  const rt = sim.step === cur ? sim.rt : fresh(cur).rt;

  // once the reader has done anything on this step, the numbers keep coming from the rules (no jump back to the written ones)
  const touched = sim.step === cur && sim.log.length > 0;
  const dirty = !!(rules && cfg && (touched || !same(values, cfg.set) || !rules.isIdle(rt, values)));
  const resolved = useMemo(
    () => (rules && cfg && dirty ? rules.resolve(step, values, rt) : null),
    [rules, cfg, dirty, step, values, rt],
  );
  const view: LessonStep = resolved?.view ?? step;

  // runtime clock: only for steps with config, and only while not paused
  useEffect(() => {
    if (!rules || !cfg || paused) return;
    const id = window.setInterval(() => {
      setSim((p) => {
        if (p.step !== cur) return p;
        const t = p.t + TICK;
        const r = rules.tick(values, p.rt, t);
        if (!r) return { ...p, t };
        return { ...p, t, rt: r.rt, log: addLog(p.log, r.log, rules.resolve(step, values, r.rt).summary, t) };
      });
    }, TICK * 1000);
    return () => window.clearInterval(id);
  }, [rules, cfg, paused, values, cur, step]);

  const change = useCallback(
    (id: string, v: ConfigValue) => {
      if (!rules || !cfg) return;
      const next = { ...values, [id]: v };
      const control = lesson.config?.controls.find((c) => c.id === id);
      setMemo((m) => ({ ...m, [cur]: next }));
      setSim((p) => {
        const r = rules.onChange(id, values, next, p.rt, p.t);
        const head: LogLine = {
          kind: "mod",
          text: `${control?.label ?? id}: ${rules.format(id, values[id])} → ${rules.format(id, v)}`,
        };
        return { ...p, rt: r.rt, log: addLog(p.log, [head, ...r.log], rules.resolve(step, next, r.rt).summary, p.t) };
      });
    },
    [rules, cfg, values, cur, step, lesson],
  );

  const fire = useCallback(
    (id: string) => {
      if (!rules || !cfg) return;
      setSim((p) => {
        const r = rules.onEvent(id, values, p.rt, p.t);
        return { ...p, rt: r.rt, log: addLog(p.log, r.log, rules.resolve(step, values, r.rt).summary, p.t) };
      });
    },
    [rules, cfg, values, step],
  );

  const reset = useCallback(() => {
    if (!cfg) return;
    setMemo((m) => {
      const n = { ...m };
      delete n[cur];
      return n;
    });
    setSim(fresh(cur, cfg.set));
  }, [cfg, cur, fresh]);

  return {
    enabled: !!(rules && cfg),
    rules,
    controls: lesson.config?.controls ?? [],
    stepConfig: cfg,
    values,
    rt,
    dirty,
    view,
    override: resolved ? view : undefined,
    log: sim.step === cur ? sim.log : [],
    disabled: rules && cfg ? rules.disabled(values, rt) : {},
    change,
    fire,
    reset,
  };
}
