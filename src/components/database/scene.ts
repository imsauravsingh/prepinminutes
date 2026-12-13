import type { DatabaseFrame, DatabaseTable } from "./types";

/**
 * Every moving thing is a node with a real position on one shared canvas. A frame is turned into a set of
 * nodes, and the stage moves each node from where it is to where the next frame puts it.
 */
export type NodeKind = "zone" | "slab" | "row" | "cut" | "app" | "skeleton" | "card" | "packet" | "callout";
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface SceneNode extends Rect {
  id: string;
  kind: NodeKind;
  zone: string;
  /** Node this one flies out of when it first appears. */
  from?: string;
  text?: string;
  sub?: string;
  cells?: (string | number | null)[];
  columns?: string[];
  widths?: number[];
  state?: "picked" | "cut" | "new" | "wrong" | "ok" | "warn" | "request" | "response" | "session" | "result";
  /** Frame a click on this node shows. */
  opens?: number;
  dim?: boolean;
  /** Position in its list, used for staggering. */
  order?: number;
}
export interface Scene {
  nodes: Map<string, SceneNode>;
  zones: Map<string, Rect>;
  bounds: Rect;
  /** Chains only: dotted lines on show, as "row node>zone node". */
  dotted?: string[];
}

export const ROW = { height: 30, pitch: 36 };
const CHAR = 8.1;
/** Chains hold sentences, not values: more room per letter so none is cut. */
const CHAIN_CHAR = 9.2;
const HEAD = 72;
const LABEL = 28;
const PAD = 12;
const GAP = 44;
const CUT = 26;
const WIRE = 46;
const APP = { width: 240, head: 78, card: 44, pitch: 52 };

const same = (a: DatabaseTable["rows"][number]["cells"], b: typeof a) => a.length === b.length && a.every((v, i) => v === b[i]);

interface Panel {
  zone: string;
  label: string;
  width: number;
  height: number;
  widths: number[];
}

function measure(tables: DatabaseTable[], cuts: number, char = CHAR) {
  const columns = tables[0].columns;
  const natural = columns.map((name, i) =>
    Math.max(
      48,
      ...[name, ...tables.flatMap((t) => t.rows.map((r) => String(r.cells[i] ?? "NULL")))].map((v) => v.length * char + 18),
    ),
  );
  const sum = natural.reduce((a, b) => a + b, 0);
  const inner = Math.max(214, sum);
  const rows = Math.max(1, ...tables.map((t) => t.rows.length));
  return { width: inner + 20, widths: natural.map((w) => (w / sum) * inner), height: HEAD + rows * ROW.pitch + cuts * CUT + 8 };
}

/** Panel sizes come from every frame of the scenario, so no panel changes size while its rows are moving. */
const isChain = (frames: DatabaseFrame[]) => frames.some((f) => f.tables.some((t) => t.linkFrom));
const zoneLabel = (t: DatabaseTable) =>
  t.zoneLabel ?? (t.role === "session" ? "Session" : t.role === "result" ? "Query result" : "Database");

function panelsOf(frames: DatabaseFrame[]): Panel[] {
  if (isChain(frames)) {
    const names = new Map<string, DatabaseTable>();
    for (const f of frames) for (const t of f.tables) if (!names.has(t.name)) names.set(t.name, t);
    return [...names.values()].map((t) => ({
      zone: t.name,
      label: zoneLabel(t),
      ...measure(
        frames.flatMap((f) => f.tables.filter((other) => other.name === t.name)),
        0,
        CHAIN_CHAR,
      ),
    }));
  }
  const deliveries = frames.flatMap((f) => (f.delivery ? [f.delivery] : []));
  if (!deliveries.length) {
    return frames[0].tables.map((t, i) => ({
      zone: t.name,
      label: zoneLabel(t),
      ...measure(
        frames.flatMap((f) => f.tables[i] ?? []),
        0,
      ),
    }));
  }
  const cards = Math.max(2, ...deliveries.map((d) => d.result?.rows.length ?? 0));
  const cuts = Math.max(0, ...deliveries.map((d) => (d.result ? cutsOf(d).length : 0)));
  return [
    {
      zone: "source",
      label: "Database",
      ...measure(
        frames.map((f) => f.tables[0]),
        0,
      ),
    },
    {
      zone: "result",
      label: "Query result",
      ...measure(
        deliveries.map((d) => d.ranked),
        cuts,
      ),
    },
    { zone: "app", label: "App", width: APP.width, widths: [], height: APP.head + cards * APP.pitch + 6 },
  ];
}

