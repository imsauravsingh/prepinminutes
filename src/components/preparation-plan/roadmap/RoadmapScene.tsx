"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Trophy } from "lucide-react";
import type { PlanWeek } from "@/hooks/usePlanOverview";
import styles from "./roadmap.module.css";

/**
 * My Plan roadmap: one illustrated road (Start sign, 4 week stops, end of road),
 * showing 4 weeks (one month) per page.
 *
 * Each week's badge is that week's finish line: ✓ once its topics are done,
 * orange for the week in progress, white for weeks ahead. The end of the road
 * shows "Next" to the next month, or the Goal flag on the last month.
 *
 * A snail mascot rests on the hill (and hops during celebrations), and clouds
 * drift across the sky.
 *
 * Celebrations play once, the first time the candidate sees a newly finished
 * week, month or whole plan (this browser only remembers how many weeks it has
 * already celebrated).
 */

export type PageInfo = { page: number; pageCount: number; isHome: boolean };

const PER_PAGE = 4;
const IMG = "/images/roadmap";
const V = "?v=2";
const SEEN_KEY = "pim_roadmap_seen";

// The illustration (road-scene.webp) is 1448 × 1086; everything below is in its pixels.
const VB_W = 1448;
const VB_H = 1086;
/** Centre line of the road, from under the sign to the end platform. */
const ROAD_POINTS: [number, number][] = [
  [205, 990],
  [330, 975],
  [470, 950],
  [565, 912],
  [600, 858],
  [582, 812],
  [538, 786],
  [482, 740],
  [466, 700],
  [494, 664],
  [565, 642],
  [680, 630],
  [800, 618],
  [900, 594],
  [958, 548],
  [942, 500],
  [898, 470],
  [800, 446],
  [700, 426],
  [636, 404],
  [614, 360],
  [624, 318],
  [670, 284],
  [760, 248],
  [880, 214],
  [958, 180],
  [994, 135],
  [982, 92],
];
/** Where the 4 week stops sit, as fractions of the road length (bottom to top). */
const STOPS = [0.17, 0.4, 0.62, 0.84];
/** The Goal flag stands on the road this far along it (just before the end, so it isn't cut off). */
const FLAG_AT = 0.95;
const FLAG_W = 104; // image px; the flag image is 300 × 279 with the pole's foot at 26% across, 88% down
/** The road's end at the top (Next). */
const END: [number, number] = [982, 92];
/** The snail mascot sits on the right-hand hill: where its feet touch the grass, and its width (image px). */
const SNAIL = { x: 1222, y: 998, w: 150 };
/** Sign board: centre, width (image px) and tilt (the board rises to the right). */
const SIGN = { x: 138, y: 856, w: 190, tilt: -7 };

