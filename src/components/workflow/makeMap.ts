import type { Box } from "./layout";
import type { Change, MapBody, MapEvent, MapIcon, MapLevel, MapLink, MapNode, MapTrip, Say, Stop, WorkflowMap } from "./mapTypes";

/*
 * Short form for writing a WorkflowMap. A topic names its components and the order they stand in; places, links' sides and the
 * camera's four views are worked out here, for desktop and phone.
 */
type Show = [number, number];
export type NodeSpec = {
  title: string;
  short?: string;
  icon?: MapIcon;
  body?: MapBody;
  show: Show;
  /** Own size on desktop, and own height on a phone, when the usual one does not suit. */
  w?: number;
  h?: number;
  th?: number;
};
type LevelSpec = Omit<MapLevel, "wide" | "tall">;

/** Status lines: "n: near levels", "f: far levels", "l: last level", "2: one level". "!" keeps it on screen when it is busy. */
const SAY = /^([nfl1-4]?)(!?): /;
const spoken = (line: string): Say => {
  const m = SAY.exec(line);
  if (!m) return { text: line };
  const show: Show | undefined =
    m[1] === ""
      ? undefined
      : m[1] === "n"
        ? [0, 1]
        : m[1] === "f"
          ? [2, 3]
          : m[1] === "l"
            ? [3, 3]
            : [Number(m[1]) - 1, Number(m[1]) - 1];
  return { text: line.slice(m[0].length), show, urgent: m[2] === "!" || undefined };
};

/** One stop: where, how long, what is said, and what changes. A card goes inside a node unless the place is a stage. */
export type Step = [at: string, stay: number, say?: string | string[], more?: Partial<Stop>];

let ids = 0;
export const trip = (
  start: number,
  label: string,
  about: string,
  steps: Step[],
  show: Show = [0, 3],
  tone?: Stop["tone"],
): MapTrip => ({
  id: `${label}-${ids++}`,
  about,
  start,
  label,
  tone,
  show,
  stops: steps.map(([at, stay, say, more]) => ({ at, stay, say: say ? [say].flat().map(spoken) : undefined, ...more })),
});
export const at = (t: number, say: string, change: Change = {}): MapEvent => ({
  t,
  say: say ? spoken(say) : undefined,
  ...change,
});

const size = ({ body, w, h, th }: NodeSpec): { w: number; h: number; th: number } => {
  const of = (): [number, number, number] => {
    switch (body?.type) {
      case "stages":
        return [Math.max(230, body.items.length * 74), body.reply ? 148 : 124, 106 + 70 * (body.items.length - 1)];
      case "rows":
        return [164, 34 + 18 * body.rows.length, 40 + 25 * body.rows.length];
      case "tokens":
        return [122, 58, 74];
      case "count":
      case "fact":
        return [136, 58, 64];
      case "bars":
        return [300, 66, 78];
      case "pipe":
        return [210, 84, 92];
      case "slots":
        return [Math.max(130, 42 * body.size + 18), 70, 84];
      case "log":
        return [44 * body.size + 18, 66 + 17 * body.readers.length, 78 + 25 * body.readers.length];
      case "pool":
        return [130, 74, 88];
      case "states":
        return [86 * body.items.length + 18, 68, 84];
      case "gauge":
        return [150, 64, 80];
      case "spans":
        return [330, 34 + 27 * body.items.length, 42 + 36 * body.items.length];
      case "tree":
        return [330, 36 + 46 * body.levels.length, 44 + 62 * body.levels.length];
      case "blocks":
        return [
          62 * body.cols + 18,
          34 + 32 * Math.ceil(body.cells.length / body.cols),
          42 + 42 * Math.ceil(body.cells.length / body.cols),
        ];
      default:
        return [124, 44, 46];
    }
  };
  const [a, b, c] = of();
  return { w: w ?? a, h: h ?? b, th: th ?? c };
};

const split = (text: string, by: string) => text.split(by).map((s) => s.trim());
const GAP = { col: 84, stack: 28, side: 16, row: 46, beside: 12 };
const PHONE = 484;

/**
 * Desktop: columns from left to right. "a|b|c" stands one above the other with the middle one on the centre line, "a b" side by
 * side, and " / " starts another layer in the same place, for nodes that are never on screen together.
 */
