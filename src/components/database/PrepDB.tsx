"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { usePosition, type Reveal } from "@/components/lessons/reveal";
import { Database, Focus, LockKeyhole, Maximize, Minus, Plus, RotateCcw, Scissors, SquareTerminal, Table2 } from "lucide-react";
import { prefersReduced } from "@/components/motion/engine";
import { orderedPage } from "./orderedPage";
import { buildScene, type Scene, type SceneNode } from "./scene";
import { DbStage } from "./stage";
import { TIME } from "./timing";
import type { DatabaseFrame, DatabaseLesson } from "./types";
import styles from "./PrepDB.module.css";

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function Cells({ node, head = false }: { node: SceneNode; head?: boolean }) {
  return (
    <>
      {(head ? node.columns! : node.cells!).map((cell, i) => (
        <span key={head ? i : `${i}-${cell}`} style={{ width: `${node.widths![i]}px` }}>
          {cell ?? "NULL"}
        </span>
      ))}
    </>
  );
}

function NodeBody({ node, white = false }: { node: SceneNode; white?: boolean }) {
  switch (node.kind) {
    case "zone":
      return <span>{node.text}</span>;
    case "slab":
      return (
        <>
          <div className={styles.slabHead}>
            {node.state === "session" ? (
              <SquareTerminal size={white ? 13 : 15} strokeWidth={white ? 1.75 : 2} />
            ) : node.zone === "result" || node.state === "result" ? (
              <Table2 size={white ? 13 : 15} strokeWidth={white ? 1.75 : 2} />
            ) : (
              <Database size={white ? 13 : 15} strokeWidth={white ? 1.75 : 2} />
            )}
            <b>{node.text}</b>
            {node.sub && <small>{node.sub}</small>}
          </div>
          <div className={styles.columns}>
            <Cells node={node} head />
          </div>
        </>
      );
    case "row":
      return <Cells node={node} />;
    case "cut":
      return (
        <b>
          <Scissors size={11} /> {node.text}
        </b>
      );
    case "app":
      return (
        <>
          <div className={styles.browser}>
            <i />
            <i />
            <i />
            <span>
              <LockKeyhole size={9} /> app/{slug(node.text!)}
            </span>
          </div>
          <b>{node.text}</b>
          <small>{node.sub}</small>
        </>
      );
    case "skeleton":
      return (
        <>
          <i />
          <i />
        </>
      );
    case "card":
      return (
        <>
          <b>{node.cells![0]}</b>
          <span>
            {node.cells![1]} <small>{node.columns![1]}</small>
          </span>
        </>
      );
    default:
      return <>{node.text}</>;
  }
}

