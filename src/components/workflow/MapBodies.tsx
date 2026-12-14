import type { Box } from "./layout";
import { numberOf, textOf, type stateOf } from "./map";
import { MapArt } from "./MapArt";
import type { MapBody } from "./mapTypes";
import { pen } from "./pen";
import { clamp, ramp } from "./timing";

/** The inside of the components that fill their box. `area` is the room left under the title. */
export function MapBodies({
  id,
  body,
  area,
  state,
  lit,
  t,
  u,
}: {
  id: string;
  body: MapBody;
  area: Box;
  state: ReturnType<typeof stateOf>;
  lit: Set<string>;
  t: number;
  u: number;
}) {
  const { text, rect } = pen(u);
  const { x, y, w, h } = area;
  const fit = (value: string, room: number, size = 11) => Math.min(size, room / (Math.max(1, value.length) * 0.62 * u));
  const count = numberOf(state, id, "count", t);
  const cell = (key: string | number, b: Box, label: string, kind: string) => (
    <g key={key}>
      {rect(b, kind, Math.min(4, b.h / 4))}
      {label &&
        text({ x: b.x + b.w / 2, y: b.y + b.h / 2 + 4 * u, a: "middle" }, label, 1, {
          size: fit(label, b.w - 4 * u),
          kind: kind === "cell-on" ? "step-on" : "note-mono",
        })}
    </g>
  );

  if (body.type === "postcard" || body.type === "tunnel" || body.type === "packets")
    return <MapArt body={body} area={area} t={t} u={u} />;

  if (body.type === "slots") {
    const items = String(textOf(state, id, "items") ?? "")
      .split(" ")
      .filter(Boolean);
    const step = w / body.size;
    const high = Math.min(h, Math.max(24 * u, step * 0.7));
    return Array.from({ length: body.size }, (_, i) =>
      cell(i, { x: x + i * step, y: y + (h - high) / 2, w: step - 4, h: high }, items[i] ?? "", items[i] ? "cell-full" : "cell"),
    );
  }

  if (body.type === "pipe") {
    const cell = state[id]?.items;
    const list = (value: unknown) =>
      String(value ?? "")
        .split(" ")
        .filter(Boolean);
    const [now, was] = [list(cell?.value), list(cell?.was)];
    const moved = cell ? ramp(t, cell.t, 0.45) : 1;
    const high = Math.min(h - 13 * u, 36 * u);
    const mid = y + (h - 13 * u - high) / 2 + high / 2;
    const end = 7 * u;
    const room = w - end * 4;
    const step = room / body.size;
    // The oldest message waits at the right, next to the way out.
    // `back` mirrors it: in on the right, out on the left.
    const flip = (left: number) => (body.back ? 2 * x + w - left - step : left);
    const place = (i: number) => flip(x + w - end * 2 - (i + 1) * step);
    const [enter, out] = [flip(x + end), flip(x + w - end - step)];
    const message = (label: string, left: number, o: number) => (
      <g key={label} opacity={o}>
        {rect({ x: left + 2 * u, y: mid - high / 2 + 5 * u, w: step - 4 * u, h: high - 10 * u }, "message", 3 * u)}
        {text({ x: left + step / 2, y: mid + 4 * u, a: "middle" }, label, 1, {
          size: fit(label, step - 6 * u, 11),
          kind: "step-on",
        })}
      </g>
    );
    const gap = 18 * u;
    const drift = (t * 14 * u) % gap;
    const point = body.back ? -4 * u : 4 * u;
    return (
      <g data-pipe={id}>
        {rect({ x: x + end, y: mid - high / 2, w: w - end * 2, h: high }, "pipe", 0)}
        {Array.from({ length: Math.floor((w - end * 4) / gap) }, (_, i) => (
          <path
            key={i}
            d={`M${x + end * 2 + i * gap + (body.back ? gap - drift : drift)},${mid - 4 * u}l${point},${4 * u}l${-point},${4 * u}`}
            data-flow=""
          />
        ))}
        {[x + end, x + w - end].map((cx) => (
          <ellipse key={cx} cx={cx} cy={mid} rx={end} ry={high / 2} data-box="pipe-mouth" />
        ))}
        {now.map((label, i) => {
          const before = was.indexOf(label);
          const from = before < 0 ? enter : place(before);
          return message(label, from + (place(i) - from) * moved, before < 0 ? moved : 1);
        })}
        {moved < 1 &&
          was.map((label, i) => (now.includes(label) ? null : message(label, place(i) + (out - place(i)) * moved, 1 - moved)))}
        {text({ x: body.back ? x + w : x, y: mid + high / 2 + 12 * u, a: body.back ? "end" : "start" }, "in", 1, {
          size: 10.5,
          kind: "plain",
        })}
        {text(
          { x: body.back ? x : x + w, y: mid + high / 2 + 12 * u, a: body.back ? "start" : "end" },
          w > 130 * u ? "out: oldest first" : "out",
          1,
          {
            size: 10.5,
            kind: "plain",
          },
        )}
      </g>
    );
  }

  if (body.type === "log") {
    const written = Number(textOf(state, id, "count") ?? 0);
    const from = Math.max(0, written - body.size);
    const step = w / body.size;
    const foot = body.readers.length * 14 * u;
    const high = Math.min(h - foot - 4 * u, Math.max(22 * u, step * 0.7));
    return (
      <>
        {Array.from({ length: body.size }, (_, i) =>
          cell(
            i,
            { x: x + i * step, y, w: step - 4, h: high },
            from + i < written ? String(from + i + 1) : "",
            from + i < written ? "cell-full" : "cell",
          ),
        )}
        {body.readers.map((name, k) => {
          // The line under the log reaches the last message this reader has read.
          const read = clamp((numberOf(state, id, name, t) - from) / body.size);
          const line = y + high + 12 * u + k * 14 * u;
          return (
            <g key={name}>
              {read > 0 && rect({ x, y: line + 2 * u, w: Math.max(0, read * w - 4), h: 2.4 * u }, "bar-ok", 1)}
              {text({ x, y: line, a: "start" }, `${name} has read ${textOf(state, id, name) ?? 0}`, 1, {
                size: fit(`${name} has read 00`, w, 10.5),
                kind: "note-mono",
              })}
            </g>
          );
        })}
      </>
    );
  }

  if (body.type === "pool") {
    const cols = Math.min(body.size, Math.max(1, Math.round(Math.sqrt((body.size * w) / Math.max(h, 1)))));
    const rows = Math.ceil(body.size / cols);
    const step = Math.min(w / cols, h / rows);
    return Array.from({ length: body.size }, (_, i) => {
      const at = { cx: x + ((i % cols) + 0.5) * step, cy: y + (Math.floor(i / cols) + 0.5) * step, r: step * 0.36 };
      return (
        <g key={i}>
          <circle {...at} data-token-slot="" />
          <circle {...at} opacity={clamp(count - i)} data-token-full="" />
        </g>
      );
    });
  }

  if (body.type === "states") {
    const step = w / body.items.length;
    const high = Math.min(h, Math.max(26 * u, 24));
    const now = Number(textOf(state, id, "on") ?? 0);
    return body.items.map((name, i) =>
      cell(name, { x: x + i * step, y: y + (h - high) / 2, w: step - 6, h: high }, name, now === i ? "cell-on" : "cell"),
    );
  }

  if (body.type === "gauge") {
    const bad = body.low ? count <= body.warn : count >= body.warn;
    const label = `${Math.round(count * 10) / 10} ${body.unit}`;
    return (
      <>
        {text({ x, y: y + 11 * u, a: "start" }, label, 1, { size: fit(label, w, 12), kind: bad ? "bad" : "note-mono" })}
        {rect({ x, y: y + h - 8, w, h: 7 }, "track", 3)}
        {count > 0 && rect({ x, y: y + h - 8, w: w * clamp(count / body.max), h: 7 }, bad ? "bar-bad" : "bar-ok", 3)}
      </>
    );
  }

  if (body.type === "spans") {
    const step = h / body.items.length;
    return body.items.map((s, i) => {
      const shown = clamp(count - i);
      const bar = Math.max(4, step - 13 * u - 3);
      return (
        <g key={s.label} opacity={0.25 + 0.75 * shown}>
          {text({ x: x + (s.from / body.total) * w * 0.6, y: y + i * step + 10 * u, a: "start" }, s.label, 1, {
            size: 10.5,
            kind: "plain",
          })}
          {rect(
            {
              x: x + (s.from / body.total) * w,
              y: y + i * step + 13 * u,
              w: Math.max(3, ((s.to - s.from) / body.total) * w * shown),
              h: Math.min(bar, 12),
            },
            `bar-${s.tone ?? "ok"}`,
            2,
          )}
        </g>
      );
    });
  }

  if (body.type === "tree") {
    const step = h / body.levels.length;
    const high = Math.min(step * 0.62, Math.max(22 * u, 24));
    const boxes = body.levels.map((pages, k) => {
      const wide = w / pages.length;
      const one = Math.min(wide - 8, w * 0.42);
      return pages.map((name, i) => ({ name, b: { x: x + (i + 0.5) * wide - one / 2, y: y + k * step, w: one, h: high } }));
    });
    let n = 0;
    return boxes.map((pages, k) => (
      <g key={k}>
        {k > 0 &&
          pages.map(({ b }, i) => {
            const parent = boxes[k - 1][Math.floor((i * boxes[k - 1].length) / pages.length)].b;
            return (
              <path key={i} d={`M${parent.x + parent.w / 2},${parent.y + parent.h}L${b.x + b.w / 2},${b.y}`} data-line="line" />
            );
          })}
        {pages.map(({ name, b }) => cell(name, b, name, lit.has(`${id}.${n++}`) ? "cell-on" : "cell-full"))}
      </g>
    ));
  }

  if (body.type === "blocks") {
    const step = w / body.cols;
    const high = h / Math.ceil(body.cells.length / body.cols);
    return body.cells.map((given, i) => {
      const label = String(textOf(state, id, String(i)) ?? given);
      const b = { x: x + (i % body.cols) * step, y: y + Math.floor(i / body.cols) * high, w: step - 4, h: high - 4 };
      return cell(i, b, label, lit.has(`${id}.${i}`) ? "cell-on" : label ? "cell-full" : "cell");
    });
  }
  return null;
}
