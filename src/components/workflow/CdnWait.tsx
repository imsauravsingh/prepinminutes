"use client";

/*
 * CdnWait: the CDN pictures. "compare" shows no CDN and a CDN side by side; the other topics are live tabs with choices.
 * Same controls and timing as SpofWait: the learner steps through the stages, or lets them play once.
 */
import { Check, Pause, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { LinkToPanel } from "./PanelLink";
import { LessonBar } from "@/components/lessons/LessonBar";
import type { After } from "./PrepWorkflow";
import { CdnArt } from "./CdnArt";
import { runCdn, cdnFacts, cdnScene, type CdnWaitSpec } from "./cdnRules";
import frame from "./LiveScene.module.css";
import shared from "./PromiseWait.module.css";
import styles from "./ScaleWait.module.css";
import extra from "./CdnWait.module.css";

const STAY = 2;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function CdnWait({ spec, before, after }: { spec: CdnWaitSpec; before?: () => void; after?: After }) {
  const [pick, setPick] = useState<Record<string, string>>(() => Object.fromEntries(spec.choices.map((c) => [c.id, c.start])));
  const run = useMemo(() => runCdn(spec, pick), [spec, pick]);
  const last = run.stages.length - 1;
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const at = Math.min(now, last);
  const stage = run.stages[at];
  const done = at === last;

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
    ? `Next: ${spec.say[run.stages[at + 1]].title}`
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

  const said = spec.say[stage];
  const out = spec.out[run.outcome];
  const facts = cdnFacts(spec, pick, stage);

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

          <ol className={shared.stages} style={{ "--n": run.stages.length } as CSSProperties} aria-label="Stages">
            {run.stages.map((id, i) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={i === at ? "step" : undefined}
                  data-done={i < at || undefined}
                  onClick={() => open(i)}
                >
                  <small>{i < at ? <Check size={12} aria-hidden /> : i + 1}</small>
                  {spec.say[id].title}
                </button>
              </li>
            ))}
          </ol>

          <div className={styles.art}>
            {spec.topic === "compare" ? (
              <div className={styles.pair}>
                <section aria-label="No CDN" data-split={spec.key?.includes(stage) || undefined}>
                  <h4>No CDN: always the origin</h4>
                  <CdnArt scene={cdnScene(spec, pick, stage, "none")} label="No CDN" />
                </section>
                <section aria-label="With a CDN" data-split={spec.key?.includes(stage) || undefined}>
                  <h4>
                    With a CDN: a copy nearby
                    {spec.key?.includes(stage) && <em className={extra.key}>Key moment</em>}
                  </h4>
                  <CdnArt scene={cdnScene(spec, pick, stage, "cdn")} label="With a CDN" />
                </section>
              </div>
            ) : (
              <div className={extra.solo} data-split={spec.key?.includes(stage) || undefined}>
                <CdnArt scene={cdnScene(spec, pick, stage)} />
              </div>
            )}
          </div>

          <dl className={`${frame.result} ${shared.strip}`} style={{ "--n": facts.length } as CSSProperties} data-ready>
            {facts.map((f) => (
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
        <p className={frame.case}>{run.caseLine}</p>
        <div aria-live="polite">
          <h2>{said.title}</h2>
          <p>{said.text}</p>
        </div>
        {done && (
          <section>
            <h3>{out.title}</h3>
            {out.why.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p>
              <b>What it costs:</b> {out.cost}.
            </p>
          </section>
        )}
        <h3>In real systems</h3>
        <ul>
          {spec.tools.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