/** Smooth path through the points (Catmull-Rom as cubic Béziers). */
function smoothPath(p: [number, number][]) {
  let d = `M ${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
const ROAD_PATH = smoothPath(ROAD_POINTS);

/** Drifting clouds (kept in the open sky above the road): height, size, opacity, how long one crossing takes, and where in the loop each starts. */
const CLOUDS = [
  { top: "2%", w: "10%", o: 0.9, dur: "95s", delay: "-25s" },
  { top: "10%", w: "6.5%", o: 0.7, dur: "130s", delay: "-80s" },
];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/** A week is complete when its dates have passed (only finished work stays in past weeks) or all its topics are done. */
export function isWeekComplete(w: PlanWeek) {
  return w.status === "done" || (w.topics.length > 0 && w.done >= w.topics.length);
}

type Celebration = {
  kind: "week" | "month" | "plan";
  week: number;
  page: number;
} | null;

function readSeen(): number | null {
  try {
    const v = localStorage.getItem(SEEN_KEY);
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
}

export function RoadmapScene({
  weeks,
  selectedIndex,
  onSelect,
  allDone,
  onPageInfo,
}: {
  weeks: PlanWeek[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  allDone: boolean;
  onPageInfo?: (info: PageInfo) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [narrow, setNarrow] = useState(false);
  const [geo, setGeo] = useState<{
    pts: [number, number][];
    flag: [number, number];
  } | null>(null);

  // Weeks finished in order from Week 1; the next one is the current goal.
  const completed = useMemo(() => {
    if (allDone) return weeks.length;
    let n = 0;
    while (n < weeks.length && isWeekComplete(weeks[n])) n++;
    return n;
  }, [weeks, allDone]);
  const currentWeek = completed;
  const pageCount = Math.max(1, Math.ceil(weeks.length / PER_PAGE));
  const homePage = Math.min(pageCount - 1, Math.floor(Math.min(currentWeek, Math.max(0, weeks.length - 1)) / PER_PAGE));

  const [page, setPage] = useState(homePage);
  const [celebration, setCelebration] = useState<Celebration>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Celebrate what's newly finished since this browser last saw the plan (once).
  useEffect(() => {
    if (!weeks.length) return;
    const seen = readSeen();
    try {
      localStorage.setItem(SEEN_KEY, String(completed));
    } catch {}
    if (seen === null || completed <= seen) return;
    const last = completed - 1;
    const kind: "week" | "month" | "plan" = completed >= weeks.length ? "plan" : (last + 1) % PER_PAGE === 0 ? "month" : "week";
    const c = { kind, week: last, page: Math.floor(last / PER_PAGE) };
    requestAnimationFrame(() => {
      setCelebration(c);
      setPage(c.page);
    });
  }, [completed, weeks.length]);

  const first = page * PER_PAGE;
  const pageWeeks = weeks.slice(first, first + PER_PAGE);
  const isFirstPage = page === 0;
  const isLastPage = page === pageCount - 1;

  useEffect(() => {
    onPageInfo?.({ page, pageCount, isHome: page === homePage });
  }, [page, pageCount, homePage, onPageInfo]);

  // Small screens: smaller badges and labels.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 560));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Measure the road once: where each week stop sits on the image.
  useLayoutEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    const total = p.getTotalLength();
    const pts = STOPS.map((f) => {
      const q = p.getPointAtLength(f * total);
      return [q.x, q.y] as [number, number];
    });
    const f = p.getPointAtLength(FLAG_AT * total);
    setGeo({ pts, flag: [f.x, f.y] });
  }, []);

  // A short pause after the page appears, then the celebration plays.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 600);
    return () => clearTimeout(t);
  }, []);

  // Show the celebration message for a few seconds.
  const celebrating = !!(celebration && celebration.page === page && ready);
  useEffect(() => {
    if (!celebrating || !celebration) return;
    const msg =
      celebration.kind === "plan"
        ? "You're interview ready! Whole plan done 🏆"
        : celebration.kind === "month"
          ? `Month ${celebration.page + 1} complete! Great work 🎉`
          : `Great job! Week ${celebration.week + 1} done 🎉`;
    const show = requestAnimationFrame(() => setToast(msg));
    return () => cancelAnimationFrame(show);
  }, [celebrating, celebration]);

  // The message stays a few seconds, then fades out.
  useEffect(() => {
    if (!toast) return;
    const hide = setTimeout(() => setToast(null), 5200);
    return () => clearTimeout(hide);
  }, [toast]);

  const goPage = (n: number) => {
    setCelebration(null);
    setToast(null);
    setPage(Math.max(0, Math.min(pageCount - 1, n)));
  };

  const atGoal = currentWeek >= weeks.length && isLastPage && ready;
  // On the hill the snail rests (breathing, blinking) and hops while something is being celebrated.
  const snailState = celebrating || atGoal ? styles.celebrating : styles.resting;

  // Text box laid over the sign board, rotated with it.
  const signBox: React.CSSProperties = {
    left: pct(SIGN.x - SIGN.w / 2, VB_W),
    top: pct(SIGN.y - 45, VB_H),
    width: pct(SIGN.w, VB_W),
    height: pct(90, VB_H),
    transform: `rotate(${SIGN.tilt}deg)`,
    // Sized to the scene (not the window), so the word always fills about 60% of the board.
    fontSize: "3.1cqw",
  };
  const glowPad = celebrating && celebration?.kind === "week" ? celebration.week - first : -1;

  return (
    <div
      ref={wrapRef}
      className="relative w-full select-none overflow-hidden rounded-3xl bg-[#efe6fb]"
      style={{ aspectRatio: `${VB_W} / ${VB_H}`, containerType: "inline-size" }}
    >
      {/* The illustration */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/road-scene.webp${V}`}
        srcSet={`${IMG}/road-scene-sm.webp${V} 800w, ${IMG}/road-scene.webp${V} 1448w`}
        sizes="(max-width: 640px) 100vw, 60vw"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Clouds drifting across the sky (in code, so they never jump) */}
      {CLOUDS.map((c, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={i}
          src={`${IMG}/cloud-hd.webp?v=1`}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`pointer-events-none absolute left-0 ${styles.cloudCross}`}
          style={
            {
              top: c.top,
              width: c.w,
              opacity: c.o,
              "--cloud-dur": c.dur,
              "--cloud-delay": c.delay,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Road path (invisible): used to place the week badges */}
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        aria-hidden="true"
      >
        <path ref={pathRef} d={ROAD_PATH} fill="none" stroke="transparent" strokeWidth={2} />
      </svg>

      {/* Start sign: "Start" on the first month, Prev after that */}
      {isFirstPage ? (
        <span
          className="absolute z-[2] flex items-center justify-center font-display font-extrabold leading-none text-[#5a2e0e]"
          style={signBox}
        >
          Start
        </span>
      ) : (
        <button
          type="button"
          onClick={() => goPage(page - 1)}
          aria-label={`Previous month (Month ${page})`}
          title={`Month ${page}`}
          className="group absolute z-[6] flex cursor-pointer items-center justify-center gap-[0.25em] rounded-lg font-display font-extrabold leading-none text-[#5a2e0e] transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
          style={signBox}
        >
          <ArrowLeft className="size-[1em] transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
          Prev
        </button>
      )}

      {/* End of the road: Next on other months, the Goal flag on the last one */}
      {isLastPage ? (
        geo && (
          <div
            className="pointer-events-none absolute z-[3]"
            style={{
              left: pct(geo.flag[0] - FLAG_W * 0.26, VB_W),
              top: pct(geo.flag[1] - FLAG_W * (279 / 300) * 0.88, VB_H),
              width: pct(FLAG_W, VB_W),
            }}
          >
            <div className={styles.flagWave}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}/goal-flag.webp?v=1`} alt="" aria-hidden="true" draggable={false} className="w-full" />
            </div>
          </div>
        )
      ) : (
        <button
          type="button"
          onClick={() => goPage(page + 1)}
          aria-label={`Next month (Month ${page + 2})`}
          title={`Month ${page + 2}`}
          className={`group absolute z-[6] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full ${celebrating && celebration?.kind === "month" ? styles.pulse : ""}`}
          style={{ left: pct(END[0], VB_W), top: pct(END[1], VB_H) }}
        >
          <span
            className={`flex items-center gap-1.5 rounded-full border-[3px] border-white bg-brand font-bold text-white shadow-[0_8px_18px_rgba(255,108,71,0.35)] transition-transform group-hover:scale-105 ${
              narrow ? "px-2 py-1 text-[11px]" : "px-3.5 py-1.5 text-[13px]"
            }`}
          >
            Next
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </button>
      )}

      {/* Snail mascot resting on the hill, facing the road */}
      <div
        className={`${styles.snail} ${snailState}`}
        style={
          {
            "--snail-w": pct(SNAIL.w, VB_W),
            zIndex: 3,
            left: pct(SNAIL.x - SNAIL.w / 2, VB_W),
            top: pct(SNAIL.y - SNAIL.w * 0.68, VB_H),
          } as React.CSSProperties
        }
        aria-hidden="true"
      >
        <div className={styles.snailFlip} style={{ transform: "scaleX(-1)" }}>
          <div className={styles.snailInner}>
            <span className={styles.shadow} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.body} src={`${IMG}/snail-body-hd.webp?v=1`} alt="" draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.shell} src={`${IMG}/snail-shell-hd.webp?v=1`} alt="" draggable={false} />
          </div>
        </div>
      </div>

      {/* Week markers on the road: circle first, then "Week N" */}
      {geo &&
        pageWeeks.map((w, i) => {
          const done = w.index < completed;
          const current = w.index === currentWeek;
          const selected = w.index === selectedIndex;
          return (
            <button
              key={w.index}
              type="button"
              onClick={() => onSelect(w.index)}
              title={`View Week ${w.number} details`}
              aria-label={`Week ${w.number}${done ? ", completed" : current ? ", in progress" : ""}. Show details`}
              aria-pressed={selected}
              className="group absolute z-[4] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              style={{
                left: pct(geo.pts[i][0], VB_W),
                top: pct(geo.pts[i][1], VB_H),
              }}
            >
              {i === glowPad && <span className={`${styles.padGlow} absolute -inset-[45%] rounded-full`} aria-hidden="true" />}
              <span
                className={`relative flex items-center justify-center rounded-full border-white font-display font-extrabold shadow-[0_6px_14px_rgba(64,38,25,0.18)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:shadow-[0_10px_22px_rgba(255,108,71,0.35)] ${
                  narrow ? "size-6 border-2 text-[11px]" : "size-10 border-[3px] text-[16px] lg:size-11 lg:text-[17px]"
                } ${done ? "bg-emerald-500 text-white" : current ? `bg-brand text-white ${styles.pulse}` : "bg-white text-ink"} ${
                  selected ? "ring-2 ring-brand ring-offset-2" : ""
                }`}
              >
                {done ? <Check className={narrow ? "size-3" : "size-5"} strokeWidth={3} /> : w.number}
              </span>
              <span
                className={`absolute left-full top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white/95 font-bold text-ink shadow-[0_4px_12px_rgba(64,38,25,0.12)] transition-colors duration-200 group-hover:bg-[#fff1ea] group-hover:text-brand ${
                  narrow ? "ml-1 px-1.5 py-0.5 text-[10px]" : "ml-2 px-3 py-1 text-[13px] lg:text-[14px]"
                } ${current ? "border border-[#ffc9b5]" : ""}`}
              >
                Week {w.number}
              </span>
            </button>
          );
        })}

      {/* Trophy beside the goal when the whole plan is done */}
      {atGoal && (
        <span
          className={`absolute z-[5] grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-b from-[#ffe08a] to-[#f6b73c] text-white shadow-[0_8px_20px_rgba(246,183,60,0.5)] ${styles.pop} ${narrow ? "size-8" : "size-12"}`}
          style={{
            left: pct((geo?.flag[0] ?? END[0]) - 110, VB_W),
            top: pct((geo?.flag[1] ?? END[1]) - 20, VB_H),
          }}
          aria-hidden="true"
        >
          <Trophy className={narrow ? "size-4" : "size-6"} />
        </span>
      )}

      {/* Confetti at whatever was just finished */}
      {celebrating &&
        celebration &&
        (() => {
          const [cx, cy] = celebration.kind === "week" && geo ? geo.pts[celebration.week - first] : END;
          return (
            <Confetti key={`c-${celebration.week}`} big={celebration.kind !== "week"} x={pct(cx, VB_W)} y={pct(cy - 30, VB_H)} />
          );
        })()}

      {/* Celebration message */}
      {toast && (
        <div role="status" className={`absolute left-1/2 top-3 z-[8] -translate-x-1/2 ${styles.toast}`}>
          <span
            className={`flex items-center gap-2 whitespace-nowrap rounded-full border border-[#ffd9c9] bg-white/95 font-display font-extrabold text-ink shadow-[0_10px_26px_rgba(64,38,25,0.16)] backdrop-blur ${
              narrow ? "px-3 py-1.5 text-[12px]" : "px-5 py-2.5 text-[15px]"
            }`}
          >
            {toast}
          </span>
        </div>
      )}
    </div>
  );
}

const CONFETTI_COLORS = ["#ff6c47", "#f6c445", "#6bcb4d", "#8ec5ff", "#ec4899"];

function Confetti({ x, y, big }: { x: string; y: string; big?: boolean }) {
  const [pieces] = useState(() =>
    Array.from({ length: big ? 44 : 24 }, (_, i) => ({
      id: i,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      dx: `${Math.round(Math.random() * (big ? 320 : 180) - (big ? 160 : 90))}px`,
      dy: `${Math.round(Math.random() * 160 - 60)}px`,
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
