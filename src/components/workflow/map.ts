import { Path, type Box, type Pt } from "./layout";
import type { Change, MapTrip, Say, Stop, WorkflowMap } from "./mapTypes";
import { clamp, inOut, mix, ramp, SIM } from "./timing";

type Leg = { stop: Stop; leave: number; arrive: number; end: number };
export type Journey = { trip: MapTrip; legs: Leg[]; end: number };
type Cell = { value: number | string; was: number | string; t: number };
type State = Record<string, Record<string, Cell>>;
export type MapRun = {
  journeys: Journey[];
  states: { t: number; state: State }[];
  said: { t: number; text: string; show: [number, number]; urgent?: boolean }[];
  end: number;
};

const ALL: [number, number] = [0, 3];

/** Turns the authored trips into exact times, and the state of every component after each change. */
export function buildMap(map: WorkflowMap): MapRun {
  const changes: ({ t: number } & Change)[] = [];
  const said: MapRun["said"] = [{ t: 0, text: map.begin, show: ALL }];
  const say = (t: number, line?: Say | Say[]) => {
    for (const s of line ? [line].flat() : []) said.push({ t, text: s.text, show: s.show ?? ALL, urgent: s.urgent });
  };

  const journeys = map.trips.map((trip): Journey => {
    let t = trip.start;
    const legs = trip.stops.map((stop, i): Leg => {
      const leave = t;
      const arrive = i === 0 || stop.jump ? t : t + (stop.travel ?? 0.5);
      t = arrive + stop.stay;
      if (stop.set || stop.add || stop.push || stop.pull)
        changes.push({ t: arrive, set: stop.set, add: stop.add, push: stop.push, pull: stop.pull });
      say(arrive, stop.say);
      return { stop, leave, arrive, end: t };
    });
    return { trip, legs, end: t };
  });
  for (const e of map.events) {
    changes.push(e);
    say(e.t, e.say);
  }
  changes.sort((a, b) => a.t - b.t);
  said.sort((a, b) => a.t - b.t);

  let state: State = {};
  const states = [{ t: 0, state }];
  for (const { t, set = {}, add = {}, push = {}, pull = {} } of changes) {
    const next = { ...state };
    const put = (id: string, key: string, value: number | string) => {
      const was = next[id]?.[key]?.value ?? (typeof value === "number" ? 0 : "");
      next[id] = { ...next[id], [key]: { value, was, t } };
    };
    for (const [id, patch] of Object.entries(set))
      for (const [key, value] of Object.entries(patch)) if (value !== undefined) put(id, key, value);
    for (const [id, more] of Object.entries(add))
      for (const [key, value] of Object.entries(more)) put(id, key, Number(next[id]?.[key]?.value ?? 0) + value);
    const items = (id: string) =>
      String(next[id]?.items?.value ?? "")
        .split(" ")
        .filter(Boolean);
    for (const [id, label] of Object.entries(pull)) {
      const all = items(id);
      const i = all.indexOf(label);
      if (i < 0) throw new Error(`${label} is not waiting in ${id} at ${t}`);
      put(id, "items", all.toSpliced(i, 1).join(" "));
    }
    for (const [id, label] of Object.entries(push)) put(id, "items", [...items(id), label].join(" "));
    state = next;
    states.push({ t, state });
  }
  return { journeys, states, said, end: Math.max(...journeys.map((j) => j.end), ...map.events.map((e) => e.t)) + 2.5 };
}

export const stateOf = (run: MapRun, t: number): State => run.states.findLast((s) => s.t <= t)?.state ?? {};
export const textOf = (state: State, id: string, key: string) => state[id]?.[key]?.value;
/** A number on its way from its old value to the new one. */
export const numberOf = (state: State, id: string, key: string, t: number): number => {
  const cell = state[id]?.[key];
  return cell ? mix(Number(cell.was), Number(cell.value), ramp(t, cell.t, 0.35)) : 0;
};

/** Status lines for one level, spaced so each can be read. */
export function mapStory(run: MapRun, level: number) {
  const out: MapRun["said"] = [];
  for (const s of run.said) {
    if (level < s.show[0] || level > s.show[1]) continue;
    const last = out.at(-1);
    if (!last || s.t - last.t >= (level < 2 ? 0.45 : SIM.say)) out.push(s);
    else if (s.urgent && !last.urgent && out.length > 1) out[out.length - 1] = s;
  }
  return out;
}

// ---- places and roads -----------------------------------------------------------------------------------------

/** Where the parts of a stage box sit. Wide boxes run left to right, tall ones top to bottom. */
export function stagesIn(box: Box, count: number, tall: boolean) {
  const lane = tall ? box.x + 108 : box.y + 70;
  const reply = tall ? box.x + box.w - 22 : box.y + box.h - 30;
  const first = tall ? 64 : 42;
  const gap = ((tall ? box.h : box.w) - first - 42) / (count - 1);
  return {
    lane,
    reply,
    points: Array.from({ length: count }, (_, i): Pt =>
      tall ? [lane, box.y + first + i * gap] : [box.x + first + i * gap, lane],
    ),
  };
}

export class MapPlan {
  private roads = new Map<string, Path>();
  readonly map: WorkflowMap;
  readonly tall: boolean;
  constructor(map: WorkflowMap, tall: boolean) {
    this.map = map;
    this.tall = tall;
  }

  box(id: string): Box {
    return this.map.nodes[id][this.tall ? "tall" : "wide"];
  }
  views() {
    return this.map.levels.map((l) => (this.tall ? l.tall : l.wide));
  }
  stages(id: string) {
    const body = this.map.nodes[id].body;
    return body?.type === "stages" ? stagesIn(this.box(id), body.items.length, this.tall) : undefined;
  }

