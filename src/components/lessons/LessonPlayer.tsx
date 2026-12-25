"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { JetBrains_Mono } from "next/font/google";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  Gauge,
  HeartPulse,
  Lightbulb,
  Maximize2,
  Minimize2,
  Pause,
  Sparkles,
  Play,
  RotateCcw,
  Server,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react";
import { LessonScene } from "./scene";
import { TryIt } from "./TryIt";
import { PrepExplain, PrepExplainOverview } from "./PrepExplain";
import { SimulationWalkthrough } from "./SimulationWalkthrough";
import { PrepDB } from "@/components/database/PrepDB";
import { PrepDBGuide } from "@/components/database/PrepDBGuide";
import { PrepCompare } from "./PrepCompare";
import { ExchangeView } from "./ExchangeView";
import { Board } from "./Board";
import { subStepsOf } from "./subSteps";
import { PanelLink } from "@/components/workflow/PanelLink";
import { sanitizeLessonHtml } from "./sanitizeHtml";
import { LessonBar } from "./LessonBar";
import { firstIds } from "./reveal";
import { PrepSim } from "@/components/sim/PrepSim";
import { StepPicture } from "@/components/workflow/StepPicture";import { useLessonConfig } from "./useLessonConfig";
import type { Lesson, LessonStep } from "./types";
import styles from "./LessonPlayer.module.css";

const NOTE_ICONS: Record<string, LucideIcon> = { tip: Lightbulb, insight: Sparkles, warn: AlertTriangle, next: ArrowRight };

/** A metric with a real number: "?" and "—" mean the step has none. */
const hasValue = (metric?: [string, string?]) => !!metric && metric[0] !== "?" && metric[0] !== "—";

/** "+ text" added, "~ text" changed, "− text" / "- text" removed; plain text counts as added. */
function changeRow(c: string): { kind: "add" | "mod" | "del"; text: string } {
  const m = c.match(/^([+~\-−])\s+(.*)$/);
  if (!m) return { kind: "add", text: c };
  return { kind: m[1] === "+" ? "add" : m[1] === "~" ? "mod" : "del", text: m[2] };
}

const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-lesson-mono" });

const METRIC_ICONS: Record<string, LucideIcon> = {
  users: Users,
  activity: Activity,
  timer: Timer,
  alert: AlertTriangle,
  heart: HeartPulse,
  server: Server,
  gauge: Gauge,
};

