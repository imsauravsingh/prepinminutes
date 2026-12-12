import type { ReactNode } from "react";
import { arc, onLoop, viewAt, type Anchor, type Box, type Layout, type Path, type Pt } from "./layout";
import { gateRank, queueRank, workerAt, type Run, type Trip } from "./run";
import { clamp, inOut, mix, ramp, SIM } from "./timing";
import type { PartTarget, WorkflowLesson } from "./types";
import styles from "./PrepWorkflow.module.css";

const THIRD = 1 / 3;
const on = (z: number, from: number, to: number) => clamp((z - from) / (to - from));
const move = ([x, y]: Pt) => `translate(${x.toFixed(2)} ${y.toFixed(2)})`;

/**
 * One moment of the workflow: time t, seen from zoom z. It keeps no state of its own, so pausing, stepping,
 * replaying and zooming can never disagree with each other.
 */
export function WorkflowScene({
  spec,
  run,
  layout: L,
  t,
  z,
  worker: focus,
  part,
  stage,
  onWorker,
}: {
  spec: WorkflowLesson;
  run: Run;
  layout: Layout;
  t: number;
  z: number;
  worker: number;
  part?: PartTarget;
  stage: { w: number; h: number };
  onWorker: (k: number) => void;
}) {
  const view = viewAt(L, focus, z, stage.w / stage.h);
  /** World units per screen pixel: labels keep their size while the world zooms. */
  const u = view.w / stage.w;
  const near = 1 - on(z, 0.25, 0.6);
  const mid = on(z, 0.55, 0.95) * (1 - on(z, 1.05, 1.4));
  const far = on(z, 1.45, 1.9);
  const back = on(z, 2.25, 2.9);

  const text = (
    at: Anchor,
    value: ReactNode,
    o: number,
    { size = 12, line = 0, kind = "name" }: { size?: number; line?: number; kind?: string } = {},
  ) =>
    o > 0.01 && (
      <text x={at.x} y={at.y + line * u} textAnchor={at.a} fontSize={size * u} opacity={o} data-text={kind} strokeWidth={4 * u}>
        {value}
      </text>
    );
  const named = (at: Anchor, label: { name: string; note: string }, o: number, size = 12) => (
    <>
      {text(at, label.name, o, { size })}
      {text(at, label.note, o, { size: size - 0.5, line: size + 2, kind: "note" })}
    </>
  );
  const line = (path: Path, p: number, kind = "line") => p > 0.001 && <path d={path.d(0, p)} data-line={kind} />;
  const rect = ({ x, y, w, h }: Box, kind: string, r = 6, o = 1) => (
    <rect x={x} y={y} width={w} height={h} rx={r} data-box={kind} opacity={o} />
  );
  /** A card with the app's hard shadow. */
  const panel = (b: Box, o: number, kind = "panel") =>
    o > 0.01 && (
      <g opacity={o}>
        {rect({ ...b, x: b.x + 2.5 * u, y: b.y + 2.5 * u }, `${kind}-shadow`)}
        {rect(b, kind)}
      </g>
    );

  // ---- cards -----------------------------------------------------------------------------------------------
  const unit = Math.min(u, 1.25);
  const cardW = L.tall ? 68 : 76;
  const card = (trip: Trip) => {
    let at: Pt;
    let o = 1;
    let s = 1;
    const lane = L.workers[trip.worker];
    if (t < trip.pick + SIM.pick) {
      if (t < trip.queued) return null;
      const rank = queueRank(run, trip, t);
      if (rank > L.shown - 0.5) return null;
      const p = inOut(clamp((t - trip.pick) / SIM.pick));
      const slot = L.slot(rank);
      // Out of its slot first, then along the lane.
      const road = L.feed[trip.worker].at(clamp(p * 1.15 - 0.15));
      at = [mix(slot[0], road[0], clamp(p * 3)), mix(slot[1], road[1], clamp(p * 3))];
      o = Math.min(ramp(t, trip.queued, SIM.shift), clamp(L.shown - 0.5 - rank) * 2, 1 - clamp((p - 0.75) * 4));
      s = 1 - 0.35 * clamp((p - 0.6) * 2.5);
    } else if (t < trip.leave) return null;
    else if (t < trip.approved) {
      const p = inOut(clamp((t - trip.leave) / SIM.toGate));
      const slot = L.wait(gateRank(run, trip, t));
      // Straight to its own place in line, so it does not cross the cards already waiting.
      const [x, y] = lane.check;
      at = L.tall ? [mix(x, slot[0], inOut(p)), mix(y, slot[1], p)] : [mix(x, slot[0], p), mix(y, slot[1], inOut(p))];
      o = clamp(p * 6);
      s = mix(0.6, 1, clamp(p * 2));
    } else {
      const raw = (t - trip.approved) / SIM.ship;
      if (raw >= 1) return null;
      const p = inOut(raw);
      const from = L.wait(0);
      const through: Pt = [L.gate.x, L.gate.y];
      const end = L.ship.at(1);
      at =
        p < 0.5
          ? [mix(from[0], through[0], p * 2), mix(from[1], through[1], p * 2)]
          : [mix(through[0], end[0], p * 2 - 1), mix(through[1], end[1], p * 2 - 1)];
      s = mix(1, 0.4, p);
      o = 1 - clamp((p - 0.6) * 2.5);
    }
    // Close up, only the card leaving the focused box is part of the story.
    const closeUp =
      trip.worker === focus && t >= trip.leave ? on(z, 0.6, 0.95) * (1 - clamp((t - trip.leave) / SIM.toGate - 0.35)) : 0;
    const shown = o * Math.max(on(z, 1.35, 1.85), closeUp * (1 - on(z, 1.05, 1.35)));
    if (shown < 0.01) return null;
    if (!far && L.tall) at = [lane.check[0], lane.check[1] + 22 * u * clamp((t - trip.leave) / 0.4)];
    return (
      <g
        key={trip.id}
        transform={`${move(at)} scale(${(s * unit).toFixed(3)})`}
        opacity={shown}
        data-card={trip.alert ? "alert" : "task"}
      >
        <rect x={-cardW / 2} y={-10} width={cardW} height={20} rx={3} data-part="body" />
        <rect x={-cardW / 2} y={-10} width={4} height={20} rx={1.5} data-part="edge" />
        {trip.head > 0 && t > trip.pick && (
          <rect x={-cardW / 2 + 5} y={6.5} width={(cardW - 8) * trip.head} height={2} data-part="head" />
        )}
        <text x={-cardW / 2 + 9} y={3.8} fontSize={L.tall ? 10 : 10.5}>
          {trip.id}
        </text>
      </g>
    );
  };

  // ---- one worker ------------------------------------------------------------------------------------------
  const drawWorker = (k: number) => {
    const g = L.workers[k];
    const me = k === focus;
    const shown = me ? 1 : on(z, 1.15, 1.7);
    if (shown < 0.01) return null;
    const w = workerAt(run, k, t);
    const { loop } = g;
    const dot = Math.min(6.5 * u, loop.r * 0.14);
    const boxIn = me ? on(z, 0.12, 0.8) : 1;
    const doing = w.state === "working";
    const gap = 0.045;
    const name = w.trip ? w.trip.id : "";
    const steps = spec.loop.steps;
    const markSize = 11 * u;
    const status =
      w.state === "waiting"
        ? "passed"
        : !doing
          ? " "
          : w.failed > 0 || w.pass === 0
            ? `pass ${w.pass + 1}${w.failed > 0.4 ? " · not yet, go again" : ""}`
            : `pass ${w.pass + 1}`;
    const below = { x: loop.x, y: loop.y + loop.r + (L.tall ? 20 : 8), a: "middle" as const };
    return (
      <g key={k} opacity={shown} data-worker={k} data-alert={w.trip?.alert || undefined}>
        {boxIn > 0 && (
          <>
            <g opacity={clamp(boxIn * 1.4 - 0.4)}>{panel(g.box, 1, "worker")}</g>
            <path d={g.wall.d(0, boxIn)} data-line="wall" />
          </>
        )}
        {boxIn > 0.6 && (
          <g opacity={clamp((boxIn - 0.6) * 2.5)}>
            {g.tools.map(([x, y], i) => (
              <rect key={i} x={x - 6} y={y - 4} width={12} height={8} rx={2} data-port={doing && w.step === 1 ? "lit" : "tool"} />
            ))}
            <g data-memory={w.trip && w.trip.head > 0 && t < w.trip.start + 0.8 ? "lit" : "on"}>
              <rect x={g.memory[0] - 17} y={g.memory[1] - 6} width={34} height={12} rx={2.5} />
              <path d={`M${g.memory[0] - 6},${g.memory[1]}h12`} />
            </g>
            <g data-check={w.state === "waiting" ? "ok" : w.failed > 0.4 ? "bad" : "wait"}>
              <rect x={g.check[0] - 7} y={g.check[1] - 7} width={14} height={14} rx={2.5} />
              {w.state === "waiting" && <path d={`M${g.check[0] - 3.5},${g.check[1]}l2.6,2.6l4.6,-5.2`} />}
            </g>
            {rect({ ...g.track, y: g.track.y - 2, h: 4 }, "track", 2)}
            {w.progress > 0 && (
              <>
                {rect({ ...g.track, w: g.track.w * w.progress, y: g.track.y - 2, h: 4 }, "fill", 2)}
                {rect({ ...g.track, w: g.track.w * Math.min(w.progress, w.trip!.head), y: g.track.y - 2, h: 4 }, "head", 2)}
              </>
            )}
          </g>
        )}

        {/* the loop */}
        {w.trip && <path d={arc(loop, 0, w.trip.head * (t >= w.trip.start ? 1 : 0))} data-line="saved" />}
        {[0, 1, 2].map((i) => {
          const end = (i + 1) * THIRD - gap;
          const tip = onLoop(loop, end + 0.012);
          const size = Math.min(9 * u, loop.r * 0.17);
          return (
            <g key={i}>
              <path d={arc(loop, i * THIRD + gap, end)} data-line="loop" />
              <path
                d={`M0,${-size * 0.62}L${size},0L0,${size * 0.62}Z`}
                transform={`${move(tip)} rotate(${(end * 360).toFixed(1)}) translate(${-size * 0.7} 0)`}
                data-arrow=""
              />
            </g>
          );
        })}
        {doing &&
          [3, 2, 1].map((n) => {
            const rests = (w.turn * 3) % 1 < 0.02;
            return rests ? null : (
              <path
                key={n}
                d={arc(loop, Math.max(Math.floor(w.turn * 3 + 1e-6) / 3, w.turn - n * 0.035), w.turn)}
                data-line="tail"
                opacity={0.45 / n}
              />
            );
          })}
        <circle cx={loop.x} cy={loop.y} r={loop.r * 0.46} data-core="" />
        {near > 0.01 &&
          spec.loop.centre.split(" ").map((word, i, all) => (
            <g key={i}>
              {text({ x: loop.x, y: loop.y + (i - (all.length - 1) / 2) * 15 * u + 4 * u, a: "middle" }, word, near, {
                size: 13,
                kind: "core",
              })}
            </g>
          ))}
        {[0, 1, 2].map((i) => {
          const [x, y] = onLoop(loop, i * THIRD);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={dot * (doing && w.step === i ? 1.18 : 1)}
              data-node={doing && w.step === i ? "on" : ""}
            />
          );
        })}
        {doing && (
          <g transform={move(onLoop(loop, w.turn))}>
            <circle r={dot * 0.62} data-token="" />
          </g>
        )}
        {(w.failed > 0.02 || w.passed > 0.02) && (
          <g
            transform={`${move(onLoop(loop, 2 * THIRD, -Math.min(19 * u, loop.r * 0.42)))} scale(${(Math.min(u, loop.r / 42) * mix(0.6, 1, Math.max(w.failed, w.passed))).toFixed(3)})`}
            opacity={clamp(Math.max(w.failed, w.passed) * 3)}
            data-verdict={w.failed > 0.02 ? "bad" : "ok"}
          >
            <circle r={9} />
            <path d={w.failed > 0.02 ? "M-3,-3L3,3M3,-3L-3,3" : "M-4,0L-1,3L4,-3"} />
          </g>
        )}

        {/* labels for each distance */}
        {me && near > 0.01 && (
          <>
            {named({ x: loop.x, y: loop.y - loop.r - 24 * u, a: "middle" }, steps[0], near, 13)}
            {[1, 2].map((i) => {
              const [x, y] = onLoop(loop, i * THIRD);
              const side = i === 1 ? 1 : -1;
              const at: Anchor = L.tall
                ? { x: x + side * 6, y: y + 24 * u, a: "middle" }
                : { x: x + side * 14 * u, y: y - 1 * u, a: i === 1 ? "start" : "end" };
              return <g key={i}>{named(at, steps[i], near, 13)}</g>;
            })}
            {text(below, w.trip ? `${w.trip.id} · ${w.trip.topic}` : "next task…", near, {
              size: 12,
              line: 14,
              kind: "note-mono",
            })}
            {text(below, status, near, { size: 12, line: 30, kind: w.failed > 0.4 ? "bad" : "note-mono" })}
          </>
        )}
        {me && mid > 0.01 && (
          <>
            {text({ x: loop.x, y: loop.y - loop.r + 22 * u, a: "middle" }, steps[0].name, mid)}
            {[1, 2].map((i) => {
              const [x, y] = onLoop(loop, i * THIRD);
              return (
                <g key={i}>
                  {text({ x: x + (i === 1 ? 11 : -11) * u, y: y + 6 * u, a: i === 1 ? "start" : "end" }, steps[i].name, mid)}
                </g>
              );
            })}
            {named(g.boxLabel, spec.worker.box, mid)}
            {named(g.toolsLabel, spec.worker.tools, mid)}
            {named(g.memoryLabel, spec.worker.memory, mid)}
            {named(g.checkLabel, spec.worker.checks, mid)}
            {text(g.name, w.trip ? (L.tall ? w.trip.id : `${w.trip.id} · ${w.trip.topic}`) : "next task…", mid, {
              kind: "note-mono",
            })}
            {text(g.name, w.trip ? status : " ", mid, { size: 11.5, line: 15, kind: w.failed > 0.4 ? "bad" : "note-mono" })}
            {spec.worker.checks.items.map((item, i) => {
              const mark = w.state === "waiting" ? "ok" : w.marks[i];
              const x = g.list[0];
              const y = g.list[1] + i * 14 * u;
              return (
                <g key={item} opacity={mid} data-item={mark}>
                  <path
                    transform={`translate(${x} ${y - markSize * 0.32}) scale(${u})`}
                    d={mark === "ok" ? "M-4,0L-1,3L4,-4" : mark === "bad" ? "M-3,-3L3,3M3,-3L-3,3" : "M-1.5,0h3"}
                  />
                  {text({ x: x + 9 * u, y, a: "start" }, item, 1, { size: 11.5, kind: "note-mono" })}
                </g>
              );
            })}
          </>
        )}
        {far > 0.01 && (
          <>
            {text(
              g.farName,
              w.state === "waiting"
                ? L.tall
                  ? "waiting"
                  : `${name} · waiting`
                : L.tall
                  ? name
                  : w.trip && `${name} · ${w.trip.topic}`,
              far,
              { size: L.tall ? 11 : Math.min(11.5, 168 / (0.61 * u * `${name} · ${w.trip?.topic}`.length)), kind: "note-mono" },
            )}
            {L.tall
              ? text(g.farStep, doing ? steps[w.step].name : w.state === "waiting" ? "for review" : "", far, {
                  size: 11,
                  kind: doing ? "step-on" : "note",
                })
              : text(
                  g.farStep,
                  steps.map((s, i) => (
                    <tspan key={s.name} dx={i ? 10 * u : 0} data-on={(doing && w.step === i) || undefined}>
                      {s.name}
                    </tspan>
                  )),
                  far,
                  { size: 11.5, kind: "steps" },
                )}
          </>
        )}
        {(z > 1.4 || !me) && (
          <rect
            x={g.box.x - 4}
            y={g.box.y - 4}
            width={g.box.w + 8}
            height={g.box.h + 8}
            rx={9}
            data-zoom=""
            role="button"
            tabIndex={0}
            aria-label={`Zoom into ${spec.worker.label.toLowerCase()} ${k + 1}`}
            onClick={() => onWorker(k)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              e.stopPropagation();
              onWorker(k);
            }}
          />
        )}
      </g>
    );
  };

  // ---- the line --------------------------------------------------------------------------------------------
  const alert = run.alerts.find((a) => a.raised <= t && t < a.fixed + 0.3);
  const shipped = run.gate.filter((x) => x.shipped <= t);
  const reviewing = run.gate.find((x) => x.review <= t && t < x.approved + 0.5);
  const reviewed = reviewing && t >= reviewing.approved;
  const inQueue = run.trips.filter((x) => x.queued <= t && x.pick > t).length;
  const { gate, out, store } = L;

  const drawLine = () => {
    const bars = shipped.slice(-20);
    const full = SIM.pass * 3.3;
    const wideBars = L.tall
      ? { x: out.x + 12, w: out.w - 24, top: out.y + 34, base: out.y + 74 }
      : { x: out.x + 12, w: out.w - 24, top: out.y + 50, base: out.y + 126 };
    const pitch = wideBars.w / 20;
    const g = far;
    return (
      <>
        <g opacity={g}>
          {rect(L.floor, "floor", 10)}
          {L.feed.map((p, i) => (
            <g key={i}>{line(p, g)}</g>
          ))}
          {L.exit.map((p, i) => (
            <g key={i}>{line(p, g)}</g>
          ))}
          {line(L.ship, g)}
          {panel(L.queue, 1)}
          {text(L.queueLabel, spec.line.queue, 1, { size: 11, kind: "caps" })}
          {L.tall &&
            inQueue > L.shown &&
            text({ x: L.queue.x + L.queue.w - 8, y: L.queueLabel.y, a: "end" }, `+${inQueue - L.shown}`, 1, { size: 11 })}
          {text(L.workersLabel, spec.line.workers, L.tall ? 1 - back : 1, { size: 11, kind: "caps" })}
          {spec.line.owner && (
            <>
              {line(L.bracket, g, "owner")}
              {L.ticks.map(([x, y]) => (
                <path key={x} d={`M${x},${y}v7`} data-line="owner" />
              ))}
              <g transform={`${move(L.owner)} scale(${unit})`} data-people="">
                {[-9, 9, 0].map((x, i) => (
                  <g key={x} transform={`translate(${x} ${i === 2 ? 2 : 0})`}>
                    <circle cy={-5} r={3.4} />
                    <path d="M-6,7a6,6.5 0 0 1 12,0Z" />
                  </g>
                ))}
              </g>
              {named(L.ownerLabel, spec.line.owner, 1, 11.5)}
            </>
          )}

          {/* result */}
          <g data-out={alert ? "alert" : "ok"}>
            {panel(out, 1, "out")}
            <circle cx={out.x + out.w - 14} cy={out.y + 15} r={4.5} data-status="" />
          </g>
          {text({ x: out.x + 12, y: out.y + 20, a: "start" }, spec.line.out.name, 1, { size: 12.5, kind: "core" })}
          {text(
            L.tall ? { x: out.x + out.w - 28, y: out.y + 20, a: "end" } : { x: out.x + 12, y: out.y + 37, a: "start" },
            `${shipped.length} ${spec.line.out.count}`,
            1,
            { size: 11.5, kind: "note-mono" },
          )}
          <path d={`M${wideBars.x},${wideBars.base}h${wideBars.w}`} data-line="base" />
          {bars.map((x, i) => {
            const work = x.done - x.start;
            const h = (wideBars.base - wideBars.top) * clamp(work / full, 0.08, 1) * ramp(t, x.shipped, 0.4);
            return (
              <rect
                key={x.id}
                x={wideBars.x + i * pitch}
                width={pitch - 2.5}
                y={wideBars.base - h}
                height={h}
                rx={1}
                data-bar={x.alert ? "alert" : "task"}
              />
            );
          })}
          {spec.line.out.chart
            .split("\n")
            .slice(0, 2)
            .map((s, i, all) => (
              <g key={i}>
                {L.tall
                  ? i === 0 &&
                    text({ x: out.x + 12, y: wideBars.base + 16, a: "start" }, all.join(" "), 1, { size: 11, kind: "plain" })
                  : text({ x: out.x + 12, y: wideBars.base + 16, a: "start" }, s, 1, { size: 11, line: i * 13, kind: "plain" })}
              </g>
            ))}

          {/* gate */}
          <g transform={move([gate.x, gate.y])} data-gate={reviewed ? "ok" : reviewing ? "busy" : "idle"}>
            {reviewing && !reviewed && (
              <path d={arc({ x: 0, y: 0, r: gate.r + 6 }, 0, (t - reviewing.review) / SIM.review)} data-line="review" />
            )}
            <path d={`M0,${-gate.r}L${gate.r},0L0,${gate.r}L${-gate.r},0Z`} data-diamond="" />
            {reviewed || spec.line.gate.icon === "check" ? (
              <path d="M-8,0.5L-2.5,6L8.5,-6" data-tick="" />
            ) : (
              <g data-person="">
                <circle cy={-6} r={4.4} />
                <path d="M-8.5,9.5a8.5,7.5 0 0 1 17,0Z" />
              </g>
            )}
          </g>
          {!(L.tall && back > 0.99) && named(L.gateLabel, spec.line.gate, 1)}
          {L.tall && back > 0.99 && named(L.gateLabel, spec.line.gate, 1)}
        </g>
      </>
    );
  };

  // ---- the feedback ----------------------------------------------------------------------------------------
  const drawFeedback = () => {
    if (back < 0.01) return null;
    const saved = run.trips.filter((x) => x.saved <= t);
    const latest = saved.reduce((m, x) => Math.max(m, x.saved), -9);
    const pulse = 1 - clamp((t - latest) / 0.7);
    const bit = (p: Pt, kind: string, key: string) => (
      <g key={key} transform={`${move(p)} scale(${unit})`} data-bit={kind}>
        <rect x={-7} y={-4} width={14} height={8} rx={2} />
      </g>
    );
    const perRow = 6;
    const brick = (store.w - 22) / perRow;
    return (
      <g opacity={back}>
        {line(L.save, back, "save")}
        {line(L.heal, back, "heal")}
        {line(L.next, back, "save")}
        <path
          d="M-4,-6L4,0L-4,6Z"
          transform={`${move(L.next.at(1))} rotate(${L.tall ? 0 : -90}) translate(-4 0)`}
          data-arrow="save"
        />
        {run.trips.map((x) => {
          const p = (t - x.approved) / SIM.save;
          const q = (t - (x.pick - 1)) / 1;
          return (
            <g key={x.id}>
              {p > 0 && p < 1 && bit(L.save.at(inOut(p)), "save", "s")}
              {x.head > 0 && !x.alert && q > 0 && q < 1 && bit(L.next.at(inOut(q)), "save", "n")}
            </g>
          );
        })}
        {run.alerts.map((a, i) => {
          const p = (t - a.raised) / SIM.alert;
          if (p <= 0 || p >= 1) return null;
          return bit(p < 0.45 ? L.heal.at(inOut(p / 0.45)) : L.next.at(inOut((p - 0.45) / 0.55)), "heal", `h${i}`);
        })}
        {pulse > 0 && (
          <rect
            x={store.x - 8 * (1 - pulse)}
            y={store.y - 8 * (1 - pulse)}
            width={store.w + 16 * (1 - pulse)}
            height={store.h + 16 * (1 - pulse)}
            rx={9}
            data-pulse=""
            opacity={pulse * 0.6}
          />
        )}
        {panel(store, 1, "store")}
        {text({ x: store.x + store.w / 2, y: store.y + 18, a: "middle" }, spec.feedback.store.name, 1, {
          size: 12,
          kind: "core",
        })}
        {text(
          { x: store.x + store.w / 2, y: store.y + 33, a: "middle" },
          saved.length ? `${saved.length} ${spec.feedback.store.count}` : `no ${spec.feedback.store.count} yet`,
          1,
          { size: 11, kind: "note-mono" },
        )}
        {saved
          .sort((a, b) => a.saved - b.saved)
          .slice(0, perRow * 3)
          .map((x, i) => (
            <rect
              key={x.id}
              x={store.x + 11 + (i % perRow) * brick}
              y={store.y + store.h - 10 - Math.floor(i / perRow) * 7}
              width={brick - 4}
              height={5}
              rx={1}
              data-brick=""
              opacity={ramp(t, x.saved, 0.35)}
            />
          ))}
        {named(L.saveLabel, spec.feedback.save, 1, 11.5)}
        {named(L.nextLabel, spec.feedback.next, 1, 11.5)}
        {named(L.healLabel, spec.feedback.heal, 1, 11.5)}
        {L.pills.map((p, i) => {
          const label = `${i + 1} ${spec.feedback.steps[i]}`;
          const w = label.length * 7 + 16;
          return (
            <g key={i} transform={`${move(p)} scale(${unit})`} data-pill="">
              <rect x={-w / 2} y={-10} width={w} height={20} rx={10} />
              <text y={3.8} textAnchor="middle" fontSize={11}>
                {label}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  // ---- highlight for the chosen part ------------------------------------------------------------------------
  const drawHalo = () => {
    if (!part) return null;
    const pad = 7 * u;
    const box = (b: Box) => (
      <rect
        x={b.x - pad}
        y={b.y - pad}
        width={b.w + pad * 2}
        height={b.h + pad * 2}
        rx={pad + 4 * Math.min(1, u)}
        data-halo="box"
      />
    );
    const road = (...paths: Path[]) => paths.map((p, i) => <path key={i} d={p.d()} data-halo="line" />);
    const W = L.workers[focus];
    const around = ([x, y]: Pt, w: number, h: number) => box({ x: x - w / 2, y: y - h / 2, w, h });
    switch (part) {
      case "step-0":
      case "step-1":
      case "step-2": {
        const [x, y] = onLoop(W.loop, Number(part.at(-1)) * THIRD);
        return <circle cx={x} cy={y} r={13 * u} data-halo="box" />;
      }
      case "repeat":
        return <circle cx={W.loop.x} cy={W.loop.y} r={W.loop.r} data-halo="line" />;
      case "box":
        return box(W.box);
      case "tools":
        return around(W.tools[1], Math.abs(W.tools[2][0] - W.tools[0][0]) + 12, 8);
      case "memory":
        return around(W.memory, 34, 12);
      case "checks":
        return around(W.check, 14, 14);
      case "queue":
        return box(L.queue);
      case "workers":
        return (
          <>
            {L.workers.map((w, i) => (
              <g key={i}>{box(w.box)}</g>
            ))}
          </>
        );
      case "gate":
        return <circle cx={gate.x} cy={gate.y} r={gate.r + pad} data-halo="box" />;
      case "out":
        return box(out);
      case "owner":
        return road(L.bracket);
      case "save":
        return road(L.save);
      case "store":
        return box(store);
      case "next":
        return road(L.next);
      case "heal":
        return road(L.heal, L.next);
    }
  };

  return (
    <svg
      className={styles.svg}
      viewBox={`${view.x.toFixed(2)} ${view.y.toFixed(2)} ${view.w.toFixed(2)} ${view.h.toFixed(2)}`}
      role="group"
      aria-label={spec.title}
    >
      {far > 0.01 && drawLine()}
      {drawFeedback()}
      {L.workers.map((_, k) => drawWorker(k))}
      <g className={styles.halo}>{drawHalo()}</g>
      {run.trips.filter((x) => x.queued <= t + 1 && x.shipped > t).map(card)}
    </svg>
  );
}