function placeWide(nodes: Record<string, NodeSpec>, columns: string[], gap: number) {
  const boxes: Record<string, Box> = {};
  let left = 0;
  for (const column of columns) {
    const layers = split(column, " / ").map((l) => split(l, "|").map((g) => g.split(/\s+/)));
    const row = (ids: string[]) => {
      const all = ids.map((id) => (id === "_" ? { w: 0, h: 44 } : size(nodes[id])));
      return { w: all.reduce((n, s) => n + s.w, (ids.length - 1) * GAP.side), h: Math.max(...all.map((s) => s.h)) };
    };
    const width = Math.max(...layers.flat().map((g) => row(g).w));
    for (const layer of layers) {
      const rows = layer.map(row);
      const total = rows.reduce((n, r) => n + r.h, (rows.length - 1) * GAP.stack);
      const mid = (rows.length - 1) / 2;
      let y = -total / 2;
      if (Number.isInteger(mid)) y = -rows[mid].h / 2 - rows.slice(0, mid).reduce((n, r) => n + r.h + GAP.stack, 0);
      layer.forEach((ids, i) => {
        let x = left + (width - rows[i].w) / 2;
        for (const id of ids) {
          if (id === "_") continue;
          const s = size(nodes[id]);
          boxes[id] = { x, y: y + (rows[i].h - s.h) / 2, w: s.w, h: s.h };
          x += s.w + GAP.side;
        }
        y += rows[i].h + GAP.stack;
      });
    }
    left += width + gap;
  }
  return boxes;
}

/** Phone: rows from top to bottom. "a b" shares the width ("a*2" takes a double share), "a|b" stacks, " / " is another layer. */
function placeTall(nodes: Record<string, NodeSpec>, rows: string[], gap: number) {
  const boxes: Record<string, Box> = {};
  let top = 0;
  for (const row of rows) {
    const layers = split(row, " / ").map((l) =>
      l.split(/\s+/).map((item) => {
        const [names, share] = item.split("*");
        const ids = names.split("|");
        const h = ids.reduce((n, id) => n + (id === "_" ? 0 : size(nodes[id]).th), (ids.length - 1) * GAP.beside);
        return { ids, h, share: Number(share ?? 1) };
      }),
    );
    const high = Math.max(...layers.flat().map((i) => i.h));
    for (const layer of layers) {
      const shares = layer.reduce((n, i) => n + i.share, 0);
      const unit = (PHONE - (layer.length - 1) * GAP.beside) / shares;
      let x = 0;
      for (const { ids, h, share } of layer) {
        // A lone node fills the row's height; a stack shares the spare room.
        const more = (high - h) / ids.length;
        let y = top;
        for (const id of ids) {
          if (id === "_") continue;
          const s = size(nodes[id]);
          const grow = layer.length > 1 || ids.length > 1 ? more : 0;
          const lone = grow === 0 ? (high - s.th) / 2 : 0;
          // A small icon node keeps its size and stands in the middle.
          const small = s.w < 60 ? (unit * share - s.w) / 2 : 0;
          boxes[id] = { x: x + small, y: y + (ids.length === 1 ? lone : 0), w: unit * share - small * 2, h: s.th + grow };
          y += s.th + grow + GAP.beside;
        }
        x += unit * share + GAP.beside;
      }
    }
    top += high + gap;
  }
  return boxes;
}

const around = (boxes: Box[], pad: number): Box => {
  const x = Math.min(...boxes.map((b) => b.x)) - pad;
  const y = Math.min(...boxes.map((b) => b.y)) - pad;
  return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) + pad - x, h: Math.max(...boxes.map((b) => b.y + b.h)) + pad - y };
};

/** Which sides a link uses, from where its two ends stand. */
const sidesOf = (a: Box, b: Box, tall: boolean): NonNullable<MapLink["sides"]>["wide"] => {
  const across: NonNullable<MapLink["sides"]>["wide"] | undefined =
    a.x + a.w <= b.x ? ["right", "left"] : b.x + b.w <= a.x ? ["left", "right"] : undefined;
  const along: NonNullable<MapLink["sides"]>["wide"] | undefined =
    a.y + a.h <= b.y ? ["bottom", "top"] : b.y + b.h <= a.y ? ["top", "bottom"] : undefined;
  return (tall ? (along ?? across) : (across ?? along)) ?? ["right", "left"];
};

/** A heading over the side panel, and for every part (by name) what goes wrong and a real tool. */
export const detailed = (map: WorkflowMap, heading: string, more: Record<string, [down: string, tool: string]>): WorkflowMap => ({
  ...map,
  heading,
  levels: map.levels.map((level) => ({
    ...level,
    parts: level.parts.map((p) => ({ ...p, down: more[p.name][0], tool: more[p.name][1] })),
  })) as WorkflowMap["levels"],
});