/** Legend swatches drawn the same way the scene draws its dots. */
function Dot({ kind }: { kind: "request" | "heavy" | "health" | "fail" }) {
  return (
    <svg width="14" height="14" viewBox="-7 -7 14 14" aria-hidden>
      {kind === "heavy" && <rect x={-5} y={-5} width={10} height={10} rx={2} fill="#e8804a" stroke="#2a2622" strokeWidth={1.3} />}
      {kind === "health" && <circle r={4.5} fill="#f6fbf1" stroke="#4f9b48" strokeWidth={2.2} />}
      {kind === "request" && <circle r={5} fill="#efa45f" stroke="#2a2622" strokeWidth={1.3} />}
      {kind === "fail" && (
        <>
          <circle r={5.6} fill="#dd4f44" stroke="#2a2622" strokeWidth={1.2} />
          <path d="M-2.4 -2.4L2.4 2.4M2.4 -2.4L-2.4 2.4" stroke="#fff" strokeWidth={1.5} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

interface LessonPlayerProps {
  lesson: Lesson;
  crumb?: string;
  /** Shown on the last step, e.g. to open the interview. */
  onFinish?: () => void;
  finishLabel?: string;
  /** When true, render `completeContent` directly inside the diagram stage instead of replacing the lesson UI. */
  completed?: boolean;
  completeContent?: ReactNode;
  onDismissComplete?: () => void;
}

export function LessonPlayer({
  lesson,
  crumb,
  onFinish,
  finishLabel = "Start the interview",
  completed = false,
  completeContent,
  onDismissComplete,
}: LessonPlayerProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // The figures box floats over the diagram's top-left corner. The diagram is moved down by the box's height, so a title or
  // caption in that corner is never covered.
  const metricsWatch = useRef<ResizeObserver | null>(null);
  const fitMetrics = useCallback((el: HTMLDListElement | null) => {
    metricsWatch.current?.disconnect();
    const stage = el?.parentElement ?? stageRef.current;
    if (!stage) return;
    if (!el) return void stage.style.removeProperty("--metrics-h");
    const set = () => stage.style.setProperty("--metrics-h", `${Math.ceil(el.offsetHeight) + 14}px`);
    set();
    metricsWatch.current = new ResizeObserver(set);
    metricsWatch.current.observe(el);
  }, []);
  const rootRef = useRef<HTMLDivElement>(null);
  const [rootEl, setRootEl] = useState<HTMLDivElement | null>(null);
  const [isFull, setIsFull] = useState(false);
  const sceneRef = useRef<LessonScene | null>(null);
  const [cur, setCur] = useState(0);
  /** Intro points shown one by one before the drill: index of the one on screen. */
  const [introPanel, setIntroPanel] = useState(0);
  const [prev, setPrev] = useState(0);
  const [paused, setPaused] = useState(true); // never plays by itself: Next steps, Play plays
  const [walkthroughSpeed, setWalkthroughSpeed] = useState(1);
  const [simRun, setSimRun] = useState(0);
  const [flowOpen, setFlowOpen] = useState(false);
  const total = lesson.steps.length;
  const cfg = useLessonConfig(lesson, cur, paused);
  // PrepFlow with Configuration: the authored step, or what the "Try it" settings make of it
  // Sub-steps: what is open inside the current step. A step that was never touched shows its starting state.
  const [subState, setSubState] = useState<{ step: number; opened: string[] } | null>(null);
  const lightLesson = true; // every lesson: white, bubble-style side panels, dotted line (see docs/LESSON-DESIGN-STANDARD.md)
  const subSteps = subStepsOf(lesson.steps[cur]);
  const opened = subState?.step === cur ? subState.opened : (subSteps?.initial ?? []);
  const setOpened = (ids: string[]) => setSubState({ step: cur, opened: ids });
  const reveal = subSteps ? { opened, setOpened } : undefined;
  const nextPoint = subSteps?.points.find((p) => !opened.includes(p.id));
  const canStepBack = !!subSteps && opened.length > subSteps.initial.length;
  const point = subSteps?.points.find((p) => p.id === opened[opened.length - 1]);
  // Board steps and tap targets over the diagram
  const focus = cfg.view.focus;
  const activeFocus = focus?.[Math.max(0, opened.length - 1)] ?? focus?.[0];
  const s: LessonStep = activeFocus
    ? {
        ...cfg.view,
        ...activeFocus.view,
        metrics: { ...cfg.view.metrics, ...activeFocus.view.metrics },
      }
    : cfg.view;
  const override = activeFocus ? s : cfg.override;
  // The block the panel is explaining (see LessonStep.explains): set on the step, else worked out from its data.
  const explained =
    s.explains ?? Object.keys(s.badges ?? {}).find((id) => s.show.includes(id)) ?? s.flows?.at(-1)?.to ?? s.show.at(-1);
  const sceneTarget = s.database
    ? '[data-kind="slab"][data-explained]'
    : explained && !s.board && !s.explain && !s.overview && !s.compare && !s.sim && !s.simChapters && !s.scene
      ? `[data-lesson-node="${explained}"]`
      : "[data-lesson-stage]"; // boards, cards, tables: the whole working area is the part being explained
  const showComplete = Boolean(completed && completeContent);
  const showTrafficControls = !showComplete && !s.board && !s.explain && !s.overview && !s.compare;
  // metrics flash when their value differs from what was on screen a moment ago
  const [shown, setShown] = useState(s.metrics);
  useEffect(() => {
    const id = window.setTimeout(() => setShown(s.metrics), 1600);
    return () => window.clearTimeout(id);
  }, [s.metrics]);

  useEffect(() => {
    if (!svgRef.current) return;
    const scene = new LessonScene(svgRef.current, lesson);
    sceneRef.current = scene;
    const m = window.location.hash.match(/step-(\d+)/);
    const start = m ? Math.min(total - 1, Math.max(0, parseInt(m[1], 10) - 1)) : 0;
    const shouldPlay = Boolean(lesson.steps[start]?.autoPlay);
    scene.paused = !shouldPlay;
    setPaused(!shouldPlay);
    setCur(start);
    return () => scene.destroy();
  }, [lesson, total]);

  const go = useCallback(
    (i: number, atEnd = false) => {
      if (completed) onDismissComplete?.();
      const n = Math.max(0, Math.min(total - 1, i));
      const target = subStepsOf(lesson.steps[n]);
      const shouldPlay = Boolean(lesson.steps[n]?.autoPlay);
      // arriving backwards shows the step fully opened, so Back retraces what Next did
      setSubState(target ? { step: n, opened: atEnd ? target.points.map((p) => p.id) : target.initial } : null);
      setFlowOpen(false);
      setPaused(!shouldPlay);
      if (sceneRef.current) sceneRef.current.paused = !shouldPlay;
      setPrev(cur);
      setCur(n);
      try {
        history.replaceState(null, "", `${window.location.pathname}${window.location.search}#step-${n + 1}`);
      } catch {
        /* ignore */
      }
    },
    [completed, cur, lesson, onDismissComplete, total],
  );

  const forward = () => {
    if (nextPoint) setOpened([...opened, nextPoint.id]);
    else go(cur + 1);
  };

  /** On the diagram screen after the intro points: Back returns to the last intro point. */
  const introPanels = cur === 0 && s.overview?.drill ? (s.overview.infographic?.panels.length ?? 0) : 0;
  const backToIntro = introPanels > 0 && introPanel >= introPanels && !canStepBack;

  const back = () => {
    if (completed) onDismissComplete?.();
    else if (backToIntro) setIntroPanel(introPanels - 1);
    else if (canStepBack) setOpened(opened.slice(0, -1));
    else go(cur - 1, true);
  };

  // a workflow overview uses the arrow keys for its own levels
  const ownArrows = cur === 0 && total > 1 && !!s.overview?.workflow;

  // one place draws the diagram: the step, plus any "Try it" changes
  useEffect(() => {
    if (sceneRef.current) sceneRef.current.paused = paused;
    sceneRef.current?.go(cur, override);
  }, [cur, override, lesson, paused]);

  const togglePause = useCallback(() => {
    setPaused((p) => {
      if (sceneRef.current) sceneRef.current.paused = !p;
      return !p;
    });
  }, []);

  // Replay also resets any pan or zoom the reader made
  const replay = useCallback(() => {
    sceneRef.current?.fitView();
    sceneRef.current?.replay(cur);
    setSubState(null);
    setSimRun((n) => n + 1);
  }, [cur]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && flowOpen) {
        setFlowOpen(false);
        return;
      }
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "ArrowRight" && !ownArrows) forward();
      else if (e.key === "ArrowLeft" && !ownArrows) back();
      else if (e.key.toLowerCase() === "r") replay();
      else if (e.key === " ") {
        e.preventDefault();
        togglePause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const fullscreen = () => {
    const root = rootRef.current;
    if (!root) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else root.requestFullscreen?.();
  };

  useEffect(() => {
    const onChange = () => setIsFull(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const next = lesson.steps[cur + 1];
  const isLast = cur === total - 1;
  const intro = cur === 0 && next ? s.overview : undefined;
  // Back and Next live in one bar on top of the content card (LessonBar), with the card's tools beside them.
  const finishing = !showComplete && isLast && !!onFinish && !nextPoint;
  const nextButton = showComplete
    ? {
        label: "Start again",
        onClick: () => {
          onDismissComplete?.();
          go(0);
        },
      }
    : {
        label: finishing
          ? finishLabel
          : nextPoint && subSteps
            ? `Next point (${opened.length + 1}/${subSteps.points.length})`
            : next
              ? `Next: ${next.short}`
              : "Start again",
        onClick: finishing ? onFinish! : () => (isLast && !nextPoint ? go(0) : forward()),
      };
  const backButton = showComplete
    ? { onClick: () => onDismissComplete?.(), disabled: false }
    : { onClick: back, disabled: cur === 0 && !canStepBack && !backToIntro };

  const stageTools = (
      <>
      {(s.simChapters || (s.database && s.database.plain?.query === undefined)) && (
        <div className={styles.walkthroughSpeed} role="group" aria-label="Walkthrough speed">
          {[0.5, 1, 2].map(rate => (
            <button type="button" key={rate} aria-pressed={walkthroughSpeed === rate}
              onKeyDown={event => { if (event.key === " ") event.stopPropagation(); }}
              onClick={() => setWalkthroughSpeed(rate)}>{rate}×</button>
          ))}
        </div>
      )}
      {showTrafficControls && (
        <button type="button" onClick={replay} aria-label="Replay this step (R)" title="Replay this step (R)">
          <RotateCcw size={14} />
          <span className={styles.btnText}>Replay</span>
        </button>
      )}
      {showTrafficControls && (
        <button
          type="button"
          onClick={togglePause}
          aria-label={paused ? "Play the traffic (Space)" : "Pause the traffic (Space)"}
          title={paused ? "Play the traffic (Space)" : "Pause the traffic (Space)"}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
          <span className={styles.btnText}>{paused ? "Play" : "Pause"}</span>
        </button>
      )}
      <button
        type="button"
        onClick={fullscreen}
        aria-label={isFull ? "Exit full screen" : "Show the lesson full screen"}
        title={isFull ? "Exit full screen" : "Full screen"}
      >
        {isFull ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        <span className={styles.btnText}>{isFull ? "Exit" : "Full screen"}</span>
      </button>
      </>
  );

  return (
    <div
      className={`${styles.root} ${mono.variable} ${intro ? styles.overviewPage : ""} ${lightLesson ? styles.lightLesson : ""}`}
      ref={(el) => {
        rootRef.current = el;
        setRootEl(el);
      }}
      data-bubble-host=""
    >
      {lightLesson && !showComplete && <PanelLink host={rootEl} target="[data-point-now]" fallback={sceneTarget} last={!!s.database} clear={s.database ? '[data-kind="slab"],[data-kind="app"],[data-kind="card"],[data-kind="callout"]' : undefined} />}
      <section className={`${styles.card} ${styles.sceneCard}`}>
        <div className={styles.head}>
          <div>
            {crumb && (
              <nav className={styles.crumb} aria-label="Breadcrumb">
                {[...crumb.split(" / "), lesson.title].map((part, k, all) => (
                  <span key={k} aria-current={k === all.length - 1 ? "page" : undefined}>
                    {k > 0 && <ChevronRight size={12} aria-hidden />}
                    {part}
                  </span>
                ))}
              </nav>
            )}
            <h1 className={styles.h1}>{lesson.title}</h1>
            <p className={styles.sub}>{lesson.subtitle}</p>
          </div>
          <div className={styles.chips}>
            <span className={styles.chip}>⏱ {lesson.minutes} min</span>
            <span className={`${styles.chip} ${styles.chipG}`}>{lesson.level}</span>
            <span className={`${styles.chip} ${styles.chipP}`}>{total} steps</span>
          </div>
        </div>

        {intro && (
          <>
            {!intro.workflow && !intro.drill && (
              <LessonBar back={{ onClick: back, disabled: true }} next={{ label: `Next: ${next.short}`, onClick: () => go(1) }} />
            )}
            <PrepExplainOverview
              overview={intro}
              introPanel={intro.drill && intro.infographic && introPanel < intro.infographic.panels.length ? introPanel : undefined}
              introBar={
                <LessonBar
                  back={{ onClick: () => setIntroPanel((n) => Math.max(0, n - 1)), disabled: introPanel === 0 }}
                  next={{
                    label: introPanel + 1 < (intro.infographic?.panels.length ?? 0) ? "Next" : "Next: client example",
                    onClick: () => setIntroPanel((n) => n + 1),
                  }}
                />
              }
              drill={
                intro.drill && (
                  <div className={styles.drill}>
                    <div
                      data-bubble-host
                      className={styles.drillBody}
                      // On phones the tables stack, so the box grows with them.
                      style={
                        {
                          "--tables": intro.drill.scenarios?.[0].frames[Math.max(0, opened.length - 1)]?.tables.length ?? 1,
                        } as CSSProperties
                      }
                    >
                      <div className={styles.drillMain}>
                        <LessonBar
                          back={backButton}
                          next={{
                            label: nextButton.label,
                            onClick: () => {
                              nextButton.onClick();
                              // This bar sits down a long page; the next step starts at the top.
                              if (!nextPoint) rootRef.current?.scrollIntoView({ block: "start" });
                            },
                          }}
                        />
                        <div className={styles.drillBox}>
                          {/* Always paused: only the reader moves it. */}
                          <PrepDB spec={intro.drill} paused speed={1} appearance="white" control={reveal} />
                        </div>
                      </div>
                      {intro.drill.plain?.stages && (
                        <PrepDBGuide
                          spec={intro.drill}
                          here={opened.length - 1}
                          step={cur + 1}
                          total={total}
                          tag={s.tag}
                        />
                      )}
                    </div>
                  </div>
                )
              }
              after={{
                name: next.short,
                go: () => {
                  go(1);
                  // This button sits halfway down a long page; the next step starts at the top.
                  rootRef.current?.scrollIntoView({ block: "start" });
                },
              }}
            />
          </>
        )}
        {/* A plain overview has no diagram card: the bar sits on the page instead. */}
        <div className={intro ? styles.plain : styles.topCard}>
          {!intro && (
            <LessonBar back={backButton} next={nextButton}>
              {stageTools}
            </LessonBar>
          )}
          <div
            data-lesson-stage=""
            className={`${styles.stage} ${!showComplete && (s.database || s.simChapters?.some((c) => c.sim.kind === "database")) ? styles.dbStage : ""} ${!showComplete && s.database?.plain?.compact ? styles.dbCompact : ""} ${showComplete || s.compare || (s.scene && (s.scene.kind === "interview-answer" || ("expand" in s.scene && s.scene.expand))) ? styles.autoStage : ""}`}
            ref={stageRef}
          >
            <svg
              aria-hidden={showComplete || ((s.explain || s.overview || s.compare || s.scene) && !s.sceneTab) ? true : undefined}
              style={
                showComplete ||
                (((s.overview && !intro) || s.scene || s.board || s.sim || s.simChapters || s.database || s.compare || s.explain) &&
                  s.show.length === 0)
                  ? { display: "none" }
                  : undefined
              }
              ref={svgRef}
              preserveAspectRatio="xMidYMid meet"
              aria-label="Animated diagram"
            />
            {showComplete ? (
              completeContent
            ) : (
            <>
            {/* Only the numbers this step has; no box when it has none. */}
            {lesson.metricsSpec.some((m) => hasValue(s.metrics[m.id])) && (
              <dl ref={fitMetrics} className={styles.metrics}>
                {lesson.metricsSpec.map((m) => {
                  if (!hasValue(s.metrics[m.id])) return null;
                  const [v, tone] = s.metrics[m.id];
                  const Icon = m.icon ? METRIC_ICONS[m.icon] : undefined;
                  const changed = (shown[m.id]?.[0] ?? "—") !== v;
                  return (
                    <div
                      key={changed ? `${m.id}-${v}` : m.id}
                      className={`${styles.metric} ${tone ? styles[tone] : ""} ${changed ? styles.flash : ""}`}
                    >
                      <dt>
                        {Icon && <Icon size={11} aria-hidden />}
                        {m.label}
                      </dt>
                      <dd key={v} className={changed ? styles.valueIn : undefined}>
                        {v}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            )}
            {s.overview && !intro && <PrepExplainOverview overview={s.overview} />}
            {s.compare && <PrepCompare key={cur} comparison={s.compare} control={reveal} promoted={Boolean(s.promoteCompare)} />}
            {s.exchanges ? (
              <ExchangeView key={cur} current={reveal ? (point?.id ?? "") : undefined} diagrams={s.exchanges} sceneLabel={s.sceneTab} activityLabel={s.board ? "Comparison table" : "Worked example"}>
                {s.explain && <PrepExplain cards={s.explain} control={reveal} />}
                {s.board && <Board board={s.board} reveal={reveal} />}
              </ExchangeView>
            ) : (
              <>
                {s.explain && <PrepExplain key={cur} cards={s.explain} control={reveal} />}
                {s.board && <Board key={cur} board={s.board} reveal={reveal} />}
              </>
            )}
            {s.database && <PrepDB key={`${cur}-${simRun}`} spec={s.database} paused={paused} speed={walkthroughSpeed} appearance="white" standalone control={reveal} />}
            {s.simChapters && <SimulationWalkthrough key={cur} chapters={s.simChapters} paused={paused} replay={simRun} speed={walkthroughSpeed} control={reveal} />}
            {s.scene && <StepPicture scene={s.scene} at={Math.max(0, opened.length - 1)} onPick={(idx) => setOpened(firstIds(idx + 1))} />}
            {s.sim && <PrepSim key={`${cur}-${simRun}`} sim={s.sim} paused={paused} control={reveal} />}
            {s.callout && (
              <div key={cur} className={`${styles.callout} ${styles[s.callout.pos || "br"]}`}>
                <h5>{s.callout.title}</h5>
                <ol>
                  {s.callout.items.map((t, k) => (
                    <li key={k} className={k === s.callout?.hot ? styles.hot : ""}>
                      {t}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {intro && <div className={styles.stageBtns}>{stageTools}</div>}
            </>
            )}
          </div>
        </div>

        {!showComplete && focus && activeFocus && (
          <div className={styles.focus}>
            <div role="radiogroup" aria-label="Pick one to see what it changes">
              {focus.map((f) => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={f.id === activeFocus.id}
                  key={f.id}
                  className={f.id === activeFocus.id ? styles.bActive : ""}
                  onClick={() => setOpened(firstIds(focus.indexOf(f) + 1))}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <p key={activeFocus.id}>{activeFocus.html ? activeFocus.title ?? activeFocus.label : activeFocus.text}</p>
          </div>
        )}
        <TryIt cfg={cfg} paused={paused} />

        {!lesson.noLegend &&
          intro?.tone !== "light" &&
          !s.board &&
          !s.sim &&
          !s.simChapters &&
          !s.database &&
          !s.compare &&
          !s.explain &&
          !s.scene &&
          !s.exchanges &&
          s.show.length > 0 && (
          <div className={styles.legend}>
            <span>
              <Dot kind="request" />
              request
            </span>
            <span>
              <Dot kind="heavy" />
              heavy request
            </span>
            <span>
              <Dot kind="health" />
              health check
            </span>
            <span>
              <Dot kind="fail" />
              failed request
            </span>
          </div>
        )}

        {!intro && <div className={styles.stepper}>
          <div className={styles.stepperHead}>
            <span>IN THIS LESSON</span>
            <span>
              Step {cur + 1} of {total}
            </span>
          </div>
          {/* The track runs from the centre of the first circle to the centre of the last: each circle sits
              mid-column, so the inset is half a column (50% / steps), whatever the step count. */}
          <ol style={{ "--steps": total } as CSSProperties}>
            <span
              className={styles.rail}
              style={{ width: total > 1 ? `calc((100% - 100% / ${total}) * ${cur / (total - 1)})` : 0 }}
              aria-hidden
            />
            {lesson.steps.map((st, k) => (
              <li key={k} className={`${showComplete || k < cur ? styles.done : k === cur ? styles.now : ""} ${styles["t_" + st.tag]}`}>
                <button type="button" onClick={() => go(k)} title={st.title}>
                  <span className={styles.dot}>{k + 1}</span>
                  <span className={styles.stepName}>{st.short}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>}
      </section>

      {!intro && <aside className={styles.side}>
        <div className={`${styles.card} ${styles.panel}`} data-comic-panel="">
          <div className={styles.panelTop}>
            <span>
              {showComplete ? `DONE · ${total} / ${total}` : `STEP ${cur + 1} / ${total}`}
            </span>
            <span className={`${styles.tag} ${showComplete ? styles.SOLUTION : styles[s.tag]}`}>
              {showComplete ? "COMPLETE" : s.tag}
            </span>
          </div>
          <div
            key={showComplete ? "complete" : cur}
            className={`${styles.textIn} ${styles.guideIn}`}
            style={{ "--slide": `${cur >= prev ? 16 : -16}px` } as CSSProperties}
          >
            {showComplete ? (
              <>
                <h2>Nice work — lesson complete!</h2>
                <p>
                  You walked through all <strong>{total} steps</strong> of <strong>{lesson.title}</strong>.
                  Your celebration and next suggested topics are right there in the diagram area.
                </p>
                <p>
                  Click <strong>Back</strong> to revisit the last step, click any circle in <strong>In this lesson</strong> below,
                  or pick one of the next topics on the left.
                </p>
              </>
            ) : ((s.scene && "promoteMoment" in s.scene && s.scene.promoteMoment) || (s.focus && s.promoteFocus) || (s.compare && s.promoteCompare)) && subSteps && point ? (
              <>
                <div className={styles.subDots} aria-hidden style={{ marginBottom: 10 }}>
                  {subSteps.points.map((p) => (
                    <i key={p.id} className={p.id === point.id ? styles.subAt : opened.includes(p.id) ? styles.subSeen : ""} />
                  ))}
                </div>
                <div key={point.id} className={styles.promotedWrap} aria-live="polite">
                  <p className={styles.promotedKicker}>
                    <span>
                      {(s.scene && "sectionLabel" in s.scene && s.scene.sectionLabel) || s.sectionLabel || s.short}
                    </span>
                    <span>
                      {opened.length} of {subSteps.points.length}
                    </span>
                  </p>
                  <h2 className={styles.promotedTitle}>{point.label}</h2>
                  {point.detail &&
                    (point.html ? (
                      <div className={styles.promotedBody} dangerouslySetInnerHTML={{ __html: sanitizeLessonHtml(point.detail) }} />
                    ) : (
                      <p>{point.detail}</p>
                    ))}
                </div>
              </>
            ) : (
              <>
                <h2>{s.title}</h2>
                {s.text.some((p) => p.includes("rp-")) ? (
                  <div className={styles.promotedBody}>
                    {s.text.map((p, k) => (
                      <div key={k} dangerouslySetInnerHTML={{ __html: sanitizeLessonHtml(p) }} />
                    ))}
                  </div>
                ) : (
                  s.text.map((p, k) => (
                    <p key={k} dangerouslySetInnerHTML={{ __html: sanitizeLessonHtml(p) }} />
                  ))
                )}
                {subSteps && (
                  <div className={styles.subPanel} aria-live="polite">
                    <h6>
                      IN THIS SECTION · {opened.length} of {subSteps.points.length}
                    </h6>
                    <div className={styles.subDots} aria-hidden>
                      {subSteps.points.map((p) => (
                        <i key={p.id} className={p.id === point?.id ? styles.subAt : opened.includes(p.id) ? styles.subSeen : ""} />
                      ))}
                    </div>
                    {point ? (
                      <>
                        <b>{point.label}</b>
                        {point.facts?.map(([name, value]) => (
                          <p key={name} className={styles.subFact}>
                            <span>{name}</span>
                            {value}
                          </p>
                        ))}
                        {point.detail &&
                          (point.html ? <div className={styles.subHtml} dangerouslySetInnerHTML={{ __html: sanitizeLessonHtml(point.detail) }} /> : <p>{point.detail}</p>)}
                        {point.code && (
                          <div className={styles.subCode}>
                            <small>{point.codeLabel}</small>
                            <pre>{point.code}</pre>
                          </div>
                        )}
                      </>
                    ) : (
                      <p>Press Next to go through them one at a time.</p>
                    )}
                  </div>
                )}
              </>
            )}
            {!showComplete && s.note && (
              <div className={`${styles.note} ${styles[s.note.type]}`}>
                {(() => {
                  const NoteIcon = NOTE_ICONS[s.note.type] || Lightbulb;
                  return <NoteIcon size={16} className={styles.noteIcon} aria-hidden />;
                })()}
                <div>
                  <small>{s.note.title}</small>
                  {s.note.text}
                </div>
              </div>
            )}
            {!showComplete && s.changed && (
              <div className={styles.changed}>
                <h6>WHAT CHANGED</h6>
                <ul>
                  {s.changed.map((c, k) => {
                    const row = changeRow(c);
                    return (
                      <li key={k} className={styles[row.kind]}>
                        {row.text}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
          {!showComplete && s.flowOverview && (
            <button type="button" className={styles.flowBtn} onClick={() => setFlowOpen(true)}>
              {s.flowOverview.buttonLabel ?? "View full flow"} →
            </button>
          )}
          <p className={styles.keys}>
            <kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause
          </p>
        </div>
        {flowOpen && s.flowOverview && (
          <div
            className={styles.flowScrim}
            role="dialog"
            aria-modal="true"
            aria-label={s.flowOverview.title}
            onClick={() => setFlowOpen(false)}
          >
            <div className={styles.flowModal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.flowModalHead}>
                <div>
                  <h3>{s.flowOverview.title}</h3>
                  {s.flowOverview.subtitle && <p>{s.flowOverview.subtitle}</p>}
                </div>
                <button type="button" className={styles.flowClose} onClick={() => setFlowOpen(false)}>
                  Close ✕
                </button>
              </div>
              {s.flowOverview.chain && s.flowOverview.chain.length > 0 && (
                <div className={styles.flowChain} aria-label="Flow order">
                  {s.flowOverview.chain.map((step, i) => (
                    <span key={`${step}-${i}`} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <span className={styles.flowChainNode}>{step}</span>
                      {i < s.flowOverview!.chain!.length - 1 && (
                        <span className={styles.flowChainArrow} aria-hidden>
                          →
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              )}
              <ol className={styles.flowList}>
                {s.flowOverview.items.map((item, idx) => (
                  <li key={item.label} className={styles.flowItem} data-tone={item.tone ?? "info"}>
                    <span className={styles.flowNum}>{idx + 1}</span>
                    <div>
                      <div className={styles.flowItemTitle}>
                        <span>{item.label}</span>
                        {item.badge && <span className={styles.flowBadge}>{item.badge}</span>}
                      </div>
                      <p>{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
        <div className={`${styles.card} ${styles.learn}`}>
          <h6>YOU&apos;LL LEARN</h6>
          <ul>
            {lesson.learn.map((t, k) => (
              <li key={k} className={showComplete || k < s.learned ? styles.ok : ""}>
                <i />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </aside>}
    </div>
  );
}
