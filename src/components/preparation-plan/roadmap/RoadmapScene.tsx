"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { PlanWeek } from "@/hooks/usePlanOverview";
import styles from "./roadmap.module.css";

/**
 * My Plan roadmap: a fixed road with 6 week slots per page (any plan length pages
 * through it), clay scenery, week markers, and a snail that crawls to the
 * candidate's real position. Its speed follows their pace:
 *   ahead → quick glide with sparkles, on track → normal, behind → slow crawl.
 * Wide screens get a tall road winding bottom to top; narrow screens a top-to-bottom one.
 */

export type Pace = "ahead" | "on-track" | "behind";

const PER_PAGE = 6;
const IMG = "/images/roadmap";
const ASSET_V = "?v=1";

type Layout = {
  vbW: number;
  vbH: number;
  path: string;
  /** Week slots as fractions of the road's length. */
  slots: number[];
  start: { x: number; y: number };
  goal: { x: number; y: number };
  snailW: number; // in viewBox units
  scenery: { src: string; x: number; y: number; w: number; cls?: string; z?: number; flip?: boolean }[];
};

const WIDE: Layout = {
  vbW: 1000,
  vbH: 820,
  // Four lanes winding bottom to top: right, left, right, then left to the goal.
  path: "M 110 740 H 770 A 90 90 0 0 0 770 560 H 230 A 90 90 0 0 1 230 380 H 770 A 90 90 0 0 0 770 200 H 300",
  slots: [0.072, 0.173, 0.357, 0.452, 0.685, 0.915],
  start: { x: 64, y: 740 },
  goal: { x: 300, y: 200 },
  snailW: 104,
  scenery: [
    { src: "cloud-hd", x: 620, y: 40, w: 120, cls: "cloud" },
    { src: "cloud-hd", x: 880, y: 90, w: 90, cls: "cloudSlow" },
    { src: "hill-left-hd", x: 140, y: 815, w: 330, z: 0 },
    { src: "hill-right-hd", x: 860, y: 815, w: 330, z: 0 },
    { src: "tree-round-hd", x: 80, y: 330, w: 90, cls: "sway" },
    { src: "tree-tall-hd", x: 950, y: 470, w: 50, cls: "swaySlow" },
    { src: "bush-wide-hd", x: 500, y: 700, w: 140 },
    { src: "bush-small-hd", x: 470, y: 340, w: 80 },
    { src: "tree-round-hd", x: 650, y: 335, w: 60, cls: "swaySlow" },
    { src: "bush-small-hd", x: 935, y: 795, w: 80, flip: true },
  ],
};

const NARROW: Layout = {
  vbW: 400,
  vbH: 900,
  // Six short lanes stacked bottom to top, one week per lane.
  path: "M 70 830 H 330 A 70 70 0 0 0 330 690 H 70 A 70 70 0 0 1 70 550 H 330 A 70 70 0 0 0 330 410 H 70 A 70 70 0 0 1 70 270 H 330 A 70 70 0 0 0 330 130 H 120",
  slots: [0.05, 0.234, 0.418, 0.6, 0.785, 0.935],
  start: { x: 34, y: 830 },
  goal: { x: 78, y: 130 },
  snailW: 78,
  scenery: [
    { src: "cloud-hd", x: 300, y: 50, w: 90, cls: "cloud" },
    { src: "tree-round-hd", x: 200, y: 625, w: 62, cls: "sway" },
    { src: "bush-small-hd", x: 200, y: 345, w: 70 },
    { src: "tree-tall-hd", x: 205, y: 205, w: 38, cls: "swaySlow" },
    { src: "bush-wide-hd", x: 200, y: 495, w: 100 },
    { src: "hill-left-hd", x: 110, y: 900, w: 260, z: 0 },
    { src: "hill-right-hd", x: 300, y: 900, w: 260, z: 0 },
  ],
};

type Pt = { x: number; y: number; angle: number };