  private side(at: string, side: "left" | "right" | "top" | "bottom"): Pt {
    const [id, port] = at.split(".");
    const { x, y, w, h } = this.box(id);
    const s = this.stages(id);
    const lane = s?.lane;
    // A link to one stage meets the box edge beside that stage.
    if (s && port && side !== "left" && side !== "right") return [s.points[Number(port)][0], side === "top" ? y : y + h];
    if (s && port) return [side === "left" ? x : x + w, s.points[Number(port)][1]];
    if (side === "left" || side === "right") return [side === "left" ? x : x + w, !this.tall && lane ? lane : y + h / 2];
    return [this.tall && lane ? lane : x + w / 2, side === "top" ? y : y + h];
  }

  link(from: string, to: string): Path | undefined {
    const key = `${from}>${to}`;
    if (this.roads.has(key)) return this.roads.get(key);
    const link = this.map.links.find((l) => l.from === from && l.to === to);
    if (!link) return undefined;
    const [a, b] = link.sides?.[this.tall ? "tall" : "wide"] ?? (this.tall ? ["bottom", "top"] : ["right", "left"]);
    const [p, q] = [this.side(from, a), this.side(to, b)];
    const flat = a === "left" || a === "right";
    const bend = (flat ? q[0] - p[0] : q[1] - p[1]) / 2;
    const [c, d]: Pt[] = flat
      ? [
          [p[0] + bend, p[1]],
          [q[0] - bend, q[1]],
        ]
      : [
          [p[0], p[1] + bend],
          [q[0], q[1] - bend],
        ];
    const path = new Path(
      Array.from({ length: 25 }, (_, i): Pt => {
        const s = i / 24;
        const r = 1 - s;
        const f = (n: 0 | 1) => r ** 3 * p[n] + 3 * r * r * s * c[n] + 3 * r * s * s * d[n] + s ** 3 * q[n];
        return [f(0), f(1)];
      }),
    );
    this.roads.set(key, path);
    return path;
  }

  /** A card rides beside its stage, so the stage stays visible. `gap` is that distance. */
  place(at: string, gap: number): Pt {
    const [id, port] = at.split(".");
    const { x, y, w, h } = this.box(id);
    const s = this.stages(id);
    if (!s || port === undefined) return [x + w / 2, y + h / 2];
    if (port === "back") return this.tall ? [s.reply, y + h - 22] : [x + w - 30, s.reply];
    if (port === "reply") return this.tall ? [s.reply, y + 22] : [x + 30, s.reply];
    const [px, py] = s.points[Number(port)];
    return this.tall ? [px - gap * 1.8, py] : [px, py - gap];
  }

  /** Point at share p of the way between two places, along the link that joins them when there is one. */
  between(from: string, to: string, p: number, gap: number): Pt {
    const [a, b] = [from.split(".")[0], to.split(".")[0]];
    const forward = a === b ? undefined : this.link(a, b);
    const road = forward ?? (a === b ? undefined : this.link(b, a));
    const start = this.place(from, gap);
    const end = this.place(to, gap);
    if (!road) return [mix(start[0], end[0], p), mix(start[1], end[1], p)];
    const along = (s: number) => road.at(forward ? s : 1 - s);
    const [inA, inB] = [from.includes("."), to.includes(".")];
    const lead = inA ? 0.2 : 0;
    const tail = inB ? 0.2 : 0;
    if (p < lead) return [mix(start[0], along(0)[0], p / lead), mix(start[1], along(0)[1], p / lead)];
    if (p > 1 - tail) {
      const s = (p - 1 + tail) / tail;
      return [mix(along(1)[0], end[0], s), mix(along(1)[1], end[1], s)];
    }
    return along((p - lead) / (1 - lead - tail));
  }
}

export type CardNow = { at: Pt; o: number; label: string; tone: string; stop: Stop; here: boolean };

/** Where a trip's card is at time t. */
export function cardAt(plan: MapPlan, j: Journey, t: number, gap: number): CardNow | undefined {
  if (t < j.trip.start || t > j.end + 0.3) return undefined;
  const i = Math.max(
    0,
    j.legs.findLastIndex((l) => l.leave <= t),
  );
  const leg = j.legs[i];
  const before = j.legs[i - 1];
  const moving = t < leg.arrive && before;
  const raw = moving ? clamp((t - leg.leave) / (leg.arrive - leg.leave)) : 1;
  const at = moving ? plan.between(before.stop.at, leg.stop.at, inOut(raw), gap) : plan.place(leg.stop.at, gap);
  const last = (key: "label" | "tone") =>
    j.legs.slice(0, i + 1).findLast((l) => l.stop[key] && (l === leg ? !moving || l.stop.hidden === false : true))?.stop[key];
  let o = 1;
  if (leg.stop.hidden) o = moving ? 1 - clamp((raw - 0.75) * 4) : 0;
  if (moving && before.stop.hidden) o = Math.min(o, clamp(raw * 5));
  if (leg.stop.jump) o = ramp(t, leg.arrive, 0.2);
  if (i === 0) o = Math.min(o, ramp(t, j.trip.start, 0.25));
  o *= 1 - ramp(t, j.end, 0.3);
  // A new label or colour belongs to the place that gave it, so it shows as soon as the card leaves a box.
  const fresh = moving && before.stop.hidden;
  return {
    at,
    o,
    label: (fresh && leg.stop.label) || last("label") || j.trip.label,
    tone: (fresh && leg.stop.tone) || last("tone") || j.trip.tone || "plain",
    stop: leg.stop,
    here: !moving,
  };
}
