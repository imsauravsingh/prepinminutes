"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "../database/PrepDBBubble.module.css";

interface Line {
  link: boolean;
  /** y of the run above the picture, and x of the run beside the panel. */
  via?: { y: number; x: number };
  dot: { x: number; y: number };
  join: { x: number; y: number };
}

/**
 * A pulsing dot on the part of the picture that is being explained, joined by a dotted line to the side panel
 * (`[data-comic-panel]`) in the same host (`[data-bubble-host]`). Nothing is drawn when the part is not on screen.
 */
export function PanelLink({
  host,
  target,
  fallback,
  last,
  over,
  clear,
}: {
  host: HTMLElement | null;
  target?: string;
  /** Used when `target` is not on screen. */
  fallback?: string;
  /** Of several matches, the last one that is on screen. */
  last?: boolean;
  /** Other parts of the picture the line must never cross: when one is in the way, it runs over the top of them all. */
  clear?: string;
  /** The line runs above the row the target is in, so it never crosses its neighbours. */
  over?: boolean;
}) {
  const [line, setLine] = useState<Line | null>(null);

  useEffect(() => {
    if (!host || !(target || fallback)) return setLine(null);
    const place = () => {
      const find = (q?: string) => (q ? [...host.querySelectorAll<HTMLElement | SVGElement>(q)] : []);
      let all = find(target);
      if (!all.length) all = find(fallback);
      const seen = all.filter((n) => {
        const c = getComputedStyle(n);
        return c.visibility === "visible" && Number(c.opacity) > 0.3;
      });
      const spot = last ? seen.at(-1) : (seen[0] ?? all[0]);
      const panel = host.querySelector<HTMLElement>("[data-comic-panel]");
      if (!spot || !panel || Number(spot.getAttribute("opacity") ?? 1) < 0.3) return setLine(null);
      const area = host.getBoundingClientRect();
      const a = spot.getBoundingClientRect();
      const b = panel.getBoundingClientRect();
      if ((a.width === 0 && a.height === 0) || (b.width === 0 && b.height === 0)) return setLine(null);
      const side = b.left >= a.right - 4; // the panel is beside the picture; on a narrow box it is below it
      const inSvg = !!(spot as SVGElement).ownerSVGElement;
      const under = !inSvg && spot.hasAttribute("data-point-under");
      const overAttr = !inSvg && (over || spot.hasAttribute("data-point-over"));
      const overLift = Number(spot.getAttribute("data-point-over")) || 10;
      const frame = (spot as SVGElement).ownerSVGElement?.getBoundingClientRect();
      // Parts in the lower half leave downwards, the rest upwards, so the line never crosses a box.
      const low = !!frame && (a.top + a.bottom) / 2 > (frame.top + frame.bottom) / 2;
      const dot =
        side && !inSvg && under
          ? { x: (a.left + a.right) / 2, y: a.bottom }
          : side && !inSvg && overAttr
            ? { x: (a.left + a.right) / 2, y: a.top }
            : side && !inSvg
              ? { x: a.right, y: (a.top + a.bottom) / 2 }
              : side
                ? { x: (a.left + a.right) / 2, y: low ? a.bottom : a.top }
                : { x: (a.left + a.right) / 2, y: a.bottom };
      const y = Math.min(Math.max(dot.y, b.top + 24), b.bottom - 24);
      const join = side ? { x: b.left, y } : { x: (b.left + b.right) / 2, y: b.top };
      const rel = (p: { x: number; y: number }) => ({ x: Math.round(p.x - area.left), y: Math.round(p.y - area.top) });
      const next: Line = { link: side, dot: rel(dot), join: rel(join) };
      // Over the top of the picture, so the line never crosses a box.
      // Something in the page, not in a picture: its right edge faces the panel, so the line goes straight across.
      const blockers = clear
        ? [...host.querySelectorAll<HTMLElement>(clear)].filter((n) => {
            if (n === spot || n.contains(spot) || spot.contains(n)) return false;
            const c = getComputedStyle(n);
            return c.visibility === "visible" && Number(c.opacity) > 0.05;
          })
        : [];
      const inWay = blockers.filter((n) => {
        const r = n.getBoundingClientRect();
        return r.right > a.right - 2 && r.left < b.left && r.bottom > dot.y - 8 && r.top < dot.y + 8;
      });
      if (side && !inSvg && under) {
        // Leave from the bottom center of the active card into the clear gap underneath, never crossing neighbours.
        next.via = { y: next.dot.y + 14, x: next.join.x - 14 };
      } else if (side && !inSvg && inWay.length) {
        // Something sits between the part and the panel: go up from the part, over everything, then down to the panel.
        const top = Math.min(a.top, ...blockers.map((n) => n.getBoundingClientRect().top));
        const stage = host.querySelector<HTMLElement>("[data-lesson-stage]")?.getBoundingClientRect();
        const run = Math.max(top - 12, (stage?.top ?? 0) + 4);
        const dotTop = { x: (a.left + a.right) / 2, y: a.top };
        next.dot = rel(dotTop);
        next.via = { y: rel({ x: 0, y: run }).y, x: next.join.x - 14 };
      } else if (side && overAttr && !inSvg) next.via = { y: next.dot.y - overLift, x: next.join.x - 14 };
      else if (side && !inSvg) next.join = { x: next.join.x, y: next.dot.y };
      else if (side) {
        // Route horizontally completely outside the SVG frame (never cutting across inner boxes, pills, or labels).
        const run = frame ? (low ? frame.bottom + 8 : frame.top - 8) : a.top - 30;
        const y = rel({ x: 0, y: run }).y;
        next.via = { y: low ? Math.max(y, next.dot.y + 8) : Math.min(y, next.dot.y - 8), x: next.join.x - 14 };
      }
      setLine((old) => (old && JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };
    place();
    const timer = setInterval(place, 150);
    window.addEventListener("resize", place);
    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", place);
    };
  }, [host, target, fallback, last, over, clear]);

  if (!host || !line) return null;
  return createPortal(
    <svg className={styles.line} aria-hidden>
      {line.link && (
        <path
          d={
            line.via
              ? `M${line.dot.x} ${line.dot.y}V${line.via.y}H${line.via.x}V${line.join.y}H${line.join.x}`
              : `M${line.join.x} ${line.join.y}L${line.dot.x} ${line.dot.y}`
          }
        />
      )}
      <circle className={styles.ring} cx={line.dot.x} cy={line.dot.y} r="9" />
      <circle cx={line.dot.x} cy={line.dot.y} r="5" />
    </svg>,
    host,
  );
}

/** `PanelLink` for a scene that cannot hand over its host: it finds the nearest `[data-bubble-host]` itself. */
export function LinkToPanel(props: { target?: string; last?: boolean; over?: boolean }) {
  const mark = useRef<HTMLSpanElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(mark.current?.closest<HTMLElement>("[data-bubble-host]") ?? null), []);
  return (
    <>
      <span ref={mark} hidden />
      <PanelLink host={host} {...props} />
    </>
  );
}
