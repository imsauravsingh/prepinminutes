"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./PrepDBBubble.module.css";
import type { DatabaseLesson } from "./types";

interface Line {
  /** Only beside the tables: on a narrow box the table can be far below, and a long line would cross the others. */
  link: boolean;
  dot: { x: number; y: number };
  join: { x: number; y: number };
}

/**
 * A comic-style "Client says" bubble for the side panel (opt-in: `plain.bubbles`). It shows the frame's `bubble` text and is
 * joined by a dotted line to a pulsing dot on the newest table. The host marks the box that holds both the panel and the
 * tables with `data-bubble-host` (and `position: relative`); the line is drawn in that box, so it crosses from panel to table.
 */
export function PrepDBBubble({ spec, here }: { spec: DatabaseLesson; here: number }) {
  const text = spec.scenarios?.[0].frames[here]?.bubble;
  const bubble = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [line, setLine] = useState<Line | null>(null);

  useEffect(() => {
    const root = bubble.current?.closest<HTMLElement>("[data-bubble-host]") ?? null;
    setHost(root);
    if (!root) return;
    const place = () => {
      const el = bubble.current;
      if (!el) return;
      const area = root.getBoundingClientRect();
      const slabs = [...root.querySelectorAll<HTMLElement>('[data-kind="slab"]')].filter((n) => {
        const c = getComputedStyle(n);
        return c.visibility === "visible" && Number(c.opacity) > 0.3;
      });
      const last = slabs[slabs.length - 1];
      if (!last) return;
      const a = last.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const side = b.left >= a.right - 4; // the panel is beside the tables; on a narrow box it is above them
      const dot = side ? { x: a.right, y: (a.top + a.bottom) / 2 } : { x: (a.left + a.right) / 2, y: a.top };
      const join = side ? { x: b.left, y: (b.top + b.bottom) / 2 } : { x: (b.left + b.right) / 2, y: b.bottom };
      const rel = (p: { x: number; y: number }) => ({ x: Math.round(p.x - area.left), y: Math.round(p.y - area.top) });
      const next = { link: side, dot: rel(dot), join: rel(join) };
      setLine((old) => (old && JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };
    place();
    // The camera glides to each new table, and the page scrolls: keep following.
    const timer = setInterval(place, 150);
    window.addEventListener("resize", place);
    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", place);
    };
  }, [here, text]);

  if (!text) return null;
  return (
    <>
      <div ref={bubble} className={styles.bubble} aria-live="polite">
        <span className={styles.who}>{spec.plain?.bubbleWho ?? "Client says"}</span>
        <p>{text}</p>
      </div>
      {host &&
        line &&
        createPortal(
          <svg className={styles.line} aria-hidden>
            {line.link && <path d={`M${line.join.x} ${line.join.y}L${line.dot.x} ${line.dot.y}`} />}
            <circle className={styles.ring} cx={line.dot.x} cy={line.dot.y} r="9" />
            <circle cx={line.dot.x} cy={line.dot.y} r="5" />
          </svg>,
          host,
        )}
    </>
  );
}
