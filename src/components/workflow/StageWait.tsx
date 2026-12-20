"use client";

/*
 * StageWait: a live scene drawn only from data (stageRules.ts). A row of named boxes changes from stage to stage. Same controls,
 * timing and look as SpofWait: the learner steps through the stages or lets them play once.
 */
import { Check, Pause, Play, RotateCcw } from "lucide-react";
import { Fragment, useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { LinkToPanel } from "./PanelLink";
import { LessonBar } from "@/components/lessons/LessonBar";
import type { After } from "./PrepWorkflow";
import { caseKey, caseLine, type StageBox, type StageWaitSpec } from "./stageRules";
import frame from "./LiveScene.module.css";
import shared from "./PromiseWait.module.css";
import spof from "./SpofWait.module.css";
import styles from "./StageWait.module.css";

const STAY = 2.4;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function StageWait({ spec, before, after }: { spec: StageWaitSpec; before?: () => void; after?: After }) {
  const [pick, setPick] = useState<Record<string, string>>(() => Object.fromEntries(spec.choices.map((c) => [c.id, c.start])));
  const run = spec.cases[caseKey(spec, pick)];
  const stages = run.stages;
  const last = stages.length - 1;
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const at = Math.min(now, last);
  const cur = stages[at];
  const done = at === last;
  const line = useMemo(() => caseLine(spec, pick), [spec, pick]);

  const start = useCallback(() => {
    setNow(calm() ? 99 : 0);
    setPlaying(!calm());
  }, []);
  useEffect(() => {
    const first = requestAnimationFrame(() => setNow(calm() ? 99 : 0)); // opens paused: Next, or Play, moves on
    return () => cancelAnimationFrame(first);
  }, [start]);
  useEffect(() => {
    if (!playing) return;
    if (at >= last) {
      const stop = requestAnimationFrame(() => setPlaying(false));
      return () => cancelAnimationFrame(stop);
    }
    const next = setTimeout(() => setNow(at + 1), STAY * 1000);
    return () => clearTimeout(next);
  }, [playing, at, last]);

  const choose = (id: string, value: string) => {
    setPick((p) => ({ ...p, [id]: value }));
    start();
  };
  const open = (i: number) => {
    setPlaying(false);
    setNow(i);
  };
  const toggle = () => (done && !playing ? start() : setPlaying((p) => !p));
  const back = at > 0 ? () => open(at - 1) : before;
  const forward = () => (!done ? open(at + 1) : after ? after.go() : start());
  const label = !done
    ? `Next: ${stages[at + 1].title}`
    : after
      ? `${after.part ? "Next part" : "Next"}: ${after.name}`
      : "Start again";

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || on.closest?.("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") forward();
      else if (e.key === "ArrowLeft") back?.();
      else if (e.key.toLowerCase() === "p") toggle();
    };
    addEventListener("keydown", keys);
    return () => removeEventListener("keydown", keys);
  });

  const cols = cur.cols.map((_, i) => (i === 0 ? "minmax(0, 1fr)" : "auto minmax(0, 1fr)")).join(" ");
  return (
    <div
      className={frame.root}
      data-bubble-host=""
      onKeyDown={(e) => e.key === " " && (e.target as HTMLElement).closest("button") && e.stopPropagation()}
    >
      <div className={frame.main}>
        <div className={frame.card}>
          <LessonBar back={{ onClick: () => back?.(), disabled: !back }} next={{ label, onClick: forward }}>
            <button type="button" title="Play" disabled={playing} onClick={toggle}>
              <Play size={14} />
              <span>Play</span>
            </button>
            <button type="button" title="Pause" disabled={!playing} onClick={toggle}>
              <Pause size={14} />
              <span>Pause</span>
            </button>
            <button type="button" title="Replay from the start" onClick={start}>
              <RotateCcw size={14} />
              <span>Replay</span>
            </button>
          </LessonBar>

          {spec.choices.length > 0 && (
            <div className={frame.choices}>
              {spec.choices.map((c) => (
                <fieldset key={c.id} className={frame.choice} disabled={!!c.off && pick[c.off.id] === c.off.is}>
                  <legend>{c.label}</legend>
                  <div>
                    {c.options.map(([value, name]) => (
                      <button key={value} type="button" aria-pressed={pick[c.id] === value} onClick={() => choose(c.id, value)}>
                        {name}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
          )}

          <ol className={shared.stages} style={{ "--n": stages.length } as CSSProperties} aria-label="Stages">
            {stages.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  aria-current={i === at ? "step" : undefined}
                  data-done={i < at || undefined}
                  onClick={() => open(i)}
                >
                  <small>{i < at ? <Check size={12} aria-hidden /> : i + 1}</small>
                  {s.title}
                </button>
              </li>
            ))}
          </ol>

          <div className={styles.art}>
            <div className={styles.row} style={{ "--cols": cols } as CSSProperties}>
              {cur.cols.map((col, i) => (
                <Fragment key={i}>
                  {i > 0 && (
                    <span className={spof.wire} data-s={cur.wires?.[i - 1] ?? "go"} aria-hidden>
                      {cur.wires?.[i - 1] === "stop" ? "✕" : "→"}
                    </span>
                  )}
                  <div className={spof.stack}>
                    {col.map((b, j) => (
                      <Box key={j} b={b} />
                    ))}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>

          <dl className={`${frame.result} ${shared.strip}`} style={{ "--n": cur.facts.length } as CSSProperties} data-ready>
            {cur.facts.map((f) => (
              <div key={f.name} data-tone={f.bad ? "bad" : undefined}>
                <dt>{f.name}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <aside className={frame.panel} aria-label="What is happening" data-comic-panel="">
        <LinkToPanel over target='[aria-current="step"]' />
        <p className={frame.kicker}>{spec.heading}</p>
        <p className={frame.case}>{line}</p>
        <div aria-live="polite">
          <h2>{cur.title}</h2>
          <p>{cur.text}</p>
        </div>
        {done && (
          <section>
            <h3>{run.out.title}</h3>
            {run.out.why.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <p>
              <b>What it costs:</b> {run.out.cost}.
            </p>
          </section>
        )}
        <h3>In real systems</h3>
        <ul>
          {spec.tools.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

function Box({ b }: { b: StageBox }) {
  return (
    <div className={spof.box} data-s={b.s}>
      {b.tag && (
        <em className={spof.tag} data-bad={b.tone === "bad" || undefined} data-good={b.tone === "good" || undefined}>
          {b.tag}
        </em>
      )}
      <b>{b.name}</b>
      {b.note && <span>{b.note}</span>}
      {b.fill !== undefined && (
        <span className={spof.bar} data-hot={b.hot || undefined} aria-hidden>
          <i style={{ "--w": `${b.fill}%` } as CSSProperties} />
        </span>
      )}
    </div>
  );
}