export function RoadmapScene({
  weeks,
  currentIndex,
  selectedIndex,
  onSelect,
  progressInWeek,
  pace,
  allDone,
}: {
  weeks: PlanWeek[];
  /** Index of the current week (-1 when the plan hasn't started or has ended). */
  currentIndex: number;
  selectedIndex: number;
  onSelect: (index: number) => void;
  /** 0-1: how far into the current week the candidate is. */
  progressInWeek: number;
  pace: Pace;
  allDone: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [layout, setLayout] = useState<Layout>(WIDE);
  const [pts, setPts] = useState<{ slots: Pt[]; total: number; at: (len: number) => Pt } | null>(null);
  const pageCount = Math.max(1, Math.ceil(weeks.length / PER_PAGE));
  const homePage = Math.floor(Math.max(0, allDone ? weeks.length - 1 : currentIndex) / PER_PAGE);
  const [page, setPage] = useState(homePage);
  const first = page * PER_PAGE;
  const pageWeeks = weeks.slice(first, first + PER_PAGE);
  const isFirstPage = page === 0;
  const isLastPage = page === pageCount - 1;

  // Wide or narrow road, by the space we actually have.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setLayout(e.contentRect.width < 620 ? NARROW : WIDE));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Measure the road: slot positions and directions.
  useLayoutEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    const total = p.getTotalLength();
    const at = (len: number): Pt => {
      const a = p.getPointAtLength(Math.max(0, Math.min(total, len)));
      const b = p.getPointAtLength(Math.max(0, Math.min(total, len + 2)));
      return { x: a.x, y: a.y, angle: Math.atan2(b.y - a.y, b.x - a.x) };
    };
    setPts({ slots: layout.slots.map((f) => at(f * total)), total, at });
  }, [layout]);

  // Where the snail should be on this page (in road length), or null when it's on another page.
  const lastSlotOnPage = pageWeeks.length - 1;
  const targetLen = useMemo(() => {
    if (!pts) return null;
    const lenOf = (i: number) => layout.slots[i] * pts.total;
    if (allDone) return isLastPage ? Math.min(pts.total, lenOf(lastSlotOnPage) + 0.06 * pts.total) : null;
    if (currentIndex < first || currentIndex >= first + PER_PAGE) return null;
    const i = currentIndex - first;
    const nextLen = i < lastSlotOnPage ? lenOf(i + 1) : Math.min(pts.total, lenOf(i) + 0.06 * pts.total);
    // Start just past this week's marker (so its number stays visible) and stop short of the next.
    const gap = nextLen - lenOf(i);
    const startLen = lenOf(i) + gap * 0.28;
    const endLen = Math.max(startLen, nextLen - gap * 0.2);
    return startLen + (endLen - startLen) * Math.max(0, Math.min(1, progressInWeek));
  }, [pts, layout, allDone, isLastPage, lastSlotOnPage, currentIndex, first, progressInWeek]);

  // Crawl from the start of the road to the target; duration follows the pace.
  const [snail, setSnail] = useState<{ moving: boolean; x: number; y: number; dx: number; dy: number } | null>(null);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number }[]>([]);
  const rafRef = useRef(0);
  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    if (targetLen === null || !pts) {
      rafRef.current = requestAnimationFrame(() => setSnail(null));
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = Math.max(0, layout.slots[0] * pts.total - 0.05 * pts.total);
    const dist = Math.max(0, targetLen - from);
    const perUnit = pace === "ahead" ? 1.6 : pace === "behind" ? 4.2 : 2.6; // ms per road unit
    const duration = reduce ? 0 : Math.min(6500, Math.max(900, dist * perUnit));
    const t0 = performance.now();
    let lastSpark = 0;
    const step = (now: number) => {
      const t = duration ? Math.min(1, (now - t0) / duration) : 1;
      const eased = 1 - Math.pow(1 - t, 2.2);
      const len = from + dist * eased;
      const path = pathRef.current;
      if (!path) return;
      const a = path.getPointAtLength(len);
      const b = path.getPointAtLength(Math.min(pts.total, len + 2));
      setSnail({ moving: t < 1, x: a.x, y: a.y, dx: b.x - a.x, dy: b.y - a.y });
      if (pace === "ahead" && t < 1 && now - lastSpark > 90) {
        lastSpark = now;
        setSparkles((s) => [...s.slice(-14), { id: now, x: a.x, y: a.y }]);
      }
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [targetLen, pts, pace, layout]);

  const snailPt = snail;

  // On the last page the road ends just after the last week, where the Goal flag stands.
  const roadEnd = pts ? (isLastPage ? Math.min(pts.total, layout.slots[lastSlotOnPage] * pts.total + 0.07 * pts.total) : pts.total) : 0;
  const goalPt = pts && isLastPage ? pts.at(roadEnd) : null;

  const goPage = useCallback((n: number) => setPage(Math.max(0, Math.min(pageCount - 1, n))), [pageCount]);
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const L = layout;

  // Snail direction: face the way the road goes; tilt a little on the U-turns.
  const facingLeft = snailPt ? snailPt.dx < -0.2 : false;
  const tilt = snailPt ? Math.max(-18, Math.min(18, (Math.atan2(snailPt.dy, Math.abs(snailPt.dx) || 0.001) * 180) / Math.PI / 3)) : 0;
  const status = allDone && isLastPage ? styles.celebrating : snail?.moving ? styles.moving : styles.resting;
  const crawlSpeed = pace === "ahead" ? "0.45s" : pace === "behind" ? "1.1s" : "0.7s";

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={wrapRef}
        className="relative w-full select-none overflow-hidden rounded-3xl bg-gradient-to-b from-[#fdf3ec] via-[#fff8f2] to-[#eef8e3]"
        style={{ aspectRatio: `${L.vbW} / ${L.vbH}` }}
      >
        {/* Scenery */}
        {L.scenery.map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${s.src}-${i}`}
            src={`${IMG}/${s.src}.webp${ASSET_V}`}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`pointer-events-none absolute ${s.cls ? styles[s.cls] : ""}`}
            style={{
              left: pct(s.x - s.w / 2, L.vbW),
              top: s.cls?.startsWith("cloud") ? pct(s.y, L.vbH) : undefined,
              bottom: s.cls?.startsWith("cloud") ? undefined : pct(L.vbH - s.y, L.vbH),
              width: pct(s.w, L.vbW),
              zIndex: s.z ?? 1,
              transform: s.flip ? "scaleX(-1)" : undefined,
            }}
          />
        ))}

        {/* Road: full strength up to the road's end on this page, faded beyond it */}
        <svg viewBox={`0 0 ${L.vbW} ${L.vbH}`} className="absolute inset-0 z-[2] h-full w-full" aria-hidden="true">
          <defs>
            <mask id="road-reach" maskUnits="userSpaceOnUse">
              <path
                d={L.path}
                fill="none"
                stroke="#fff"
                strokeWidth={80}
                strokeLinecap="round"
                strokeDasharray={pts ? `${roadEnd} ${pts.total + 10}` : undefined}
              />
            </mask>
          </defs>
          {[0.22, 1].map((op) => (
            <g key={op} opacity={op} mask={op === 1 ? "url(#road-reach)" : undefined}>
              <path d={L.path} fill="none" stroke="#e6dfd7" strokeWidth={L === WIDE ? 50 : 46} strokeLinecap="round" strokeLinejoin="round" />
              <path
                ref={op === 1 ? pathRef : undefined}
                d={L.path}
                fill="none"
                stroke="#f3efea"
                strokeWidth={L === WIDE ? 40 : 36}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d={L.path} fill="none" stroke="#ffffff" strokeWidth={4} strokeDasharray="16 16" strokeLinecap="round" opacity={0.9} />
            </g>
          ))}
        </svg>

        {/* Start sign and goal flag, only on the first / last page */}
        {isFirstPage && (
          <div className="absolute z-[3]" style={{ left: pct(L.start.x - (L === WIDE ? 60 : 40), L.vbW), top: pct(L.start.y - (L === WIDE ? 120 : 92), L.vbH), width: pct(L === WIDE ? 100 : 72, L.vbW) }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/start-sign-hd.webp${ASSET_V}`} alt="" aria-hidden="true" draggable={false} className="w-full" />
            <span className="absolute left-[8%] right-[8%] top-[23%] -rotate-[3.5deg] text-center font-display font-extrabold text-[#5a2e0e]" style={{ fontSize: "clamp(10px, 1.6vw, 18px)" }}>
              Start
            </span>
          </div>
        )}
        {isLastPage && goalPt && (
          <div className="absolute z-[3]" style={{ left: pct(goalPt.x - 18, L.vbW), top: pct(goalPt.y - (L === WIDE ? 112 : 96), L.vbH), width: pct(L === WIDE ? 96 : 80, L.vbW) }}>
            <div className={styles.flagWave}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}/goal-flag.webp${ASSET_V}`} alt="" aria-hidden="true" draggable={false} className="w-full" />
              <span className="absolute left-[34%] right-[4%] top-[18%] -rotate-[4deg] text-center font-display font-extrabold text-white" style={{ fontSize: "clamp(9px, 1.4vw, 16px)" }}>
                Goal
              </span>
            </div>
          </div>
        )}

        {/* Page buttons on the road: Prev where the road starts, Next where it ends */}
        {!isFirstPage && pts && (
          <RoadButton
            dir="prev"
            onClick={() => goPage(page - 1)}
            x={pct(pts.at(0).x + 14, L.vbW)}
            y={pct(pts.at(0).y, L.vbH)}
          />
        )}
        {!isLastPage && pts && (
          <RoadButton
            dir="next"
            pointLeft={Math.cos(pts.at(pts.total - 2).angle) < 0}
            onClick={() => goPage(page + 1)}
            x={pct(pts.at(pts.total).x + Math.cos(pts.at(pts.total - 2).angle) * 18, L.vbW)}
            y={pct(pts.at(pts.total).y + Math.sin(pts.at(pts.total - 2).angle) * 18, L.vbH)}
          />
        )}

        {/* Week markers */}
        {pts &&
          pageWeeks.map((w, i) => {
            const p = pts.slots[i];
            const done = w.status === "done";
            const current = w.index === currentIndex;
            const selected = w.index === selectedIndex;
            const labelRight = true; // always circle first, then "Week N"
            return (
              <button
                key={w.index}
                type="button"
                onClick={() => onSelect(w.index)}
                aria-label={`Week ${w.number}${done ? ", completed" : current ? ", in progress" : ""}. Show details`}
                aria-pressed={selected}
                title={`View Week ${w.number} details`}
                className="group absolute z-[4] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                style={{ left: pct(p.x, L.vbW), top: pct(p.y, L.vbH) }}
              >
                <span
                  className={`flex items-center justify-center rounded-full border-[3px] font-display font-extrabold shadow-[0_6px_14px_rgba(64,38,25,0.18)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:shadow-[0_10px_22px_rgba(255,108,71,0.35)] ${
                    current
                      ? `size-12 border-white bg-brand text-[20px] text-white sm:size-14 sm:text-[22px] ${styles.pulse}`
                      : done
                        ? "size-10 border-white bg-emerald-500 text-white sm:size-11"
                        : "size-10 border-white bg-white text-[17px] text-ink sm:size-11"
                  } ${selected && !current ? "ring-2 ring-brand ring-offset-2" : ""}`}
                >
                  {done ? <Check className="size-5" strokeWidth={3} /> : w.number}
                </span>
                <span
                  className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-bold shadow-[0_4px_12px_rgba(64,38,25,0.12)] transition-colors duration-200 group-hover:bg-[#fff1ea] group-hover:text-brand sm:text-[14px] ${
                    current ? "border border-[#ffc9b5] bg-white text-ink" : "bg-white/95 text-ink"
                  } ${labelRight ? "left-full ml-2" : "right-full mr-2"}`}
                >
                  Week {w.number}
                </span>
              </button>
            );
          })}

        {/* Sparkle trail */}
        {sparkles.map((s) => (
          <span
            key={s.id}
            className={styles.sparkle}
            style={{ left: pct(s.x, L.vbW), top: pct(s.y - 14, L.vbH) }}
            onAnimationEnd={() => setSparkles((all) => all.filter((x) => x.id !== s.id))}
          />
        ))}

        {/* Snail */}
        {snailPt && (
          <div
            className={`${styles.snail} ${status}`}
            style={
              {
                "--snail-w": pct(L.snailW, L.vbW),
                "--crawl": crawlSpeed,
                left: pct(snailPt.x - L.snailW / 2, L.vbW),
                top: pct(snailPt.y - L.snailW * 0.72, L.vbH),
              } as React.CSSProperties
            }
          >
            <div className={styles.snailFlip} style={{ transform: `scaleX(${facingLeft ? -1 : 1}) rotate(${facingLeft ? -tilt : tilt}deg)` }}>
              <div className={styles.snailInner}>
                <span className={styles.shadow} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={styles.body} src={`${IMG}/snail-body-hd.webp${ASSET_V}`} alt="" draggable={false} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={styles.shell} src={`${IMG}/snail-shell-hd.webp${ASSET_V}`} alt="" draggable={false} />
              </div>
            </div>
            {pace === "behind" && !snail?.moving && !allDone && (
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full bg-[#fff4e5] px-2.5 py-1 text-[11px] font-bold text-[#b45309] shadow-sm">
                Let&rsquo;s catch up!
              </span>
            )}
          </div>
        )}

        {/* Confetti when the plan is finished */}
        {allDone && isLastPage && goalPt && <Confetti x={pct(goalPt.x, L.vbW)} y={pct(goalPt.y, L.vbH)} />}
      </div>

    </div>
  );
}