/** Every node the scenario will ever need stays mounted; the stage hides the ones this frame does not use. */
function useNodes(scenes: Scene[], stage: number) {
  return useMemo(() => {
    const nodes = new Map<string, SceneNode>();
    for (const scene of scenes) for (const [id, node] of scene.nodes) if (!nodes.has(id)) nodes.set(id, node);
    for (let i = 0; i <= stage; i++) for (const [id, node] of scenes[i].nodes) nodes.set(id, node);
    return [...nodes.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
  }, [scenes, stage]);
}

function Canvas({
  frames,
  stage,
  motionKey,
  speed,
  replay,
  onEnd,
  onOpen,
  zoom,
  fitAll,
  white = false,
  pointTable,
  onReplay,
}: {
  zoom?: number;
  /** The camera always fits every table instead of following the changes. */
  fitAll?: boolean;
  frames: DatabaseFrame[];
  stage: number;
  /** Changes when the query changes without changing the step. */
  motionKey: string;
  speed: number;
  replay: number;
  onEnd: (ms: number) => void;
  onOpen: (frame: number) => void;
  white?: boolean;
  pointTable?: string;
  onReplay?: () => void;
}) {
  const view = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const links = useRef<SVGGElement>(null);
  const engine = useRef<DbStage | null>(null);
  const [size, setSize] = useState<{ stacked: boolean; tight: boolean } | null>(null);
  const [follow, setFollow] = useState<boolean | null>(null);
  const seen = useRef<{ key: string; replay: number; stacked: boolean } | null>(null);
  const stacked = size?.stacked ?? false;
  const scenes = useMemo(() => frames.map((_, i) => buildScene(frames, i, stacked)), [frames, stacked]);
  const dotted = [...new Set(scenes.flatMap((s) => s.dotted ?? []))];
  // A chain of tables is always read whole, so its camera fits everything instead of following.
  const following = follow ?? (!fitAll && !dotted.length && (size?.tight ?? false));
  const nodes = useNodes(scenes, stage);
  const pairs = [
    ...new Set(
      scenes.flatMap((s) => [...s.nodes.values()].filter((n) => n.zone === "result" && n.from).map((n) => `${n.from}>${n.id}`)),
    ),
  ];
  const wired = scenes.some((s) => s.nodes.has("packet"));

  useLayoutEffect(() => {
    engine.current = new DbStage(view.current!, world.current!, links.current!);
    // A new engine has an empty canvas, so the next effect must put the scene on it again.
    seen.current = null;
    return () => engine.current?.destroy();
  }, []);

  useLayoutEffect(() => {
    const el = view.current!;
    const read = () => {
      const tall = el.clientWidth < 560;
      const { w, h } = scenes[0].bounds;
      const fits = Math.min((el.clientWidth - 24) / w, (el.clientHeight - 20) / h);
      setSize((old) => {
        const next = { stacked: tall, tight: tall || fits < 0.68 };
        return old && old.stacked === next.stacked && old.tight === next.tight ? old : next;
      });
      engine.current?.aim(false);
    };
    const observer = new ResizeObserver(read);
    observer.observe(el);
    read();
    return () => observer.disconnect();
  }, [scenes]);

  useLayoutEffect(() => {
    const db = engine.current!;
    db.speed = speed;
  }, [speed]);

  useLayoutEffect(() => {
    const db = engine.current!;
    db.follow = following;
    db.maxFit = zoom ?? 1.2;
    db.aim(!!seen.current && !prefersReduced());
  }, [following, zoom]);

  useLayoutEffect(() => {
    const db = engine.current!;
    const last = seen.current;
    const key = `${motionKey}/${stage}`;
    seen.current = { key, replay, stacked };
    if (!last || last.stacked !== stacked || prefersReduced()) {
      db.show(scenes[stage]);
      onEnd(0);
      return;
    }
    if (last.replay !== replay)
      db.show(
        stage > 0
          ? scenes[stage - 1]
          : { ...scenes[0], nodes: new Map([...scenes[0].nodes].filter(([, n]) => n.kind !== "row" && n.kind !== "callout")) },
      );
    else if (last.key === key) return;
    onEnd(db.play(scenes[stage]));
  }, [scenes, stage, motionKey, replay, stacked, onEnd]);

  const grip = useRef<{ x: number; y: number } | null>(null);
  const move = (event: PointerEvent) => {
    if (!grip.current) return;
    engine.current?.drag(event.clientX - grip.current.x, event.clientY - grip.current.y);
    grip.current = { x: event.clientX, y: event.clientY };
  };
  return (
    <>
      <div className={styles.canvas}>
        <div
          ref={view}
          className={styles.view}
          aria-hidden
          onPointerDown={(event) => {
            // A row that opens something keeps its click: capturing the pointer would take it away.
            if (event.button !== 0 || (event.target as HTMLElement).closest("[data-opens]")) return;
            grip.current = { x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={move}
          onPointerUp={() => (grip.current = null)}
          onPointerCancel={() => (grip.current = null)}
          onDoubleClick={() => engine.current?.aim()}
        >
          <div ref={world} className={styles.world}>
            <svg className={styles.links} width="1" height="1">
              <g ref={links}>
                {wired && !stacked && <path data-wire className={styles.wire} d={`M60 18H${scenes[0].bounds.w - 60}`} />}
                {dotted.map((key) => (
                  <g key={key} data-dotted={key} className={styles.dotted}>
                    <path />
                  </g>
                ))}
                {pairs.map((pair) => (
                  <g key={pair} data-link={pair} data-state={scenes[stage].nodes.get(pair.split(">")[1])?.state}>
                    <path />
                    <circle r="3" />
                  </g>
                ))}
              </g>
            </svg>
            {nodes.map((node) => {
              const isPoint = Boolean(white && pointTable && node.kind === "slab" && node.text === pointTable);
              return (
                <div
                  key={node.id}
                  data-node={node.id}
                  data-kind={node.kind}
                  data-explained={node.kind === "slab" && node.text === (frames[stage]?.explains ?? frames[stage]?.tables.at(-1)?.name) ? "" : undefined}
                  data-point-now={isPoint ? "" : undefined}
                  data-point-over={isPoint ? "36" : undefined}
                  data-zone={node.zone}
                  data-state={node.state}
                  data-opens={node.opens}
                  onClick={node.opens === undefined ? undefined : () => onOpen(node.opens!)}
                  className={styles.node}
                  style={node.order === undefined ? undefined : ({ "--i": node.order } as React.CSSProperties)}
                >
                  <NodeBody node={node} white={white} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {!white && (
        <div className={styles.tools} role="group" aria-label="Diagram view">
          <button
            type="button"
            aria-pressed={following}
            title="Camera follows the changes"
            aria-label="Camera follows the changes"
            onClick={() => setFollow(!following)}
          >
            <Focus size={15} />
          </button>
          <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => engine.current?.zoom(1 / 1.25)}>
            <Minus size={15} />
          </button>
          <button type="button" title="Reset view" aria-label="Reset view" onClick={() => engine.current?.aim()}>
            <Maximize size={14} />
          </button>
          <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => engine.current?.zoom(1.25)}>
            <Plus size={15} />
          </button>
        </div>
      )}
    </>
  );
}

/** The same rows as real tables, for screen readers. */
function ReadableTables({ frame }: { frame: DatabaseFrame }) {
  const result = frame.delivery?.result ?? frame.delivery?.ranked;
  return (
    <div className={styles.srOnly}>
      {[...frame.tables, ...(result ? [result] : [])].map((table, t) => (
        <table key={t}>
          <caption>{table.name}</caption>
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th scope="col" key={column}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell, i) => (
                  <td key={i}>{cell ?? "NULL"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
}

export function PrepDB({
  spec,
  paused,
  speed,
  standalone = false,
  control,
  appearance = "default",
  hideControls = false,
  sqlWho,
  sqlTag,
  sqlTone,
  pointTable,
  zoom,
  fitAll,
}: {
  /** Lets the lesson's Back and Next move through the frames, scenario after scenario. */
  control?: Reveal;
  spec: DatabaseLesson;
  paused: boolean;
  speed: number;
  standalone?: boolean;
  /** Opt-in crisp white drafting-dot skin matching Step 2 open stages, with full-width highlighted SQL below the tables. */
  appearance?: "default" | "white";
  /** Hides PrepDB's own picker, caption and step strip when the host renders its own tabs and frame pills. */
  hideControls?: boolean;
  /** Optional labels shown in the SQL header bar (e.g., "T2 reads" / "Read Uncommitted"). */
  sqlWho?: string;
  sqlTag?: string;
  sqlTone?: "ok" | "warn" | "bad";
  /** Active table slab name to anchor PanelLink on when appearance="white". */
  pointTable?: string;
  /** Optional max zoom override. */
  zoom?: number;
  /** Optional fitAll override. */
  fitAll?: boolean;
}) {
  const [ascending, setAscending] = useState(false);
  const [offset, setOffset] = useState(0);
  const [replay, setReplay] = useState(0);
  const [inView, setInView] = useState(true);
  const root = useRef<HTMLElement>(null);
  const steps = useRef<HTMLElement>(null);
  const motionEnd = useRef(0);
  const onEnd = useCallback((ms: number) => {
    motionEnd.current = ms;
  }, []);
  const scenarios = useMemo(
    () => [...(spec.page ? [orderedPage(spec.page, ascending, offset)] : []), ...(spec.scenarios ?? [])],
    [spec, ascending, offset],
  );
  const [position, setPosition] = usePosition(control);
  const startOf = (index: number) => scenarios.slice(0, index).reduce((sum, s) => sum + s.frames.length, 0);
  let choice = 0;
  while (choice < scenarios.length - 1 && position >= startOf(choice + 1)) choice++;
  const scenario = scenarios[choice];
  const stage = Math.min(Math.max(0, position - startOf(choice)), Math.max(0, (scenario?.frames.length ?? 1) - 1));
  const setStage = (next: number) => setPosition(startOf(choice) + next);
  const setChoice = (next: number) => setPosition(startOf(next));
  const last = (scenario?.frames.length ?? 0) - 1;

  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!inView || paused || stage >= last || prefersReduced()) return;
    const timer = window.setTimeout(() => setStage(stage + 1), Math.max(TIME.step, motionEnd.current + TIME.read) / speed);
    return () => window.clearTimeout(timer);
  }, [choice, stage, ascending, offset, paused, speed, last, inView, replay]);
  useEffect(() => {
    // Keep the current step in sight inside its own strip, without scrolling the page.
    const strip = steps.current;
    const button = strip?.children[stage] as HTMLElement | undefined;
    if (strip && button)
      strip.scrollTo({
        left: button.offsetLeft - strip.clientWidth / 2 + button.clientWidth / 2,
        behavior: prefersReduced() ? "auto" : "smooth",
      });
  }, [stage, choice]);

  if (!scenario) return <p>No database scenario is configured.</p>;
  const frame = scenario.frames[stage];
  const following = scenarios[choice + 1];
  // A query that grows shows its new lines; a different statement is new from top to bottom.
  const previous = scenario.frames[stage - 1]?.sql.split("\n") ?? [];
  const known = new Set(previous[0] === frame.sql.split("\n")[0] ? previous : []);
  const white = appearance === "white";
  // In white mode highlight every executable (non-comment) SQL line that is new or the active statement.
  const isSqlActive = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return false;
    if (white) return !trimmed.startsWith("--");
    return stage > 0 && !known.has(line);
  };
  return (
    <section
      ref={root}
      className={styles.lab}
      data-standalone={standalone}
      data-appearance={white ? "white" : undefined}
      data-embedded={hideControls ? "true" : undefined}
      data-plain={spec.plain ? true : undefined}
      data-panel={spec.panel}
      aria-label={spec.title}
      onKeyDown={(event) => {
        if (event.key === " " && (event.target as HTMLElement).closest("button, select")) event.stopPropagation();
      }}
    >
      <div className={styles.layout}>
        {!hideControls && (
        <div className={styles.bar}>
          {scenarios.length > 1 ? (
            <label>
              <span>{spec.plain?.picker ?? "Scenario"}</span>
              <select
                value={choice}
                onChange={(event) => {
                  setChoice(Number(event.target.value));
                }}
              >
                {scenarios.map((s, i) => (
                  <option key={s.title} value={i}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            scenario.title && <strong>{scenario.title}</strong>
          )}
          {choice === 0 && spec.page && (
            <>
              <label>
                <span>Sort</span>
                <select value={ascending ? "ASC" : "DESC"} onChange={(event) => setAscending(event.target.value === "ASC")}>
                  <option value="DESC">Largest first</option>
                  <option value="ASC">Smallest first</option>
                </select>
              </label>
              <label>
                <span>Page</span>
                <select value={offset} onChange={(event) => setOffset(Number(event.target.value))}>
                  {Array.from({ length: Math.ceil(spec.page.rows.length / spec.page.pageSize) }, (_, i) => (
                    <option key={i} value={i * spec.page!.pageSize}>
                      {i + 1}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>
        )}
        <Canvas
          key={choice}
          frames={scenario.frames}
          stage={stage}
          motionKey={`${ascending}/${offset}`}
          speed={speed}
          replay={replay}
          onEnd={onEnd}
          onOpen={setStage}
          zoom={zoom ?? spec.plain?.zoom}
          fitAll={fitAll ?? spec.plain?.fitAll}
          white={white}
          pointTable={pointTable}
          onReplay={() => setReplay((r) => r + 1)}
        />
        {!spec.plain && (
          <div
            className={styles.sql}
            data-tone={sqlTone}
            style={{ "--lines": Math.max(2, ...scenario.frames.map((f) => f.sql.split("\n").length)) } as React.CSSProperties}
          >
            <div className={styles.sqlHead}>
              <small>{white ? `SQL running now${sqlWho ? ` · ${sqlWho}` : ""}` : "SQL"}</small>
              {white && sqlTag && <span className={styles.sqlTag} data-tone={sqlTone}>{sqlTag}</span>}
            </div>
            <pre>
              {frame.sql.split("\n").map((line, i) => {
                const trimmed = line.trim();
                const active = isSqlActive(line);
                const comment = white && trimmed.startsWith("--");
                return (
                  <code key={`${choice}-${stage}-${i}-${line}`} data-active={active} data-comment={comment || undefined}>
                    {line}
                  </code>
                );
              })}
            </pre>
          </div>
        )}
        {!hideControls && (
        <>
        <div className={styles.note}>
          <p aria-live="polite">
            <b>{frame.label}.</b> {frame.note}
          </p>
          <div className={styles.moves}>
            {!control && (
              <button type="button" disabled={stage === 0} onClick={() => setStage(stage - 1)}>
                ← Back
              </button>
            )}
            {!spec.plain && (
              <button
                type="button"
                aria-label="Replay this movement"
                title="Replay this movement"
                onClick={() => setReplay(replay + 1)}
              >
                <RotateCcw size={14} />
              </button>
            )}
            {!control && (
              <button
                type="button"
                data-main
                onClick={() => {
                  if (stage < last) return setStage(stage + 1);
                  // "Start again" replays this scenario, as before
                  setChoice(following ? choice + 1 : choice);
                }}
              >
                {stage < last
                  ? `Next: ${scenario.frames[stage + 1].label} →`
                  : following
                    ? `Next: ${following.title} →`
                    : "Start again"}
              </button>
            )}
          </div>
        </div>
        <nav ref={steps} aria-label={spec.plain?.events ?? "Database events"} className={styles.steps}>
          {scenario.frames.map((event, i) => (
            <button
              key={i}
              type="button"
              aria-current={stage === i ? "step" : undefined}
              data-done={i < stage}
              onClick={() => setStage(i)}
            >
              <i>{i + 1}</i> {event.label}
            </button>
          ))}
        </nav>
        </>
        )}
        <ReadableTables frame={frame} />
      </div>
    </section>
  );
}
