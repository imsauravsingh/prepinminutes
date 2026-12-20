"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./PrepDBBubble.module.css";
import type { DatabaseLesson } from "./types";

interface Spot {
  x: number;
  y: number;
  /** The dot on the newest table and the point on the bubble the line joins. */
  dot: { x: number; y: number };
  join: { x: number; y: number };
  w: number;
}

/**
 * A comic-style speech bubble over a drill-down (opt-in: `plain.bubbles`). It shows the frame's `bubble` text, is open by
 * default, and points with a dot and a line at the newest table. It sits in the free space around the tables (right, left,
 * below, above) and follows the camera. Render it inside the position:relative box that holds the PrepDB.
 */
export function PrepDBBubble({ spec, here }: { spec: DatabaseLesson; here: number }) {
  const text = spec.scenarios?.[0].frames[here]?.bubble;
  const box = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<Spot | null>(null);

  useEffect(() => {
    const place = () => {
      const host = box.current?.parentElement;
      const el = bubble.current;
      if (!host || !el) return;
      const area = host.getBoundingClientRect();
      const slabs = [...host.querySelectorAll<HTMLElement>('[data-kind="slab"]')]
        .filter((n) => {
          const c = getComputedStyle(n);
          return c.visibility === "visible" && Number(c.opacity) > 0.3;
        })
        .map((n) => n.getBoundingClientRect());
      if (!slabs.length || !area.width) return;
      const rel = (r: DOMRect) => ({ l: r.left - area.left, t: r.top - area.top, r: r.right - area.left, b: r.bottom - area.top });
      const all = slabs.map(rel);
      const u = {
        l: Math.min(...all.map((r) => r.l)),
        t: Math.min(...all.map((r) => r.t)),
        r: Math.max(...all.map((r) => r.r)),
        b: Math.max(...all.map((r) => r.b)),
      };
      const a = all[all.length - 1];
      // The frame's caption and the replay button sit along the bottom edge: keep clear of them.
      const floor = area.height - 90;
      const gap = 18;
      const max = Math.min(290, area.width - 16);
      const freeR = area.width - u.r - gap - 8;
      const freeL = u.l - gap - 8;
      const side = freeR >= 190 ? "r" : freeL >= 190 ? "l" : "";
      const w = side === "r" ? Math.min(max, freeR) : side === "l" ? Math.min(max, freeL) : max;
      el.style.width = `${w}px`;
      const h = el.offsetHeight;
      const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
      const midY = (a.t + a.b) / 2;
      const midX = (a.l + a.r) / 2;
      let next: Spot;
      if (side === "r") {
        const y = clamp(midY - h / 2, 8, floor - h - 8);
        next = { x: u.r + gap, y, w, dot: { x: a.r, y: midY }, join: { x: u.r + gap, y: clamp(midY, y + 14, y + h - 14) } };
      } else if (side === "l") {
        const y = clamp(midY - h / 2, 8, floor - h - 8);
        next = { x: u.l - gap - w, y, w, dot: { x: a.l, y: midY }, join: { x: u.l - gap, y: clamp(midY, y + 14, y + h - 14) } };
      } else if (floor - u.b - gap >= h + 8) {
        const x = clamp(midX - w / 2, 8, area.width - w - 8);
        next = { x, y: u.b + gap, w, dot: { x: midX, y: a.b }, join: { x: clamp(midX, x + 14, x + w - 14), y: u.b + gap } };
      } else if (u.t - gap >= h + 8) {
        const x = clamp(midX - w / 2, 8, area.width - w - 8);
        next = { x, y: u.t - gap - h, w, dot: { x: midX, y: a.t }, join: { x: clamp(midX, x + 14, x + w - 14), y: u.t - gap } };
      } else {
        // No free side: sit low over the box, pointing up at the table.
        const x = clamp(midX - w / 2, 8, area.width - w - 8);
        const y = floor - h - 8;
        next = { x, y, w, dot: { x: midX, y: a.b - 6 }, join: { x: clamp(midX, x + 14, x + w - 14), y } };
      }
      const r = (n: number) => Math.round(n);
      setSpot((old) =>
        old && [old.x, old.y, old.w, old.dot.x, old.dot.y, old.join.x, old.join.y].every((v, i) => v === r([next.x, next.y, next.w, next.dot.x, next.dot.y, next.join.x, next.join.y][i]))
          ? old
          : { ...next, x: r(next.x), y: r(next.y), w: r(next.w), dot: { x: r(next.dot.x), y: r(next.dot.y) }, join: { x: r(next.join.x), y: r(next.join.y) } },
      );
    };
    place();
    // The camera glides to each new table, so keep following it.
    const timer = setInterval(place, 150);
    window.addEventListener("resize", place);
    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", place);
    };
  }, [here, text]);

  if (!text) return null;
  return (
    <div ref={box} className={styles.layer} aria-live="polite">
      {spot && (
        <svg className={styles.line} aria-hidden>
          <path d={`M${spot.join.x} ${spot.join.y}L${spot.dot.x} ${spot.dot.y}`} />
          <circle className={styles.ring} cx={spot.dot.x} cy={spot.dot.y} r="9" />
          <circle cx={spot.dot.x} cy={spot.dot.y} r="5" />
        </svg>
      )}
      <div
        ref={bubble}
        className={styles.bubble}
        data-ready={spot ? true : undefined}
        style={spot ? { left: spot.x, top: spot.y, width: spot.w } : { left: 8, top: 8, width: 290 }}
      >
        <span className={styles.who}>Client says</span>
        <p>{text}</p>
      </div>
    </div>
  );
}
