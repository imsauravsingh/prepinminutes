"use client";

/*
 * LiveScene: the shared frame of a live, choose-and-watch scene. Choices on top, the scene's own picture, "who is waiting"
 * time bars, three result facts and a side panel, under the lesson's one button bar. CallWait, QueueWait, WebWait, TlsWait,
 * OrderWatch and OrderCount use it.
 */
import { JetBrains_Mono } from "next/font/google";
import { LinkToPanel } from "./PanelLink";
import { Hourglass, Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { LessonBar } from "@/components/lessons/LessonBar";
import type { After } from "./PrepWorkflow";
import type { Health, Message, Said, SceneRun } from "./sceneTypes";
import styles from "./LiveScene.module.css";

const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-lesson-mono" });
/** Simulated seconds per real second: slower while something is travelling, so each hop can be followed. */
const PACE = { hop: 0.25, wait: 0.7 };
/** The order the bar walks the cases in. The first one is shown when the scene opens. */
export const CASES: Health[] = ["slow", "ok", "down"];
export const sec = (n: number) => `${Math.max(0, n).toFixed(1)} s`;

/** The scene's clock. Nothing runs until the learner asks; with less motion it only moves by Step. */
export function useClock(run: SceneRun, pace: { hop: number; wait: number } = PACE) {
  const [t, setT] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(64, Math.max(0, now - last)) / 1000;
      last = now;
      setT((x) => Math.min(run.end, x + dt * (run.messages.some((m) => x >= m.start && x < m.end) ? pace.hop : pace.wait)));
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, run, pace.hop, pace.wait]);
  if (playing && t >= run.end) setPlaying(false);

  const start = useCallback(() => {
    setStarted(true);
    setT(0);
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return {
    t,
    started,
    playing,
    start,
    toggle: () => (!started || t >= run.end ? start() : setPlaying((p) => !p)),
    step: () => {
      setStarted(true);
      setPlaying(false);
      setT((x) => (started ? (run.beats.find((b) => b.t > x + 0.01)?.t ?? run.end) : 0));
    },
    seek: (to: number) => {
      setStarted(true);
      setPlaying(false);
      setT(to);
    },
  };
}
export type Clock = ReturnType<typeof useClock>;

export type Choice = { label: string; value: string; options: [string, string][]; set: (v: string) => void; off?: boolean };
export type Tone = "" | "wait" | "work" | "ok" | "bad";

/** One service of the picture, with what it is doing now. */
export function Actor({
  icon,
  name,
  state,
  tone,
  playing,
  children,
}: {
  icon: ReactNode;
  name: string;
  state: string;
  tone: Tone;
  playing: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={styles.actor} data-tone={tone || undefined}>
      <div className={styles.head}>
        {icon}
        <b>{name}</b>
      </div>
      <p className={styles.state}>
        {tone === "wait" && <Hourglass size={13} aria-hidden className={playing ? styles.turn : undefined} />}
        {state}
      </p>
      {children}
    </div>
  );
}

/** The line between two neighbours of the chain, with whatever is travelling on it now. */
export function Wire({ messages, a, clock }: { messages: Message[]; a: number; clock: Clock }) {
  return (
    <div className={styles.wire} aria-hidden>
      <i />
      {messages
        .filter((m) => clock.started && Math.min(m.from, m.to) === a && clock.t >= m.start && clock.t < m.end)
        .map((m) => {
          const p = (clock.t - m.start) / (m.end - m.start);
          const down = m.to > m.from;
          return (
            <span
              key={`${m.start}-${m.label}`}
              className={styles.packet}
              data-bad={m.bad || undefined}
              style={{ "--at": down ? p : 1 - p } as CSSProperties}
            >
              {down ? m.label : `↩ ${m.label}`}
            </span>
          );
        })}
    </div>
  );
}

export function LiveScene({
  run,
  clock,
  cases,
  at,
  onCase,
  before,
  after,
  choices,
  rows,
  marks,
  timer,
  timeTitle = "Who is waiting",
  legend,
  facts,
  heading,
  caseLine,
  idle,
  done,
  about,
  tools,
  children,
}: {
  run: SceneRun;
  clock: Clock;
  /** Names of the cases in `CASES` order, the open one, and how to open another. */
  cases: string[];
  at: number;
  onCase: (to: number) => void;
  before?: () => void;
  after?: After;
  choices: Choice[];
  /** Names of the time-bar rows that are used; `Span.row` points into them. */
  rows: string[];
  marks?: { row: number; t: number }[];
  /** The number over the time bars. */
  timer: { label: string; value: number };
  /** Heading over the time bars. */
  timeTitle?: string;
  legend: { wait: string; work: string; pause?: string };
  facts: { name: string; value: string; bad?: boolean }[];
  heading: string;
  caseLine: string;
  idle: Said;
  /** Shown in the panel once the run is over. */
  done: { title: string; lines: string[] }[];
  about: Said;
  tools: string[];
  /** The picture itself. */
  children: ReactNode;
}) {
  const { t, started, playing } = clock;
  const beat = started ? (run.beats.findLast((b) => b.t <= t + 0.001) ?? run.beats[0]) : idle;
  const back = at > 0 ? () => onCase(at - 1) : before;
  const last = at === cases.length - 1;
  const label = !last ? `Next: ${cases[at + 1]}` : after ? `${after.part ? "Next part" : "Next"}: ${after.name}` : "Start again";
  const forward = () => (!last ? onCase(at + 1) : after ? after.go() : onCase(0));
  const pct = (x: number) => `${(x / run.end) * 100}%`;

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || on.closest?.("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") forward();
      else if (e.key === "ArrowLeft") back?.();
      else if (e.key.toLowerCase() === "p" && started) clock.toggle();
    };
    addEventListener("keydown", keys);
    return () => removeEventListener("keydown", keys);
  });

  return (
    <div
      className={`${styles.root} ${mono.variable}`}
      data-bubble-host=""
      // Space presses the focused button here; a lesson page would otherwise use it to pause.
      onKeyDown={(e) => e.key === " " && (e.target as HTMLElement).closest("button") && e.stopPropagation()}
    >
      <div className={styles.main}>
        <div className={styles.card}>
          <LessonBar back={{ onClick: () => back?.(), disabled: !back }} next={{ label, onClick: forward }}>
            <button type="button" title="Play" disabled={playing} onClick={clock.toggle}>
              <Play size={14} />
              <span>Play</span>
            </button>
            <button type="button" title="Pause" disabled={!playing} onClick={clock.toggle}>
              <Pause size={14} />
              <span>Pause</span>
            </button>
            <button type="button" title="Replay from the start" onClick={clock.start}>
              <RotateCcw size={14} />
              <span>Replay</span>
            </button>
            {!playing && (
              <button type="button" title="Move to the next event" onClick={clock.step}>
                <StepForward size={14} />
                <span>Step</span>
              </button>
            )}
          </LessonBar>

          <div className={styles.choices}>
            {choices.map((c) => (
              <fieldset key={c.label} className={styles.choice} disabled={c.off}>
                <legend>{c.label}</legend>
                <div>
                  {c.options.map(([value, name]) => (
                    <button key={value} type="button" aria-pressed={c.value === value} onClick={() => c.set(value)}>
                      {name}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          {children}

          <div className={styles.time}>
            <div className={styles.timeHead}>
              <h4>{timeTitle}</h4>
              <p>
                {timer.label} <b>{sec(timer.value)}</b>
              </p>
            </div>
            <div className={styles.rows}>
              {rows.map((name, row) => (
                <div key={name} className={styles.row}>
                  <span>{name}</span>
                  <div className={styles.track}>
                    {run.spans
                      .filter((s) => s.row === row && started && t > s.from)
                      .map((s) => (
                        <i
                          key={`${s.from}-${s.kind}`}
                          data-kind={s.kind}
                          data-bad={(s.bad && t >= s.to) || (s.bad && s.kind === "work") || undefined}
                          style={{ left: pct(s.from), width: pct(Math.min(t, s.to) - s.from) }}
                        />
                      ))}
                    {marks
                      ?.filter((m) => m.row === row && started && t >= m.t)
                      .map((m) => (
                        <em key={m.t} style={{ left: pct(m.t) }} />
                      ))}
                    {started && <b style={{ left: pct(t) }} />}
                  </div>
                </div>
              ))}
            </div>
            <input
              type="range"
              className={styles.scrub}
              min={0}
              max={run.end}
              step={0.1}
              value={started ? t : 0}
              aria-label="Move through time"
              aria-valuetext={`${sec(t)}. ${beat.title}`}
              onChange={(e) => clock.seek(Number(e.target.value))}
            />
            <p className={styles.legend}>
              <span data-kind="wait">{legend.wait}</span>
              <span data-kind="work">{legend.work}</span>
              {legend.pause && <span data-kind="pause">{legend.pause}</span>}
              <small>Drag to move through time. Illustrative timings.</small>
            </p>
          </div>

          <dl className={styles.result}>
            {facts.map((f) => (
              <div key={f.name} data-tone={f.bad ? "bad" : undefined}>
                <dt>{f.name}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <aside className={styles.panel} aria-label="What is happening" data-comic-panel="">
        <LinkToPanel over target='[aria-current="step"]' />
        <p className={styles.kicker}>{heading}</p>
        <p className={styles.case}>{caseLine}</p>
        <div aria-live="polite">
          <h2>{beat.title}</h2>
          <p>{beat.text}</p>
        </div>
        {(started && t >= run.end - 0.01 ? done : [{ title: about.title, lines: [about.text] }]).map((part) => (
          <section key={part.title}>
            <h3>{part.title}</h3>
            {part.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </section>
        ))}
        <h3>In real systems</h3>
        <ul>
          {tools.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
