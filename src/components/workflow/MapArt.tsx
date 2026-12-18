import type { Box } from "./layout";
import type { MapBody } from "./mapTypes";
import { pen } from "./pen";
import { clamp, inOut } from "./timing";

type Art = Extract<MapBody, { type: "postcard" | "tunnel" }>;
const { text, rect } = pen(1);
/** 0 before `from`, 1 after `to`. */
const along = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const mixed = (a: number, b: number, p: number) => a + (b - a) * inOut(p);

/** One of the two ends: a name, one word to a line. */
const end = (x: number, y: number, w: number, h: number, name: string, note?: string) => {
  const words = [...name.split(" "), ...(note ? [note] : [])];
  return (
    <g>
      {rect({ x, y, w, h }, "art-end", 7)}
      {words.map((word, i) => (
        <g key={word}>
          {text({ x: x + w / 2, y: y + h / 2 + 4 + (i - (words.length - 1) / 2) * 12, a: "middle" }, word, 1, {
            size: 10.5,
            kind: note && i === words.length - 1 ? "note-mono" : "core",
          })}
        </g>
      ))}
    </g>
  );
};

/** An open postcard: everything written on it can be read. */
const postcard = (cx: number, cy: number, w: number, h: number, lines: string[]) => (
  <g data-art="postcard">
    {rect({ x: cx - w / 2, y: cy - h / 2, w, h }, "art-card", 3)}
    {rect({ x: cx + w / 2 - 13, y: cy - h / 2 + 3, w: 10, h: 11 }, "art-stamp", 1)}
    {lines.map((line, i) => (
      <g key={line}>
        {text({ x: cx - w / 2 + 6, y: cy + 4 + (i - (lines.length - 1) / 2) * 13, a: "start" }, line, 1, {
          size: Math.min(10, (w - 20) / (line.length * 0.62)),
          kind: "note-mono",
        })}
      </g>
    ))}
  </g>
);

const lock = (x: number, y: number, shut: boolean) => (
  <g data-art={shut ? "locked" : "open"}>
    <path d={`M${x - 4},${y}v-4a4,4 0 0 1 8,0v${shut ? 4 : 0}`} data-line="line" />
    {rect({ x: x - 7, y, w: 14, h: 11 }, shut ? "art-end" : "art-card", 2)}
  </g>
);

/** The inside of a protocol lane. It is drawn in screen pixels, so its words keep their size on any stage. */
export function MapArt({ body, area, t, u }: { body: Art; area: Box; t: number; u: number }) {
  const W = area.w / u;
  const H = area.h / u;
  const side = clamp(W * 0.16, 56, 92);
  const [x0, x1] = [side + 6, W - side - 6];
  const mid = (x0 + x1) / 2;
  const top = 18;
  const say = (value: string, bad = false, y = 9) =>
    text({ x: W / 2, y, a: "middle" }, value, 1, {
      size: Math.min(10.5, W / (value.length * 0.58)),
      kind: bad ? "bad" : "core",
    });
  const frame = (content: React.ReactNode) => (
    <g data-art={body.type} transform={`translate(${area.x} ${area.y}) scale(${u})`}>
      {content}
    </g>
  );
  const ends = (height: number, notes: (string | undefined)[] = []) => (
    <>
      {end(0, top + (H - top - height) / 2, side, height, body.ends[0], notes[0])}
      {end(W - side, top + (H - top - height) / 2, side, height, body.ends[1], notes[1])}
    </>
  );

  if (body.type === "postcard") {
    const w = Math.min(124, (x1 - x0) * 0.72);
    const h = Math.min(46, H - top - 4);
    const cy = top + (H - top) / 2;
    const [from, to] = [x0 + w / 2, x1 - w / 2];
    const back = t >= 5;
    // out, a stop in the middle where it is read, then on; the reply comes back later
    const x = back
      ? mixed(to, from, along(t, 5, 8.5))
      : t < 1.4
        ? mixed(from, mid, along(t, 0, 1.4))
        : mixed(mid, to, along(t, 2.8, 4));
    const read = t >= 1.4 && !back;
    return frame(
      <>
        {say(read ? `${body.reader} reads it: ${body.lines.at(-1)}` : `${body.reader} can read it`, read)}
        <path d={`M${x0},${cy}H${x1}`} data-flow="" />
        {ends(Math.min(52, H - top))}
        {postcard(x, cy, w, h, back ? [body.reply] : body.lines)}
      </>,
    );
  }

  // tunnel
  const high = Math.min(52, H - top - 16);
  const cy = top + 4 + high / 2;
  const tube = (
    <>
      {rect({ x: x0, y: cy - high / 2, w: x1 - x0, h: high }, "pipe", 0)}
      {[x0, x1].map((cx) => (
        <ellipse key={cx} cx={cx} cy={cy} rx={6} ry={high / 2} data-box="pipe-mouth" />
      ))}
    </>
  );
  const foot = cy + high / 2 + 13;
  const chip = (x: number, label: string, kind: string, w: number) => (
    <g>
      {rect({ x: x - w / 2, y: cy - 9, w, h: 18 }, kind, 4)}
      {text({ x, y: cy + 3.5, a: "middle" }, label, 1, { size: 10, kind: "core" })}
    </g>
  );
  const travel = (from: number, to: number, a: number, b: number, w: number) =>
    mixed(from === 0 ? x0 + w / 2 + 6 : x1 - w / 2 - 6, to === 0 ? x0 + w / 2 + 6 : x1 - w / 2 - 6, along(t, a, b));

  if (body.lines) {
    const w = Math.min(112, (x1 - x0) * 0.66);
    const back = t >= 5;
    const x = back ? travel(1, 0, 5, 8.5, w) : travel(0, 1, 0.4, 4, w);
    return frame(
      <>
        {say(body.reader)}
        {tube}
        {ends(Math.min(52, H - top), [undefined, t >= 4 ? "reads" : undefined])}
        {postcard(x, cy, w, Math.min(40, high - 8), back && body.reply ? [body.reply] : body.lines)}
        {lock(mid, foot - 6, true)}
      </>,
    );
  }
  const steps = body.steps ?? [];
  const at = t < 1.8 ? 0 : t < 3.8 ? 1 : t < 5 ? 2 : 3;
  const w = Math.min(84, (x1 - x0) * 0.6);
  return frame(
    <>
      {say(body.reader)}
      {tube}
      {ends(Math.min(52, H - top))}
      {at === 0 && chip(travel(0, 1, 0, 1.6, w), "Hello", "art-card", w)}
      {at === 1 && chip(travel(1, 0, 1.8, 3.6, w), "certificate", "art-stamp", w)}
      {at === 2 && chip(mid, "same keys", "art-end", w)}
      {at === 3 &&
        [0, 1].map((i) => <g key={i}>{chip(travel(i, 1 - i, 5 + i * 0.8, 8.6 + i * 0.8, 52), "x9#k", "message", 52)}</g>)}
      {lock(mid - (steps[at] ?? "").length * 3.2 - 14, foot - 4, at >= 2)}
      {text({ x: mid, y: foot + 4, a: "middle" }, steps[at] ?? "", 1, { size: 10.5, kind: "step-on" })}
    </>,
  );
}