export function makeMap(spec: {
  title: string;
  begin: string;
  follow?: string;
  /** Stage width (px) under which the tall phone layout is used. Default 660. */
  tallBelow?: number;
  nodes: Record<string, NodeSpec>;
  wide?: string[];
  tall?: string[];
  /** Exact places, for a picture the column and row forms cannot describe. Groups then need their own too. */
  places?: { wide: Record<string, Box>; tall: Record<string, Box> };
  /** Space between columns, and between phone rows, when the usual does not suit. */
  gaps?: [number, number];
  /** "a>b" is a road for cards, "a~b" a quiet lookup line. A stage can be an end: "key~gate.2". Add "@2-3" for some levels only. */
  links: string[];
  /** Four levels, or one for a picture that shows everything at once. */
  levels: [LevelSpec, LevelSpec, LevelSpec, LevelSpec] | [LevelSpec];
  heading?: string;
  trips: MapTrip[];
  events?: MapEvent[];
  talks?: WorkflowMap["talks"];
  manual?: boolean;
}): WorkflowMap {
  const [col, row] = spec.gaps ?? [GAP.col, GAP.row];
  const places = spec.places ?? {
    wide: placeWide(spec.nodes, spec.wide!, col),
    tall: placeTall(spec.nodes, spec.tall!, row),
  };
  const given: LevelSpec[] = spec.levels;
  const levels = [0, 1, 2, 3].map((i) => given[Math.min(i, given.length - 1)]);
  for (const [id, { body }] of Object.entries(spec.nodes))
    if (body?.type === "group" && !spec.places)
      for (const boxes of [places.wide, places.tall]) {
        const b = around(
          body.of.map((x) => boxes[x]),
          boxes === places.wide ? 13 : 6,
        );
        const head = boxes === places.wide ? 12 : 22;
        boxes[id] = { ...b, y: b.y - head, h: b.h + head };
      }

  const nodes: Record<string, MapNode> = {};
  for (const [id, n] of Object.entries(spec.nodes)) {
    if (!places.wide[id] || !places.tall[id]) throw new Error(`${id} has no place`);
    nodes[id] = {
      title: n.title,
      short: n.short,
      icon: n.icon,
      body: n.body,
      show: n.show,
      wide: places.wide[id],
      tall: places.tall[id],
    };
  }

  const view = (level: number, kind: "wide" | "tall"): Box => {
    const here = Object.values(nodes).filter((n) => n.show[0] <= level && n.show[1] >= level);
    const b = around(
      here.map((n) => n[kind]),
      kind === "wide" ? 16 : 10,
    );
    if (level < 2 && spec.follow) b.h += kind === "wide" ? 18 : 32;
    // A small component is not blown up to fill the stage.
    const least = kind === "wide" ? 400 : 300;
    return b.w < least ? { ...b, x: b.x - (least - b.w) / 2, w: least } : b;
  };

  return {
    kind: "workflow-map",
    title: spec.title,
    begin: spec.begin,
    follow: spec.follow,
    tallBelow: spec.tallBelow,
    talks: spec.talks,
    manual: spec.manual,
    nodes,
    links: spec.links.map((text): MapLink => {
      const [road, levels] = text.split("@");
      const quiet = road.includes("~");
      const [from, to] = road.split(quiet ? "~" : ">");
      const [a, b] = [nodes[from.split(".")[0]], nodes[to.split(".")[0]]];
      if (!a || !b) throw new Error(`link ${text}`);
      const only = levels?.split("-").map((n) => Number(n) - 1);
      return {
        from,
        to,
        quiet: quiet || undefined,
        show: only ? [only[0], only.at(-1)!] : [Math.max(a.show[0], b.show[0]), Math.min(a.show[1], b.show[1])],
        // Exact places put phone columns side by side, so there a link leaves by the side when it can.
        sides: { wide: sidesOf(a.wide, b.wide, false), tall: sidesOf(a.tall, b.tall, !spec.places) },
      };
    }),
    views: given.length < 4 ? given.length : undefined,
    heading: spec.heading,
    levels: levels.map((l, i) => ({ ...l, wide: view(i, "wide"), tall: view(i, "tall") })) as WorkflowMap["levels"],
    trips: spec.trips
      .map((t) => ({
        ...t,
        stops: t.stops.map((s): Stop => {
          const [id, port] = s.at.split(".");
          const stage = port !== undefined && nodes[id]?.body?.type === "stages";
          return stage ? s : { ...s, hidden: s.hidden ?? true, lights: [id, s.at, ...(s.lights ?? [])] };
        }),
      }))
      .sort((a, b) => a.start - b.start),
    events: [...(spec.events ?? [])].sort((a, b) => a.t - b.t),
  };
}
