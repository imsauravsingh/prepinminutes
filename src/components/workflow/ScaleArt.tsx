"use client";

/*
 * ScaleArt: the pictures of ScaleWait. "up" draws people, one server tower that grows taller, and a gauge that shows the demand
 * against the server's room, so the ceiling can be seen. "out" draws people, a load balancer, and a rack of small servers that
 * grows by one; a broken server is crossed out and the rest carry on. Plain SVG; the sentences are in the caption under it.
 */
import { LARGE, NORMAL, SMALL } from "./scaleRules";
import styles from "./ScaleArt.module.css";

const fmt = (n: number) => n.toLocaleString("en-US");
const GAUGE_MAX = 600;

/** A row of little people: one for about every 60 orders a minute. */
function Crowd({ n, x, y, cols, hot }: { n: number; x: number; y: number; cols: number; hot?: boolean }) {
  return (
    <g className={styles.crowd} data-hot={hot || undefined}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${x + (i % cols) * 30}, ${y + Math.floor(i / cols) * 36})`}>
          <circle cx="10" cy="6" r="5.5" />
          <path d="M1 26c0-8 4-12 9-12s9 4 9 12z" />
        </g>
      ))}
    </g>
  );
}

function Smoke({ x, y }: { x: number; y: number }) {
  return (
    <g className={styles.smoke} aria-hidden>
      <circle cx={x} cy={y} r="6" />
      <circle cx={x + 9} cy={y - 12} r="8" />
      <circle cx={x - 4} cy={y - 26} r="6" />
    </g>
  );
}

/** One slot of a server: a flat box with two lights and a few air slits. */
function Slot({ x, y, w, h, s }: { x: number; y: number; w: number; h: number; s: "ok" | "hot" | "down" }) {
  return (
    <g data-s={s}>
      <rect className={styles.slot} x={x} y={y} width={w} height={h} rx="6" />
      <circle className={styles.led} cx={x + 12} cy={y + h / 2 - 7} r="3.5" />
      <circle className={styles.led} cx={x + 12} cy={y + h / 2 + 7} r="3.5" data-b />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} className={styles.slit} x1={x + w - 50 + i * 10} y1={y + 9} x2={x + w - 50 + i * 10} y2={y + h - 9} />
      ))}
    </g>
  );
}

const Cross = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <path className={styles.cross} d={`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`} />
);

/** Vertical scaling: one server that gets taller. */
export function UpArt({ stage, peak }: { stage: string; peak: number }) {
  const large = stage === "bigger" || stage === "crash";
  const cap = large ? LARGE : SMALL;
  const traffic = stage === "start" ? NORMAL : peak;
  const down = stage === "crash";
  const over = !down && traffic > cap;
  const s = down ? "down" : over ? "hot" : "ok";
  const slots = large ? 4 : 1;
  const base = 232;
  const top = base - slots * 46 + 4;
  const g = { y: 28, h: 204 };
  const at = (v: number) => g.y + g.h - (Math.min(v, GAUGE_MAX) / GAUGE_MAX) * g.h;
  const served = down ? 0 : Math.min(traffic, cap);
  const dropped = down ? traffic : Math.max(0, traffic - cap);
  return (
    <figure className={styles.fig}>
      <svg viewBox="0 0 420 260" role="img" aria-label={`One ${large ? "large" : "small"} server with ${fmt(traffic)} orders a minute coming in`}>
        <text className={styles.cap} x="10" y="18">Orders</text>
        <Crowd n={Math.min(10, Math.max(1, Math.round(traffic / 60)))} x={10} y={32} cols={2} hot={over || down} />
        <path className={styles.flow} data-s={down ? "stop" : over ? "hot" : "go"} d="M78 130H168" />
        <path className={styles.head} d="M160 122l10 8l-10 8" data-s={down ? "stop" : "go"} />

        <text className={styles.cap} x="172" y={top - 8}>
          {large ? "Large server" : "Small server"}
        </text>
        <g className={styles.tower} data-s={s}>
          {Array.from({ length: slots }, (_, i) => (
            <Slot key={i} x={172} y={base - (i + 1) * 46 + 4} w={116} h={42} s={s} />
          ))}
        </g>
        {down && <Cross x={230} y={(top + base) / 2} r={18} />}
        {down && <Smoke x={246} y={top - 22} />}
        {large && !down && (
          <g>
            <path className={styles.ghost} d={`M172 ${top - 32}h116`} />
            <text className={styles.tiny} x="172" y={top - 38}>
              no bigger server exists
            </text>
          </g>
        )}

        <text className={styles.cap} x="318" y="18">Room</text>
        <rect className={styles.gauge} x="326" y={g.y} width="30" height={g.h} rx="5" />
        <rect className={styles.fill} data-s={s} x="326" y={at(served)} width="30" height={g.y + g.h - at(served)} rx="5" />
        {dropped > 0 && (
          <rect className={styles.lost} x="326" y={at(served + dropped)} width="30" height={at(served) - at(served + dropped)} />
        )}
        <path className={styles.limit} d={`M318 ${at(cap)}H364`} />
        <text className={styles.num} x="368" y={at(cap) + 4}>
          {fmt(cap)}
        </text>
        {traffic !== cap && (
          <text className={styles.demand} x="368" y={Math.min(g.y + g.h - 2, Math.max(g.y + 10, at(traffic) + 4))}>
            {fmt(traffic)} in
          </text>
        )}
      </svg>
      <figcaption className={styles.legend}>
        <span>Taller bar = more orders a minute. The line is the server's room.</span>
        {dropped > 0 && <b data-bad>{fmt(dropped)} orders a minute are lost</b>}
      </figcaption>
    </figure>
  );
}

/** Horizontal scaling: a load balancer and a rack of small servers. */
export function OutArt({ stage, peak, boxes }: { stage: string; peak: number; boxes: number }) {
  const n = stage === "start" || stage === "busy" ? 1 : boxes;
  const broken = stage === "crash";
  const alive = broken ? n - 1 : n;
  const traffic = stage === "start" ? NORMAL : peak;
  const each = traffic / alive;
  const share = Math.min(100, (each / SMALL) * 100);
  const y0 = (320 - (n * 50 - 10)) / 2;
  const pos = (i: number) => ({ x: 248, y: y0 + i * 50 });
  return (
    <figure className={styles.fig}>
      <svg viewBox="0 0 420 320" role="img" aria-label={`A load balancer sharing ${fmt(traffic)} orders a minute over ${alive} working servers`}>
        <text className={styles.cap} x="10" y="18">Orders</text>
        <Crowd n={Math.min(6, Math.max(1, Math.round(traffic / 90)))} x={10} y={32} cols={2} />
        <path className={styles.flow} data-s="go" d="M70 160H92" />

        <g className={styles.balancer}>
          <path d="M100 128l22-14h26l22 14v64l-22 14h-26l-22-14z" transform="translate(-4 10)" />
          <path className={styles.split} d="M104 160h24m0 0l18-20m-18 20h18m-18 0l18 20" />
        </g>
        <text className={styles.cap} x="82" y="236">Load balancer</text>

        {Array.from({ length: n }, (_, i) => {
          const p = pos(i);
          const dead = broken && i === 0;
          return (
            <g key={i}>
              <path
                className={styles.flow}
                data-s={dead ? "stop" : "go"}
                d={`M150 160C200 160 196 ${p.y + 20} ${p.x} ${p.y + 20}`}
              />
              <g data-s={dead ? "down" : share >= 100 ? "hot" : "ok"}>
                <rect className={styles.slot} x={p.x} y={p.y} width="160" height="40" rx="7" />
                <circle className={styles.led} cx={p.x + 11} cy={p.y + 14} r="3.5" />
                <circle className={styles.led} cx={p.x + 11} cy={p.y + 27} r="3.5" data-b />
                <text className={styles.name} x={p.x + 24} y={p.y + 25}>
                  App {i + 1}
                </text>
                <rect className={styles.load} x={p.x + 76} y={p.y + 16} width="74" height="8" rx="4" />
                <rect
                  className={styles.loadFill}
                  x={p.x + 76}
                  y={p.y + 16}
                  width={dead ? 0 : (74 * share) / 100}
                  height="8"
                  rx="4"
                />
              </g>
              {dead && <Cross x={p.x + 80} y={p.y + 20} r={13} />}
              {dead && <Smoke x={p.x + 138} y={p.y - 2} />}
              {i === n - 1 && n > 1 && !broken && stage === "grow" && (
                <g className={styles.spare}>
                  <rect x={p.x + 108} y={p.y - 8} width="44" height="16" rx="8" />
                  <text x={p.x + 130} y={p.y + 4} textAnchor="middle">
                    spare
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className={styles.legend}>
        <span>
          {broken
            ? `The balancer skips the broken server. The other ${alive} take ${fmt(Math.round(each))} orders a minute each.`
            : n > 1
              ? `The balancer shares the orders: about ${fmt(Math.round(each))} a minute for each of ${n} servers.`
              : stage === "busy"
                ? "One server is full. The balancer is ready for more."
                : "One server for now. The balancer is ready for more."}
        </span>
      </figcaption>
    </figure>
  );
}
