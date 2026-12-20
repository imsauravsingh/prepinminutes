import {
  ChartColumn,
  CircuitBoard,
  Clock,
  FileText,
  Cog,
  Database,
  DoorOpen,
  Globe,
  Handshake,
  HardDrive,
  KeyRound,
  Layers,
  ListOrdered,
  LockKeyhole,
  Search,
  Server,
  ShieldCheck,
  Signpost,
  Smartphone,
  Split,
  User,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { Box } from "./layout";
import { cardAt, numberOf, stateOf, textOf, type MapPlan, type MapRun } from "./map";
import { MapBodies } from "./MapBodies";
import type { MapIcon, WorkflowMap } from "./mapTypes";
import { pen } from "./pen";
import { clamp, ramp } from "./timing";
import styles from "./PrepWorkflow.module.css";

const ICONS: Record<MapIcon, LucideIcon> = {
  phone: Smartphone,
  browser: Globe,
  partner: Handshake,
  gateway: DoorOpen,
  service: Server,
  database: Database,
  cache: Layers,
  queue: ListOrdered,
  worker: Cog,
  balancer: Split,
  lock: LockKeyhole,
  key: KeyRound,
  route: Signpost,
  timer: Clock,
  chart: ChartColumn,
  storage: HardDrive,
  person: User,
  event: Zap,
  breaker: CircuitBoard,
  page: FileText,
  search: Search,
  shield: ShieldCheck,
};
const on = (z: number, from: number, to: number) => clamp((z - from) / (to - from));
const seen = (z: number, [from, to]: [number, number]) =>
  (from === 0 ? 1 : on(z, from - 0.65, from - 0.15)) * (to === 3 ? 1 : 1 - on(z, to + 0.1, to + 0.5));

/** One moment of a component map. Like WorkflowScene it keeps no state: time and zoom decide everything. */
export function MapScene({
  map,
  run,
  plan,
  t,
  z,
  view,
  stage,
  part,
}: {
  map: WorkflowMap;
  run: MapRun;
  plan: MapPlan;
  t: number;
  z: number;
  view: Box;
  stage: { w: number; h: number };
  part?: string | string[];
}) {
  const u = view.w / stage.w;
  const { text, rect, panel } = pen(u);
  const { tall } = plan;
  const state = stateOf(run, t);
  const near = 1 - on(z, 0.25, 0.6);
  const scale = Math.min(u, 1.25);
  const radius = Math.min(14, 21 * u);
  const gap = radius + 16 * scale;

  const cards = run.journeys
    .filter((j) => j.trip.start <= t && j.end + 0.3 >= t)
    .map((j) => ({ j, now: cardAt(plan, j, t, gap)!, shown: seen(z, j.trip.show) }));
  // Only trips that can be seen at this level may light anything up.
  const lit = new Set(
    cards.filter((c) => c.now.here && c.shown > 0.5).flatMap((c) => [c.now.stop.at, ...(c.now.stop.lights ?? [])]),
  );
  const marks = new Map<string, "ok" | "bad">();
  for (const { trip, legs } of run.journeys)
    if (seen(z, trip.show) > 0.5)
      for (const l of legs)
        if (l.stop.mark && t >= l.arrive + l.stop.stay * 0.45 && t < l.end + 0.5) marks.set(l.stop.at, l.stop.mark);

  const drawNode = (id: string) => {
    const node = map.nodes[id];
    const o = seen(z, node.show);
    if (o < 0.01) return null;
    const b = plan.box(id);
    const { body } = node;
    if (body?.type === "group")
      return (
        <g key={id} opacity={o}>
          {rect(b, "group", 10)}
          {text(
            tall ? { x: b.x + b.w - 10, y: b.y + 13 * u, a: "end" } : { x: b.x + 10, y: b.y + 14 * u, a: "start" },
            (tall && node.short) || node.title,
            1,
            body.strong ? { size: 14.5, kind: "core" } : { size: 11, kind: "plain" },
          )}
        </g>
      );
    const status = String(textOf(state, id, "status") ?? "up");
    const extra = textOf(state, id, "text");
    const Icon = node.icon && ICONS[node.icon];
    const pad = 9 * Math.min(1, u);
    const icon = 14 * u;
    const top = b.y + pad + 10 * u;
    const small = b.w < 60;
    const fit = (value: string, room: number, size: number, wide = 0.56) => Math.min(size, room / (value.length * wide * u));
    const title = (tall && node.short) || node.title;
    // On a phone the road enters a stage box from above, so its title starts beside the road.
    const left = tall && body?.type === "stages" ? plan.stages(id)!.lane + 10 * u : b.x + pad;
    const inner = b.x + b.w - pad - left;
    // A name that would turn tiny gets the icon's room.
    const pictured = Icon && fit(title, inner - icon - 5 * u, 12) >= 10;
    const start = left + (pictured ? icon + 5 * u : 0);
    const room = b.x + b.w - pad - start;
    // The word beside the title moves to the foot of the box when the two would touch.
    const below = tall || (title.length + String(extra ?? "").length + 2) * 6.9 * u > room;
    const lines = (i: number) => top + (i + 1) * 15 * u;
    const oneRow = body?.type === "rows" && tall && (b.h - pad * 1.6 - 15 * u) / body.rows.length < 13 * u;

    return (
      <g key={id} opacity={status === "off" ? o * 0.4 : o} data-map-node={id} data-node-state={status} data-lit={lit.has(id) || undefined}>
        {panel(b, 1, "node")}
        {small && Icon && <Icon x={b.x + b.w / 2 - 10} y={b.y + b.h / 2 - 10} width={20} height={20} data-icon="" />}
        {small && text({ x: b.x + b.w / 2, y: b.y + b.h + 14 * u, a: "middle" }, title, tall ? 0 : 1, { size: 11.5 })}
        {!small && (
          <>
            {pictured && <Icon x={left} y={top - icon * 0.82} width={icon} height={icon} data-icon="" />}
            {text({ x: start, y: top, a: "start" }, title, 1, { size: fit(title, room, 12), kind: "core" })}
          </>
        )}
        {status !== "up" &&
          extra &&
          text({ x: b.x + b.w - pad, y: below ? b.y + b.h - pad - 3 * u : top, a: "end" }, String(extra), 1, {
            size: 11,
            kind: status === "down" ? "bad" : "slow",
          })}

        {body?.type === "fact" &&
          (() => {
            const value = String(textOf(state, id, "note") ?? ((tall && body.short) || body.text));
            return text({ x: b.x + pad, y: lines(0), a: "start" }, value, 1, {
              size: fit(value, b.w - pad * 2, 11.5, 0.52),
              kind: "plain",
            });
          })()}
        {body?.type === "count" &&
          text({ x: b.x + pad, y: lines(0), a: "start" }, `${textOf(state, id, "count") ?? 0} ${body.unit}`, 1, {
            size: fit(`00 ${body.unit}`, b.w - pad * 2, 11.5, 0.62),
            kind: "note-mono",
          })}

        {/* A phone has room for one row: the one in use. */}
        {body?.type === "rows" &&
          oneRow &&
          (() => {
            const i = body.rows.findIndex((_, k) => lit.has(`${id}.${k}`));
            const value = i < 0 ? `${body.rows.length} rows` : body.rows[i][0];
            return text({ x: b.x + pad, y: lines(0), a: "start" }, value, 1, {
              size: fit(value, b.w - pad * 2, 11.5, 0.62),
              kind: i < 0 ? "plain" : "step-on",
            });
          })()}
        {body?.type === "rows" &&
          !oneRow &&
          body.rows.map(([a, given], i) => {
            const c = String(textOf(state, id, String(i)) ?? given);
            const size = fit(`${a}  ${c}`, b.w - pad * 2, 11, 0.61);
            const active = lit.has(`${id}.${i}`);
            const y = top + 5 * u + i * ((b.y + b.h - pad * 0.6 - top - 5 * u) / body.rows.length);
            const h = (b.y + b.h - pad * 0.6 - top - 5 * u) / body.rows.length;
            return (
              <g key={a}>
                {active && rect({ x: b.x + pad * 0.5, y, w: b.w - pad, h }, "row", 2)}
                {text({ x: b.x + pad, y: y + h / 2 + 4 * u, a: "start" }, a, 1, {
                  size,
                  kind: active ? "step-on" : "note-mono",
                })}
                {text({ x: b.x + b.w - pad, y: y + h / 2 + 4 * u, a: "end" }, c, 1, {
                  size,
                  kind: active ? "step-on" : "note-mono",
                })}
              </g>
            );
          })}

        {body?.type === "tokens" &&
          Array.from({ length: body.size }, (_, i) => {
            const size = Math.min(13 * u, (b.w - pad * 2) / body.size - 3 * u);
            const full = clamp(numberOf(state, id, "count", t) - i);
            return (
              <g key={i}>
                <rect
                  x={b.x + pad + i * (size + 4 * u)}
                  y={lines(0) - 7 * u}
                  width={size}
                  height={size}
                  rx={size * 0.3}
                  data-token-slot=""
                />
                <rect
                  x={b.x + pad + i * (size + 4 * u)}
                  y={lines(0) - 7 * u}
                  width={size}
                  height={size}
                  rx={size * 0.3}
                  opacity={full}
                  data-token-full=""
                />
              </g>
            );
          })}

        {body?.type === "bars" &&
          body.items.map((item, i) => {
            const w = (b.w - pad * 2) / body.items.length;
            const x = b.x + pad + i * w;
            const all = body.items.reduce((n, _, k) => n + numberOf(state, id, String(k), t), 0);
            const n = numberOf(state, id, String(i), t);
            const y = b.y + b.h - pad - 7;
            return (
              <g key={item.label}>
                {text({ x, y: y - 6 * u, a: "start" }, `${item.label}  ${Math.round(n)}`, 1, { size: 11.5, kind: "note-mono" })}
                {rect({ x, y, w: w - 12, h: 6 }, "track", 3)}
                {n > 0.05 && rect({ x, y, w: (w - 12) * (n / Math.max(1, all)), h: 6 }, `bar-${item.tone}`, 3)}
              </g>
            );
          })}

        {body?.type === "stages" && drawStages(id, b)}
        {body && (
          <MapBodies
            id={id}
            body={body}
            area={{ x: b.x + pad, y: top + 6 * u, w: b.w - pad * 2, h: b.y + b.h - pad - top - 6 * u }}
            state={state}
            lit={lit}
            t={t}
            u={u}
          />
        )}
      </g>
    );
  };

  const drawStages = (id: string, b: Box) => {
    const body = map.nodes[id].body;
    const s = plan.stages(id);
    if (body?.type !== "stages" || !s) return null;
    const r = Math.min(radius, (tall ? b.w : b.h) * 0.16);
    const first = s.points[0];
    const last = s.points.at(-1)!;
    const full = (tall ? b.h / body.items.length : b.w / body.items.length) > 38 * u;
    const replying = cards.some((c) => c.shown > 0.5 && c.now.stop.at === `${id}.reply`);
    return (
      <>
        <path d={tall ? `M${first[0]},${b.y}V${b.y + b.h}` : `M${b.x},${first[1]}H${b.x + b.w}`} data-line="line" />
        {body.reply && (
          <path
            d={tall ? `M${s.reply},${last[1]}V${first[1]}` : `M${last[0]},${s.reply}H${first[0]}`}
            data-line={replying ? "reply-on" : "reply"}
          />
        )}
        {!tall &&
          full &&
          body.reply &&
          text({ x: b.x + b.w / 2, y: s.reply + 13 * u, a: "middle" }, body.reply, 1, { size: 11, kind: "plain" })}
        {s.points.map(([x, y], i) => {
          const at = `${id}.${i}`;
          const active = lit.has(at);
          const mark = marks.get(at);
          const item = body.items[i];
          const label = tall
            ? { x: x + r + 8 * u, y: y + (near > 0.5 ? -2 : 4) * u, a: "start" as const }
            : { x, y: y + r + 14 * u, a: "middle" as const };
          return (
            <g key={item.name} data-stage={mark ?? (active ? "on" : "idle")}>
              {active && <circle cx={x} cy={y} r={r + 5 * u} data-stage-glow="" />}
              <circle cx={x} cy={y} r={r} data-stage-dot="" />
              {mark ? (
                <path
                  d={mark === "ok" ? "M-4,0L-1,3L4,-3" : "M-3,-3L3,3M3,-3L-3,3"}
                  transform={`translate(${x} ${y}) scale(${r / 9})`}
                  data-stage-mark=""
                />
              ) : (
                <text x={x} y={y + r * 0.34} textAnchor="middle" fontSize={r * 0.95} data-stage-number="">
                  {i + 1}
                </text>
              )}
              {full && text(label, item.name, 1, { size: 12, kind: "core" })}
              {full && text(label, item.note, near, { size: 11.5, line: 14, kind: "plain" })}
            </g>
          );
        })}
      </>
    );
  };

  const followed = map.follow
    ? cards
        .filter((c) => c.j.trip.show[0] === 0 && c.j.legs.some((l) => l.stop.at.split(".")[0] === map.follow && l.leave <= t))
        .at(-1)
    : undefined;

  const halo = [part ?? []].flat().map((at) => {
    const [a, b] = at.split(">");
    const pad = 6 * u;
    if (b) {
      const road = plan.link(a, b);
      return road && <path key={at} d={road.d()} data-halo="line" />;
    }
    const [id, port] = at.split(".");
    const s = plan.stages(id);
    if (s && port === "reply") {
      const [p, q] = [plan.place(`${id}.back`, 0), plan.place(`${id}.reply`, 0)];
      return <path key={at} d={`M${p}L${q}`} data-halo="line" />;
    }
    if (s && port) {
      const [x, y] = s.points[Number(port)];
      return <circle key={at} cx={x} cy={y} r={radius + pad} data-halo="box" />;
    }
    const box = plan.box(id);
    return (
      <rect
        key={at}
        x={box.x - pad}
        y={box.y - pad}
        width={box.w + pad * 2}
        height={box.h + pad * 2}
        rx={pad + 5}
        data-halo="box"
      />
    );
  });

  return (
    <svg
      className={styles.svg}
      viewBox={`${view.x.toFixed(2)} ${view.y.toFixed(2)} ${view.w.toFixed(2)} ${view.h.toFixed(2)}`}
      role="group"
      aria-label={map.title}
    >
      {Object.keys(map.nodes)
        .filter((id) => map.nodes[id].body?.type === "group")
        .map(drawNode)}
      {map.links.map((l) => {
        const o = seen(z, l.show);
        const road = o > 0.01 && plan.link(l.from, l.to);
        return road && <path key={`${l.from}>${l.to}`} d={road.d(0, o)} data-line={l.quiet ? "quiet" : "line"} />;
      })}
      {/* Until a node on the road appears, the road runs straight through its place. */}
      {Object.entries(map.nodes).map(([id, node]) => {
        const road = map.links.find((l) => l.to === id && !l.quiet);
        const o = road && map.links.some((l) => l.from === id) ? seen(z, road.show) * (1 - seen(z, node.show)) : 0;
        const b = plan.box(id);
        return (
          o > 0.01 && (
            <path
              key={id}
              d={tall ? `M${b.x + b.w / 2},${b.y}v${b.h}` : `M${b.x},${b.y + b.h / 2}h${b.w}`}
              data-line="line"
              opacity={o}
            />
          )
        );
      })}
      {Object.keys(map.nodes)
        .filter((id) => map.nodes[id].body?.type !== "group")
        .map(drawNode)}
      {map.follow &&
        near > 0.01 &&
        followed &&
        (() => {
          const b = plan.box(map.follow);
          return text({ x: b.x + b.w / 2, y: b.y + b.h + 22 * u, a: "middle" }, followed.j.trip.about, near, { size: 12.5 });
        })()}
      <g className={styles.halo}>{halo}</g>
      {cards.map(({ j, now, shown }) => {
        const o = now.o * shown;
        if (o < 0.01) return null;
        const w = now.label.length * 6.5 + 16;
        return (
          <g
            key={j.trip.id}
            transform={`translate(${now.at[0].toFixed(2)} ${now.at[1].toFixed(2)}) scale(${(scale * (0.8 + 0.2 * ramp(t, j.trip.start, 0.25))).toFixed(3)})`}
            opacity={o}
            data-packet={now.tone}
          >
            <rect x={-w / 2} y={-10} width={w} height={20} rx={4} />
            <text y={3.8} textAnchor="middle" fontSize={10.5}>
              {now.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
