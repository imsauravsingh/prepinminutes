"use client";

import { JetBrains_Mono } from "next/font/google";
import { Pause, Play, RotateCcw, StepForward, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { LessonBar } from "@/components/lessons/LessonBar";
import { cameraAt, LAYOUTS } from "./layout";
import { buildMap, MapPlan, mapStory, type MapRun } from "./map";
import type { WorkflowMap } from "./mapTypes";
import { MapScene } from "./MapScene";
import { buildRun, storyOf } from "./run";
import { cameraTime, clamp, inOut, mix, UI } from "./timing";
import type { PartTarget, WorkflowLesson } from "./types";
import { WorkflowScene } from "./WorkflowScene";
import { PanelLink } from "./PanelLink";
import styles from "./PrepWorkflow.module.css";

const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-lesson-mono" });
/** What follows the last level: another part of the lesson, or its next step. */
export type After = { name: string; part?: boolean; go: () => void };
type Glide = { from: number; to: number; at: number; length: number };

/** What the player needs from either kind of lesson: its length, its status lines and its simulation. */
/** The node the latest trip stop has reached by time `t`. */
const latestStop = (run: MapRun, t: number) =>
  run.journeys
    .flatMap((j) => j.legs)
    .filter((l) => l.arrive <= t + 0.001)
    .sort((a, b) => a.arrive - b.arrive)
    .at(-1)
    ?.stop.at.split(".")[0];

const modelOf = (spec: WorkflowLesson | WorkflowMap) =>
  spec.kind === "workflow"
    ? { kind: spec.kind, spec, run: buildRun(spec) }
    : { kind: spec.kind, spec, run: buildMap(spec), wide: new MapPlan(spec, false), tall: new MapPlan(spec, true) };

/** PrepWorkflow: one running system explained at four zoom levels. See the PrepWorkflow section of lessons/README.md. */
export function PrepWorkflow({
  spec,
  before,
  after,
}: {
  spec: WorkflowLesson | WorkflowMap;
  /** Where Back leads from the first level, and Next from the last one. Without `after` the last level starts again. */
  before?: () => void;
  after?: After;
}) {
  const model = useMemo(() => modelOf(spec), [spec]);
  const { run } = model;
  const [now, setNow] = useState({ t: 0, z: 0 });
  const [level, setLevel] = useState(0);
  // A map may have fewer than four levels: then only those are walked.
  const views = spec.kind === "workflow-map" ? spec.views : undefined;
  const count = views ?? 4;
  const last = count - 1;
  const heading = spec.kind === "workflow-map" ? spec.heading : undefined;
  const [worker, setWorker] = useState(1);
  const [playing, setPlaying] = useState(false); // never plays by itself: Next steps, Play plays
  const [pinned, setPinned] = useState<number>();
  const [hovered, setHovered] = useState<number>();
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const root = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const clock = useRef({
    t: 0,
    z: 0,
    calm: false,
    seen: true,
    camera: undefined as Glide | undefined,
    skip: undefined as Glide | undefined,
  });
  const playingRef = useRef(playing);

  const story = useMemo(
    () => (model.kind === "workflow" ? storyOf(model.run, level < 2 ? worker : undefined) : mapStory(model.run, level)),
    [model, level, worker],
  );
  // The dotted line points at the part of the picture the story is at: set by hand (`talks`), or else the latest stop reached.
  const talk =
    model.kind === "workflow-map"
      ? (model.spec.talks?.findLast((x) => x.t <= now.t + 0.001 && (!x.show || (level >= x.show[0] && level <= x.show[1]))) ??
        (model.spec.talks ? undefined : { at: latestStop(model.run, now.t) }))
      : undefined;
  const said = story.findLast((s) => s.t <= now.t + 0.001) ?? story[0];

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  // One loop drives the clock and the camera, and redraws only when one of them moved.
  useEffect(() => {
    const c = clock.current;
    c.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(time) {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(64, Math.max(0, time - last)) / 1000;
      last = time;
      const before = { t: c.t, z: c.z };
      const glide = (g: Glide) => mix(g.from, g.to, inOut(clamp((time - g.at) / g.length)));
      if (c.skip) {
        c.t = glide(c.skip);
        if (time - c.skip.at >= c.skip.length) c.skip = undefined;
      } else if (playingRef.current && c.seen) {
        c.t += dt * UI.pace;
        if (c.t >= run.end) c.t = 0;
      }
      if (c.camera) {
        c.z = glide(c.camera);
        if (time - c.camera.at >= c.camera.length) c.camera = undefined;
      }
      if (c.t !== before.t || c.z !== before.z) setNow({ t: c.t, z: c.z });
    });
    return () => cancelAnimationFrame(frame);
  }, [run]);

  // Visitors who ask for less motion start paused and step through at their own pace.
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = requestAnimationFrame(() => setPlaying(false));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const el = stageRef.current!;
    const size = new ResizeObserver(() => setStage({ w: el.clientWidth, h: el.clientHeight }));
    const seen = new IntersectionObserver(([e]) => {
      clock.current.seen = e.isIntersecting;
    });
    size.observe(el);
    seen.observe(el);
    return () => {
      size.disconnect();
      seen.disconnect();
    };
  }, []);

  const go = useCallback(
    (to: number, focus?: number) => {
      const c = clock.current;
      const target = clamp(to, 0, last);
      if (focus !== undefined) setWorker(focus);
      setLevel(target);
      setPinned(undefined);
      setHovered(undefined);
      const far = Math.abs(target - c.z);
      if (far > 0.001) c.camera = { from: c.z, to: target, at: performance.now(), length: c.calm ? 1 : cameraTime(far) };
    },
    [last],
  );

  const step = () => {
    const c = clock.current;
    const from = c.skip?.to ?? c.t;
    const next = story.find((s) => s.t > from + 0.01);
    setPlaying(false);
    c.skip = { from: c.t, to: next?.t ?? run.end - 0.01, at: performance.now(), length: c.calm ? 1 : UI.step };
  };
  const replay = () => {
    clock.current.skip = undefined;
    clock.current.t = 0;
    setNow((n) => ({ ...n, t: 0 }));
    setPlaying(true);
  };

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || on.closest?.("input, textarea, select, [contenteditable]")) return;
      if (/^[1-4]$/.test(e.key)) go(Number(e.key) - 1);
      else if (e.key === "+" || e.key === "=") go(level - 1);
      else if (e.key === "-") go(level + 1);
      else if (e.key.toLowerCase() === "p") setPlaying((p) => !p);
      else if (e.key === "Escape") setPinned(undefined);
      // the arrows walk the levels, then lead on the way the bar's Back and Next do
      else if (e.key === "ArrowRight") {
        if (level < last) go(level + 1);
        else after?.go();
      } else if (e.key === "ArrowLeft") {
        if (level > 0) go(level - 1);
        else before?.();
      }
    };
    addEventListener("keydown", keys);
    return () => removeEventListener("keydown", keys);
  }, [go, level, last, after, before]);

  const slide = (x: number) => {
    const box = track.current!.getBoundingClientRect();
    const z = clamp((x - box.left) / box.width) * 3;
    clock.current.camera = undefined;
    clock.current.z = z;
    setNow((n) => ({ ...n, z }));
    setLevel(Math.round(z));
    setPinned(undefined);
  };

  const tallBelow = (model.kind === "workflow-map" && model.spec.tallBelow) || 660;
  const tall = stage.w > 0 && stage.w < tallBelow;
  const layout = tall ? LAYOUTS.tall : LAYOUTS.wide;
  const plan = model.kind === "workflow" ? undefined : tall ? model.tall : model.wide;
  const view = stage.w ? cameraAt(plan ? plan.views() : layout.views(worker), now.z, stage.w / stage.h) : undefined;
  const k = view ? stage.w / view.w : 1;
  // The dots are part of the world: they spread as the camera moves in, and a finer set fades in before they get sparse.
  const octave = Math.floor(Math.log2(k * 1.2));
  const dots = view && {
    "--dot": `${((40 * k) / 2 ** octave).toFixed(2)}px`,
    "--dot-x": `${(-view.x * k).toFixed(1)}px`,
    "--dot-y": `${(-view.y * k).toFixed(1)}px`,
  };
  const info = spec.levels[level];
  const shown = hovered ?? pinned;
  const lit = shown === undefined ? undefined : info.parts[shown]?.at;

  // The lesson's shared bar, on top of the picture's card: the levels on the left, the playback on the right.
  const nextName = (name: string, short: string) => (
    <span className={styles.nextName}>
      Next: <b className={styles.long}>{name}</b>
      <b className={styles.short}>{short}</b>
    </span>
  );
  const controls = (
    <LessonBar
      back={{ onClick: () => (level > 0 ? go(level - 1) : before?.()), disabled: level === 0 && !before }}
      next={
        level < last
          ? { label: nextName(spec.levels[level + 1].name, spec.levels[level + 1].short), onClick: () => go(level + 1) }
          : after
            ? { label: `${after.part ? "Next part" : "Next"}: ${after.name}`, onClick: after.go }
            : { label: "Start again", onClick: () => go(0) }
      }
    >
      <button type="button" title="Play" disabled={playing} onClick={() => setPlaying((p) => !p)}>
        <Play size={14} />
        <span>Play</span>
      </button>
      <button type="button" title="Pause" disabled={!playing} onClick={() => setPlaying((p) => !p)}>
        <Pause size={14} />
        <span>Pause</span>
      </button>
      <button type="button" title="Replay from the start" onClick={replay}>
        <RotateCcw size={14} />
        <span>Replay</span>
      </button>
      {!playing && (
        <button type="button" title="Move to the next event" onClick={step}>
          <StepForward size={14} />
          <span>Step</span>
        </button>
      )}
      <div className={styles.zoom} hidden={!!views}>
        <button
          type="button"
          aria-label={`Zoom in, toward ${spec.levels[0].name.toLowerCase()}`}
          disabled={level === 0}
          onClick={() => go(level - 1)}
        >
          <ZoomIn size={16} />
        </button>
        <div
          className={styles.slider}
          role="slider"
          tabIndex={0}
          aria-label="Zoom level"
          aria-valuemin={1}
          aria-valuemax={4}
          aria-valuenow={level + 1}
          aria-valuetext={`${info.name}, level ${level + 1} of 4`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            slide(e.clientX);
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && slide(e.clientX)}
          onPointerUp={() => go(level)}
          onPointerCancel={() => go(level)}
          onKeyDown={(e) => {
            const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
            if (!by) return;
            e.preventDefault();
            e.stopPropagation();
            go(level + by);
          }}
        >
          <div ref={track} style={{ "--at": `${(now.z / 3) * 100}%` } as CSSProperties}>
            {[0, 1, 2, 3].map((i) => (
              <i key={i} style={{ left: `${(i / 3) * 100}%` }} />
            ))}
            <span />
          </div>
        </div>
        <button
          type="button"
          aria-label={`Zoom out, toward ${spec.levels[3].name.toLowerCase()}`}
          disabled={level === 3}
          onClick={() => go(level + 1)}
        >
          <ZoomOut size={16} />
        </button>
      </div>
    </LessonBar>
  );

  return (
    <div
      className={`${styles.root} ${mono.variable}`}
      data-bubble-host=""
      style={{ position: "relative" }}
      ref={root}
      // Space presses the focused button here; a lesson page would otherwise use it to pause.
      onKeyDown={(e) => e.key === " " && (e.target as HTMLElement).closest("button") && e.stopPropagation()}
    >
      <div className={styles.tabs} role="tablist" aria-label={spec.title} hidden={count === 1}>
        {spec.levels.slice(0, count).map((l, i) => (
          <button
            key={l.name}
            type="button"
            role="tab"
            id={`wf-tab-${i}`}
            aria-selected={level === i}
            aria-controls="wf-panel"
            tabIndex={level === i ? 0 : -1}
            style={{ "--fill": i === 0 ? 1 : clamp(now.z - i + 1) } as CSSProperties}
            onClick={() => go(i)}
            onKeyDown={(e) => {
              const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1;
              if (to < 0 || to > last) return;
              e.stopPropagation();
              go(to);
              document.getElementById(`wf-tab-${to}`)?.focus();
            }}
          >
            <span className={styles.tabTop}>
              0{i + 1} <i>{l.adds}</i>
            </span>
            <b className={styles.long}>{l.name}</b>
            <b className={styles.short}>{l.short}</b>
          </button>
        ))}
      </div>

      <div className={styles.main}>
        <div className={styles.card}>
          {controls}
          <div className={styles.stage} ref={stageRef} data-fit={tallBelow !== 660 ? (tall ? "tall" : "wide") : undefined} style={dots as CSSProperties}>
            {view && model.kind === "workflow-map" && (
              <MapScene map={model.spec} run={model.run} plan={plan!} t={now.t} z={now.z} view={view} stage={stage} part={lit} />
            )}
            {view && model.kind === "workflow" && (
              <WorkflowScene
                spec={model.spec}
                run={model.run}
                layout={layout}
                t={now.t}
                z={now.z}
                worker={worker}
                part={lit as PartTarget | undefined}
                stage={stage}
                onWorker={(i) => go(1, i)}
              />
            )}
          </div>
        </div>
        <div className={styles.status} data-playing={playing}>
          <span className={styles.beat} aria-hidden />
          <p key={said.t}>{said.text}</p>
          <small>Illustrative simulation</small>
        </div>
      </div>

      <PanelLink host={root.current} target={talk?.at ? `[data-map-node="${talk.at}"]` : undefined} />
      <div className={styles.panel} data-comic-panel="" role="tabpanel" id="wf-panel" aria-labelledby={count > 1 ? `wf-tab-${level}` : undefined}>
        <div key={level} className={styles.panelIn}>
          {heading && <p className={styles.heading}>{heading}</p>}
          {count > 1 && (
            <p className={styles.count}>
              0{level + 1} / 0{count}
            </p>
          )}
          <h2>{info.name}</h2>
          <p>{info.text}</p>
          {"notes" in info &&
            info.notes?.map((line) => (
              <p key={line} className={styles.note}>
                {line}
              </p>
            ))}
        </div>
        <div key={`parts-${level}`} className={styles.panelIn}>
          {"sections" in info &&
            info.sections?.map((part) => (
              <section key={part.title}>
                <h3 className={styles.section}>{part.title}</h3>
                {part.lines.map((line) => (
                  <p key={line} className={styles.line}>
                    {line}
                  </p>
                ))}
              </section>
            ))}
          {info.parts.length > 0 && (
            <>
              <h3>Parts</h3>
              <ul>
                {info.parts.map((p, i) => (
                  <li key={p.name}>
                    <button
                      type="button"
                      aria-pressed={pinned === i}
                      data-on={shown === i || undefined}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
                      onPointerLeave={() => setHovered(undefined)}
                      onClick={() => setPinned((x) => (x === i ? undefined : i))}
                    >
                      <b>{p.name}</b>
                      <span>{p.text}</span>
                      {"down" in p && p.down && (
                        <span className={styles.more}>
                          <strong>If slow or down:</strong> {p.down}
                        </span>
                      )}
                      {"tool" in p && p.tool && (
                        <span className={styles.more}>
                          <strong>Tool:</strong> {p.tool}
                        </span>
                      )}
                      {shown === i && p.watch && <em>{p.watch}</em>}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {count > 1 && <p className={styles.keys}>← → or 1 to 4 change the level, P pauses, Esc clears a part.</p>}
        </div>
      </div>
    </div>
  );
}
