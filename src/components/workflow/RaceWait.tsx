"use client";

/*
 * RaceWait: the same job done two ways, side by side. Numbered moments stand in the same column in both lanes (on a phone:
 * in the same row), and the story plays through them one message at a time.
 */
import { JetBrains_Mono } from "next/font/google";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { LessonBar } from "@/components/lessons/LessonBar";
import type { RaceWaitSpec } from "./mapTypes";
import type { After } from "./PrepWorkflow";
import frame from "./LiveScene.module.css";
import styles from "./RaceWait.module.css";
import { ClientBubble } from "./ClientBubble";
import { LinkToPanel } from "./PanelLink";

const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["700"], variable: "--font-lesson-mono" });
/** Real seconds between two messages. */
const BEAT = 1.1;
/** A measurement is read, not watched: its moment stays longer. */
const READ = 2.6;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function RaceWait({ spec, before, after }: { spec: RaceWaitSpec; before?: () => void; after?: After }) {
  // A moment takes one beat per message, then one for its sentence. `ends[i]` is the beat count once moment i is complete.
  const ends = useMemo(() => {
    let n = 0;
    return spec.steps.map((s) => (n += Math.max(...s.lanes.map((l) => Math.max(l.lines.length, l.facts?.length ?? 0))) + 1));
  }, [spec]);
  const total = ends[ends.length - 1];
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const at = Math.max(
    0,
    ends.findIndex((end) => t <= end),
  );
  const last = at === spec.steps.length - 1;

  const replay = useCallback(() => {
    setT(0);
    setPlaying(!calm());
  }, []);
  // Opens on the first moment; with less motion the whole picture is there from the start.
  useEffect(() => {
    const first = requestAnimationFrame(() => {
      if (calm()) setT(total);
      else setT(ends[0]); // never plays by itself: Next steps, Play plays
    });
    return () => cancelAnimationFrame(first);
  }, [total, spec.manual, ends]);
  useEffect(() => {
    if (!playing) return;
    const next = setTimeout(
      () => {
        setT(Math.min(total, t + 1));
        if (t + 1 >= total) setPlaying(false);
      },
      (t === 0 ? 0.5 : spec.steps[at].lanes[0].meter ? READ : BEAT) * 1000,
    );
    return () => clearTimeout(next);
  }, [playing, t, total, at, spec]);

  const open = (step: number) => {
    setPlaying(false);
    setT(ends[step]);
  };
  const toggle = () => (t >= total ? replay() : setPlaying((p) => !p));
  const step = () => {
    setPlaying(false);
    setT((x) => (x >= total ? 1 : x + 1));
  };
  const back = at > 0 ? () => open(at - 1) : before;
  const forward = () => (!last ? open(at + 1) : after ? after.go() : replay());
  const label = !last
    ? `Next: ${at + 2}. ${spec.steps[at + 1].name}`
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

  const place = (s: number, l = 0) => ({ "--s": s, "--l": l }) as CSSProperties;

  return (
    <div
      className={`${frame.root} ${mono.variable}`}
      data-bubble-host=""
      style={{ position: "relative" }}
      // Space presses the focused button here; a lesson page would otherwise use it to pause.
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
            <button type="button" title="Replay from the start" onClick={replay}>
              <RotateCcw size={14} />
              <span>Replay</span>
            </button>
            {!playing && (
              <button type="button" title="Show the next message" onClick={step}>
                <StepForward size={14} />
                <span>Step</span>
              </button>
            )}
          </LessonBar>

          <h3 className={styles.title}>{spec.title}</h3>

          <div className={styles.grid} data-lanes={spec.lanes.length}>
            {spec.lanes.map((lane, l) => (
              <p key={lane.name} className={styles.lane} data-lane={l} style={place(0, l)}>
                <b>{lane.name}</b> <span>{lane.what}</span>
              </p>
            ))}
            {spec.steps.map((moment, s) => {
              const from = s === 0 ? 0 : ends[s - 1];
              const now = t > 0 && s === at;
              return [
                <button
                  key={moment.name}
                  type="button"
                  className={styles.step}
                  style={place(s)}
                  data-step={s}
                  aria-current={now ? "step" : undefined}
                  data-differs={moment.differs ? true : undefined}
                  onClick={() => open(s)}
                >
                  <i>{s + 1}</i>
                  <span>
                    {moment.name}
                    {moment.differs && <small>{moment.differs}</small>}
                  </span>
                </button>,
                ...moment.lanes.map((cell, l) => {
                  const shown = (beat: number) => (t > from + beat ? true : undefined);
                  const after = Math.max(cell.lines.length, cell.facts?.length ?? 0);
                  return (
                    <div
                      key={`${moment.name}-${l}`}
                      className={styles.cell}
                      style={place(s, l)}
                      data-lane={l}
                      data-now={now || undefined}
                      role="group"
                      aria-label={`${spec.lanes[l].name}, ${s + 1} ${moment.name}`}
                    >
                      <p className={styles.tag}>{spec.lanes[l].name}</p>
                      {!cell.gets && !cell.meter && !cell.facts && (
                        <p className={styles.ends} aria-hidden>
                          <span>Sender</span>
                          <span>Receiver</span>
                        </p>
                      )}
                      {cell.lines.map((line, i) => (
                        <p
                          key={line.text}
                          className={styles.message}
                          data-way={line.way}
                          data-lost={line.lost || undefined}
                          data-on={shown(i)}
                        >
                          <span>
                            {line.text}
                            {line.lost && <b> lost</b>}
                          </span>
                          <i aria-hidden />
                        </p>
                      ))}
                      {cell.facts?.map((f, i) => (
                        <p key={f.head} className={styles.fact} data-tone={f.tone} data-on={shown(i)}>
                          <b>{f.head}</b>
                          {f.text}
                        </p>
                      ))}
                      {cell.none && (
                        <p className={styles.none} data-on={shown(cell.lines.length)}>
                          {cell.none}
                        </p>
                      )}
                      {cell.meter && <Meter {...cell.meter} on={shown(0)} />}
                      {cell.gets && (
                        <div className={styles.gets} data-on={shown(0)}>
                          <p>The app gets</p>
                          <ol>
                            {cell.gets.map((n, i) => (
                              <li key={i} data-gap={!n || undefined}>
                                {n || "✕"}
                              </li>
                            ))}
                          </ol>
                          {cell.time && (
                            <>
                              <p>
                                Time taken: <b>{cell.time.word}</b>
                              </p>
                              <div className={styles.time}>
                                <i style={{ width: `${cell.time.share * 100}%` }} />
                              </div>
                            </>
                          )}
                        </div>
                      )}
                      <p className={styles.say} data-on={shown(after)}>
                        {cell.say}
                      </p>
                    </div>
                  );
                }),
              ];
            })}
          </div>
          <p className={styles.note}>Tap a number to jump to that moment. Timings are illustrative.</p>
        </div>
      </div>

      <aside className={frame.panel} aria-label={`${spec.lanes.map((l) => l.name).join(" and ")} compared`} data-comic-panel="">
        {!spec.steps[at]?.bubble && <LinkToPanel over target={`[data-step="${at}"]`} />}
        <ClientBubble who={spec.steps[at]?.bubble?.title} parts={spec.steps[at]?.bubble?.parts} over target={`[data-step="${at}"]`} />
        {spec.sections.map((part) => (
          <section key={part.title}>
            <h3>{part.title}</h3>
            {part.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </section>
        ))}
      </aside>
    </div>
  );
}

/** A stopwatch (one job) or a tally counter (many jobs), with the number in words beside it. */
function Meter({ kind, value, unit, share, note, on }: NonNullable<RaceWaitSpec["steps"][number]["lanes"][number]["meter"]> & { on?: true }) {
  return (
    <div className={styles.meter} data-kind={kind} data-on={on}>
      {kind === "watch" ? (
        <span className={styles.dial} style={{ "--share": share } as CSSProperties} aria-hidden>
          <i />
        </span>
      ) : (
        <span className={styles.tally} aria-hidden>
          {String(value).padStart(2, "0")}
        </span>
      )}
      <p className={styles.value}>
        <b>{value}</b> {unit}
      </p>
      <p className={styles.sub}>{note}</p>
    </div>
  );
}
