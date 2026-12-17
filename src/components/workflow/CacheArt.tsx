"use client";

/*
 * CacheArt: the picture of CacheWait. A user, the App, a Cache shelf with up to 3 items, and the Database. Plain SVG.
 * Every moment is a Scene from cacheRules.ts; the story is in the caption below the picture.
 */
import a from "./ScaleArt.module.css";
import s from "./CacheArt.module.css";
import type { Cell, Leg, Scene } from "./cacheRules";

const CX = 214;
const CW = 176;
const CY = 14;
const CH = 96;
const DY = 168;
const DH = 80;

function Wire({ d, leg }: { d: string; leg: Leg }) {
  return leg === "idle" ? (
    <path className={s.idle} d={d} />
  ) : (
    <path className={a.flow} data-s={leg === "stop" ? "stop" : leg === "hot" ? "hot" : "go"} d={d} />
  );
}

function Item({ c, i }: { c: Cell; i: number }) {
  const x = CX + 6 + i * 56;
  const y = CY + 32;
  const mid = x + 26;
  return (
    <g>
      <rect className={s.cell} data-s={c.s} x={x} y={y} width="52" height="56" rx="7" />
      <text className={s.k} x={mid} y={y + 17} textAnchor="middle">{c.k}</text>
      {c.s === "empty" && <text className={s.sub} x={mid} y={y + 33} textAnchor="middle">empty</text>}
      {c.s === "out" && <text className={s.old} x={mid} y={y + 33} textAnchor="middle">removed</text>}
      {c.s !== "empty" && c.s !== "out" && c.v && (
        <text className={s.v} x={mid} y={y + 33} textAnchor="middle">{c.v}</text>
      )}
      {c.s !== "empty" && c.s !== "out" && !c.v && c.use && (
        <text className={s.v} x={mid} y={y + 33} textAnchor="middle">{c.use}</text>
      )}
      {c.s === "stale" && <text className={s.old} x={mid} y={y + 47} textAnchor="middle">old price</text>}
      {c.ago && c.s !== "out" && <text className={s.sub} x={mid} y={y + 47} textAnchor="middle">{c.ago}</text>}
      {c.ttl !== undefined && c.s !== "stale" && (
        <>
          <rect className={s.ttlBack} x={x + 6} y={y + 45} width="40" height="4" rx="2" />
          <rect className={s.ttl} x={x + 6} y={y + 45} width={40 * c.ttl} height="4" rx="2" />
        </>
      )}
      {c.ttl !== undefined && c.s === "stale" && (
        <>
          <rect className={s.ttlBack} x={x + 6} y={y + 50} width="40" height="3" rx="1.5" />
          <rect className={s.ttl} x={x + 6} y={y + 50} width={40 * c.ttl} height="3" rx="1.5" />
        </>
      )}
    </g>
  );
}

export function CacheArt({ scene: v, label }: { scene: Scene; label?: string }) {
  const ys = v.users === 3 ? [98, 134, 170] : [134];
  return (
    <figure className={a.fig}>
      <svg viewBox="0 0 420 270" role="img" aria-label={`${label ?? "Cache"}: ${v.note}`}>
        <g className={s.person} data-hot={v.users === 3 || undefined}>
          {ys.map((y) => (
            <g key={y} transform={`translate(16 ${y})`}>
              <circle cx="10" cy="6" r="5.5" />
              <path d="M1 26c0-8 4-12 9-12s9 4 9 12z" />
            </g>
          ))}
        </g>
        {v.usersLabel && <text className={a.tiny} x="6" y="214">{v.usersLabel}</text>}
        <Wire d="M46 150H92" leg={v.u} />

        <g data-s={v.app}>
          <rect className={a.slot} x="92" y="118" width="64" height="64" rx="10" />
          <circle className={a.led} cx="104" cy="130" r="3.5" />
          <text className={a.name} x="124" y="155" textAnchor="middle">App</text>
        </g>

        <Wire d="M156 140C186 140 186 62 214 62" leg={v.cacheOn ? v.c : "idle"} />
        <Wire d="M156 160C186 160 186 222 214 222" leg={v.d} />

        {v.cacheOn ? (
          <g data-s={v.cacheSt}>
            <rect className={s.shelf} x={CX} y={CY} width={CW} height={CH} rx="10" />
            <text className={a.name} x={CX + 10} y={CY + 20}>Cache</text>
            {v.cacheMs && (
              <text className={s.ms} x={CX + CW - 10} y={CY + 20} textAnchor="end">{v.cacheMs}</text>
            )}
            {v.cells.map((c, i) => (
              <Item key={i} c={c} i={i} />
            ))}
          </g>
        ) : (
          <g>
            <rect className={s.ghostBox} x={CX} y={CY} width={CW} height={CH} rx="10" />
            <text className={s.noCache} x={CX + CW / 2} y={CY + CH / 2 + 5} textAnchor="middle">No cache</text>
          </g>
        )}

        <g data-s={v.dbSt}>
          <path className={s.dbBody} d={`M${CX} ${DY}v${DH}a${CW / 2} 12 0 0 0 ${CW} 0v-${DH}`} />
          <ellipse className={s.dbTop} cx={CX + CW / 2} cy={DY} rx={CW / 2} ry="12" />
          <text className={a.name} x={CX + 12} y={DY + 36}>Database</text>
          {v.dbMs && <text className={s.ms} x={CX + CW - 12} y={DY + 36} textAnchor="end">{v.dbMs}</text>}
          <text className={s.v} x={CX + CW / 2} y={DY + 55} textAnchor="middle">{v.dbValue}</text>
          {v.dbLoad !== undefined && (
            <>
              <rect className={a.load} x={CX + 28} y={DY + 63} width="120" height="7" rx="3.5" />
              <rect className={a.loadFill} x={CX + 28} y={DY + 63} width={(120 * v.dbLoad) / 100} height="7" rx="3.5" />
            </>
          )}
        </g>
      </svg>
      <figcaption className={a.legend}>
        <span>{v.note}</span>
      </figcaption>
    </figure>
  );
}