/** Round road-sign button sitting on the road's end (Next) or start (Prev). */
function RoadButton({ dir, onClick, x, y, pointLeft }: { dir: "prev" | "next"; onClick: () => void; x: string; y: string; pointLeft?: boolean }) {
  // Next follows the road's direction at its end (on the top lane it heads left).
  const left = dir === "prev" || pointLeft;
  const Icon = left ? ArrowLeft : ArrowRight;
  const icon = <Icon className={`size-4 transition-transform ${left ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"}`} aria-hidden="true" />;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "next" ? "Next weeks" : "Previous weeks"}
      title={dir === "next" ? "Next weeks" : "Previous weeks"}
      className="group absolute z-[6] -translate-x-1/2 -translate-y-1/2 cursor-pointer"
      style={{ left: x, top: y }}
    >
      <span className="flex items-center gap-1.5 rounded-full border-[3px] border-white bg-brand px-3 py-2 text-[13px] font-bold text-white shadow-[0_8px_18px_rgba(255,108,71,0.35)] transition-transform group-hover:scale-105 sm:px-4">
        {left && icon}
        {dir === "next" ? "Next" : "Prev"}
        {!left && icon}
      </span>
    </button>
  );
}

const CONFETTI_COLORS = ["#ff6c47", "#f6c445", "#6bcb4d", "#8ec5ff", "#ec4899"];

function Confetti({ x, y }: { x: string; y: string }) {
  const [pieces] = useState(() =>
    Array.from({ length: 26 }, (_, i) => ({
      id: i,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      dx: `${Math.round(Math.random() * 220 - 110)}px`,
      dy: `${Math.round(Math.random() * 140 - 40)}px`,
      rot: `${Math.round(Math.random() * 540 - 270)}deg`,
      delay: `${Math.round(Math.random() * 300)}ms`,
    })),
  );
  return (
    <>
      {pieces.map((p) => (
        <span
          key={p.id}
          className={styles.confetti}
          style={
            {
              left: x,
              top: y,
              background: p.color,
              animationDelay: p.delay,
              "--dx": p.dx,
              "--dy": p.dy,
              "--rot": p.rot,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
}
