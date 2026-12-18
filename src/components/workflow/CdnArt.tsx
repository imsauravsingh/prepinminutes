"use client";

/*
 * CdnArt: the picture of CdnWait. Two cities with users and an edge each, the origin in Mumbai, and a photo that travels
 * along the wires. Every moment is a Scene from cdnRules.ts. Plain SVG; the story is in the caption below.
 */
import { useEffect, useState } from "react";
import a from "./ScaleArt.module.css";
import s from "./CdnArt.module.css";
import type { Leg, Place, Scene } from "./cdnRules";

const hex = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r}L${cx + r * 0.87} ${cy - r / 2}L${cx + r * 0.87} ${cy + r / 2}L${cx} ${cy + r}L${cx - r * 0.87} ${cy + r / 2}L${cx - r * 0.87} ${cy - r / 2}Z`;

const W = {
  delUE: "M230 48H274",
  delUO: "M230 62C280 92 320 108 350 118",
  delEO: "M304 86L352 110",
  delES: "M300 86L310 125",
  nyUE: "M66 232H100",
  nyUO: "M66 238C200 270 300 214 350 186",
  nyEO: "M158 232C250 232 310 196 350 178",
  nyES: "M158 232C230 232 280 185 294 161",
  so: "M334 148H350",
};

function Photo({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect className={s.photoBox} x={x} y={y} width="22" height="16" rx="3" />
      <path className={s.photoHill} d={`M${x + 2} ${y + 14}L${x + 9} ${y + 6}L${x + 14} ${y + 11}L${x + 17} ${y + 8}L${x + 20} ${y + 14}Z`} />
      <circle className={s.photoSun} cx={x + 16} cy={y + 5} r="2.2" />
    </g>
  );
}

function Wire({ d, leg, still }: { d: string; leg: Leg; still: boolean }) {
  if (leg === "idle") return <path className={s.idle} d={d} />;
  return (
    <g>
      <path className={a.flow} data-s={leg === "stop" ? "stop" : leg === "hot" ? "hot" : "go"} d={d} />
      {!still && leg !== "stop" && (
        <g>
          <Photo x={-11} y={-8} />
          <animateMotion dur={leg === "hot" ? "1.1s" : "1.8s"} repeatCount="indefinite" path={d} keyPoints="1;0" keyTimes="0;1" calcMode="linear" />
        </g>
      )}
    </g>
  );
}

function People({ x, y, n, hot }: { x: number; y: number; n: 0 | 1 | 3; hot: boolean }) {
  const xs = n === 3 ? [0, 16, 32] : n === 1 ? [0] : [];
  return (
    <g className={s.person} data-hot={hot || undefined} opacity={n === 0 ? 0.25 : 1}>
      {(n === 0 ? [0] : xs).map((dx) => (
        <g key={dx} transform={`translate(${x + dx} ${y})`}>
          <circle cx="10" cy="6" r="5.5" />
          <path d="M1 26c0-8 4-12 9-12s9 4 9 12z" />
        </g>
      ))}
    </g>
  );
}

function Chip({ x, y, p }: { x: number; y: number; p: Place }) {
  if (!p.ms) return null;
  const w = p.ms.length * 7.4 + 16;
  return (
    <g>
      <rect className={s.chip} data-bad={p.bad || undefined} x={x} y={y} width={w} height="20" rx="10" />
      <text className={s.chipText} x={x + w / 2} y={y + 14.5} textAnchor="middle">
        {p.ms}
      </text>
    </g>
  );
}

function Edge({ cx, cy, p, ghost }: { cx: number; cy: number; p: Place; ghost: boolean }) {
  const st = ghost ? "none" : p.edge;
  return (
    <g>
      <path className={s.hex} data-s={st} d={hex(cx, cy, 31)} />
      {ghost ? (
        <text className={s.tag} x={cx} y={cy + 4} textAnchor="middle" opacity="0.55">no CDN</text>
      ) : (
        <>
          {(st === "fresh" || st === "new" || st === "stale") && <Photo x={cx - 11} y={cy - 20} />}
          {p.tag && (
            <text className={s.tag} data-bad={p.tag === "old" || p.tag === "never" || p.tag === "removed" || undefined} x={cx} y={cy + (st === "fresh" || st === "new" || st === "stale" ? 12 : 4)} textAnchor="middle">
              {p.tag}
            </text>
          )}
          {!p.tag && st === "empty" && (
            <text className={s.tag} x={cx} y={cy + 4} textAnchor="middle" opacity="0.6">empty</text>
          )}
        </>
      )}
      <text className={s.cap} x={cx} y={cy - 37} textAnchor="middle">Edge</text>
    </g>
  );
}

export function CdnArt({ scene: v, label }: { scene: Scene; label?: string }) {
  const [still, setStill] = useState(true);
  useEffect(() => {
    const id = requestAnimationFrame(() => setStill(matchMedia("(prefers-reduced-motion: reduce)").matches));
    return () => cancelAnimationFrame(id);
  }, []);
  const via = v.shield ? { del: W.delES, ny: W.nyES } : { del: W.delEO, ny: W.nyEO };
  const o = v.origin;
  return (
    <figure className={a.fig}>
      <svg viewBox="0 0 460 290" role="img" aria-label={`${label ?? "CDN"}: ${v.note}`}>
        {/* wires first, so shapes sit on top */}
        {v.cdn ? (
          <>
            <Wire d={W.delUE} leg={v.del.ue} still={still} />
            <Wire d={W.nyUE} leg={v.ny.ue} still={still} />
            <Wire d={via.del} leg={v.del.eo} still={still} />
            <Wire d={via.ny} leg={v.ny.eo} still={still} />
          </>
        ) : (
          <>
            <Wire d={W.delUO} leg={v.del.ue} still={still} />
            <Wire d={W.nyUO} leg={v.ny.ue} still={still} />
          </>
        )}
        {v.shield && <Wire d={W.so} leg={v.so} still={still} />}

        <text className={s.city} x="170" y="18">Delhi · 1,150 km</text>
        <People x={170} y={32} n={v.del.users} hot={!!v.del.bad || v.del.ue === "hot"} />
        <Chip x={170} y={66} p={v.del} />
        <Edge cx={300} cy={56} p={v.del} ghost={!v.cdn} />

        <text className={s.city} x="14" y="284">New York · 12,500 km</text>
        <People x={14} y={216} n={v.ny.users} hot={!!v.ny.bad || v.ny.ue === "hot"} />
        <Chip x={14} y={190} p={v.ny} />
        <Edge cx={128} cy={232} p={v.ny} ghost={!v.cdn} />

        {v.shield && (
          <g>
            <path className={s.shield} d={hex(312, 148, 23)} />
            <text className={s.tag} style={{ fontSize: 9.5 }} x="312" y="151.5" textAnchor="middle">Shield</text>
          </g>
        )}

        <g data-s={o.st}>
          <rect className={s.origin} x="350" y="100" width="100" height="96" rx="10" />
          <text className={s.nameT} x="360" y="117">Origin</text>
          <text className={s.cap} x="360" y="134">Mumbai</text>
          <Photo x={360} y={142} />
          {o.file === "v2" && <text className={s.tag} x="386" y="153">new</text>}
          {o.asks && <text className={s.asks} x="360" y="173">{o.asks}</text>}
          <rect className={a.load} x="360" y="180" width="80" height="7" rx="3.5" />
          <rect className={a.loadFill} x="360" y="180" width={(80 * o.load) / 100} height="7" rx="3.5" />
        </g>
      </svg>
      <figcaption className={a.legend}>
        <span>{v.note}</span>
      </figcaption>
    </figure>
  );
}