function cutsOf({ ranked, result, offset, limit }: NonNullable<DatabaseFrame["delivery"]>) {
  if (!result || offset === undefined || limit === undefined) return [];
  return [
    ...(offset > 0 ? [{ after: offset, text: `OFFSET ${offset}` }] : []),
    ...(offset + limit < ranked.rows.length ? [{ after: offset + limit, text: `LIMIT ${limit}` }] : []),
  ];
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function buildScene(frames: DatabaseFrame[], index: number, stacked: boolean): Scene {
  const frame = frames[index];
  const before = frames[index - 1];
  const panels = panelsOf(frames);
  const chain = isChain(frames);
  const nodes = new Map<string, SceneNode>();
  const zones = new Map<string, Rect>();
  const add = (node: SceneNode) => nodes.set(node.id, node);

  const top = frames.some((f) => f.delivery?.packet) ? WIRE : 0;
  const widest = Math.max(...panels.map((p) => p.width));
  const tallest = Math.max(...panels.map((p) => p.height));
  let x = 0;
  let y = top;
  const inner = new Map<string, Rect>();
  // A chain closes up around the tables this frame has, so none of them can fall outside the view.
  for (const panel of chain ? panels.filter((p) => frame.tables.some((t) => t.name === p.zone)) : panels) {
    const width = stacked ? widest : panel.width;
    const zone = { x, y, w: width + PAD * 2, h: LABEL + (stacked || chain ? panel.height : tallest) + PAD };
    zones.set(panel.zone, zone);
    inner.set(panel.zone, { x: x + PAD, y: y + LABEL, w: width, h: panel.height });
    const shown = chain ? frame.tables.find((t) => t.name === panel.zone) : undefined;
    add({ id: `zone/${panel.zone}`, kind: "zone", zone: panel.zone, text: panel.label, dim: shown?.dim, ...zone });
    if (stacked) y += zone.h + GAP;
    else x += zone.w + GAP - PAD;
  }
  const last = [...zones.values()].at(-1)!;
  const tall = chain ? Math.max(...[...zones.values()].map((z) => z.y + z.h)) : last.y + last.h;
  // Stacked chains keep room at the side for the dotted line.
  const bounds = { x: 0, y: 0, w: last.x + last.w + (chain && stacked ? 18 : 0), h: tall };

  function table(
    zone: string,
    t: DatabaseTable,
    count: string,
    options: { cuts?: ReturnType<typeof cutsOf>; from?: string; kept?: Set<string> } = {},
  ) {
    const box = inner.get(zone)!;
    const scale = (box.w - 20) / panels.find((p) => p.zone === zone)!.widths.reduce((a, b) => a + b, 0);
    const widths = panels.find((p) => p.zone === zone)!.widths.map((w) => w * scale);
    add({ id: `slab/${zone}`, kind: "slab", dim: t.dim, state: t.role, zone, text: t.name, sub: count, columns: t.columns, widths, ...box });
    const old =
      zone === "source" ? before?.tables[0] : zone === "result" ? undefined : before?.tables.find((b) => b.name === t.name);
    t.rows.forEach((row, i) => {
      const passed = options.cuts?.filter((c) => c.after <= i).length ?? 0;
      const past = old?.rows.find((r) => r.id === row.id);
      const fresh = old && (!past || !same(past.cells, row.cells));
      add({
        id: `${zone}/${row.id}`,
        kind: "row",
        zone,
        x: box.x + 10,
        y: box.y + HEAD + i * ROW.pitch + passed * CUT,
        w: box.w - 20,
        h: ROW.height,
        cells: row.cells,
        widths,
        order: i,
        opens: row.opens,
        dim: t.dim,
        from: options.from ? `${options.from}/${row.id}` : undefined,
        state: t.wrong?.includes(row.id)
          ? "wrong"
          : fresh
            ? "new"
            : options.kept && !options.kept.has(row.id)
              ? "cut"
              : options.from || t.highlighted?.includes(row.id)
                ? "picked"
                : undefined,
      });
    });
    options.cuts?.forEach((cut, i) =>
      add({
        id: `cut/${cut.text.split(" ")[0]}`,
        kind: "cut",
        zone,
        x: box.x + 4,
        y: box.y + HEAD + cut.after * ROW.pitch + i * CUT - 3,
        w: box.w - 8,
        h: 20,
        text: cut.text,
      }),
    );
  }

  const { delivery } = frame;
  if (!delivery) {
    for (const t of frame.tables) table(t.name, t, t.role ? "" : plural(t.rows.length, "row"));
    for (const { from, to } of frame.flights ?? []) {
      const target = nodes.get(to);
      const [zone, id] = to.split("/");
      const old = before?.tables.find((t) => t.name === zone)?.rows.find((r) => r.id === id);
      if (!target) continue;
      if (!old) {
        target.from = from;
        continue;
      }
      // The stored row keeps its old value until the copy lands on top of it.
      add({ ...target, id: `flight/${to}`, from });
      add({ ...target, cells: old.cells, state: undefined });
    }
  } else {
    const { ranked, result, appTitle, packet } = delivery;
    table("source", frame.tables[0], plural(frame.tables[0].rows.length, "row"));
    const kept = result && new Set(result.rows.map((r) => r.id));
    const total = ranked.rows.length;
    table(
      "result",
      ranked,
      !total
        ? "no rows yet"
        : result && result.rows.length < total
          ? `${result.rows.length} of ${total} rows`
          : plural(total, "row"),
      {
        cuts: cutsOf(delivery),
        from: "source",
        kept,
      },
    );
    const box = inner.get("app")!;
    add({
      id: "app",
      kind: "app",
      zone: "app",
      text: appTitle,
      sub: result ? `Showing ${result.rows.length}` : "Loading…",
      ...box,
    });
    const slot = (i: number) => ({ x: box.x + 12, y: box.y + APP.head + i * APP.pitch, w: box.w - 24, h: APP.card });
    if (result) {
      result.rows.forEach((row, i) =>
        add({
          id: `app/${row.id}`,
          kind: "card",
          zone: "app",
          cells: row.cells,
          columns: result.columns,
          order: i,
          from: `result/${row.id}`,
          ...slot(i),
        }),
      );
    } else {
      [0, 1].forEach((i) => add({ id: `skeleton/${i}`, kind: "skeleton", zone: "app", ...slot(i) }));
    }
    if (packet) {
      const home = packet === "request" ? zones.get("source")! : zones.get("app")!;
      const w = packet === "request" ? 152 : 92;
      const verb = frame.sql.trim().split(/\s/)[0];
      const text = packet === "request" ? `${verb} …` : plural(result?.rows.length ?? total, "row");
      add({
        id: "packet",
        kind: "packet",
        zone: packet === "request" ? "source" : "app",
        text,
        state: packet,
        x: home.x + (home.w - w) / 2,
        y: 4,
        w,
        h: 28,
      });
    }
  }

  frame.callouts?.forEach(({ at, text, tone }) => {
    const box = inner.get(at);
    if (!box) return;
    const bubble = at === "app";
    add({
      id: `callout/${at}/${text}`,
      kind: "callout",
      zone: at,
      text,
      state: tone,
      x: box.x + box.w / 2,
      y: bubble ? box.y - 10 : box.y + box.h + 6,
      w: 0,
      h: 0,
    });
  });
  if (!chain) return { nodes, zones, bounds };
  const dotted = frame.tables.flatMap((t) => (t.linkFrom ?? []).map((from) => `${from}>zone/${t.name}`));
  return { nodes, zones, bounds, dotted };
}
