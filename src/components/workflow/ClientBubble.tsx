"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "../database/PrepDBBubble.module.css";
import own from "./ClientBubble.module.css";

interface Line {
  link: boolean;
  /** Corner points for a line that goes over the row. */
  via?: { x1: number; y: number; x2: number };
  dot: { x: number; y: number };
  join: { x: number; y: number };
}

/**
 * The same comic-style "Client says" bubble as the PrepDB lessons, for the side panel of a PrepWorkflow or a compare picture.
 * `target` is a CSS selector for the part of the picture the sentence is about: a dotted line joins the bubble to a pulsing dot
 * on it. The host (the picture and its panel) is marked `data-bubble-host` and is `position: relative`.
 */
export function ClientBubble({
  text,
  who = "Client says",
  parts,
  target,
  over,
}: {
  text?: string;
  /** The bubble's title: say what the sentence explains. */
  who?: string;
  /** Instead of one sentence: one short line for each thing being compared, in the same bubble. */
  parts?: { label: string; text: string }[];
  target?: string;
  /** The line runs above the row the target is in, so it never crosses its neighbours. */
  over?: boolean;
}) {
  const bubble = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [line, setLine] = useState<Line | null>(null);

  useEffect(() => {
    const root = bubble.current?.closest<HTMLElement>("[data-bubble-host]") ?? null;
    setHost(root);
    if (!root || !target) return setLine(null);
    const place = () => {
      const el = bubble.current;
      const spot = root.querySelector<HTMLElement | SVGElement>(target);
      if (!el || !spot || Number(spot.getAttribute("opacity") ?? 1) < 0.3) return setLine(null);
      const area = root.getBoundingClientRect();
      const a = spot.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const side = b.left >= a.right - 4; // the panel is beside the picture; on a narrow box it is below it
      const dot = over ? { x: (a.left + a.right) / 2, y: a.top } : side ? { x: a.right, y: (a.top + a.bottom) / 2 } : { x: (a.left + a.right) / 2, y: a.bottom };
      const join = side ? { x: b.left, y: (b.top + b.bottom) / 2 } : { x: (b.left + b.right) / 2, y: b.top };
      const rel = (p: { x: number; y: number }) => ({ x: Math.round(p.x - area.left), y: Math.round(p.y - area.top) });
      const next: Line = { link: side, dot: rel(dot), join: rel(join) };
      if (over && side) next.via = { x1: next.dot.x, y: next.dot.y - 10, x2: next.join.x - 14 };
      setLine((old) => (old && JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };
    place();
    const timer = setInterval(place, 150);
    window.addEventListener("resize", place);
    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", place);
    };
  }, [text, parts, target, over]);

  if (!text && !parts) return null;
  return (
    <>
      <div ref={bubble} className={styles.bubble} aria-live="polite">
        <span className={styles.who}>{who}</span>
        {text && <p>{text}</p>}
        {parts && (
          <div className={own.parts}>
            {parts.map((x, i) => (
              <p key={x.label} className={own.part} data-i={i}>
                <b>{x.label}</b>
                {x.text}
              </p>
            ))}
          </div>
        )}
      </div>
      {host &&
        line &&
        createPortal(
          <svg className={styles.line} aria-hidden>
            {line.link && (
              <path
                d={
                  line.via
                    ? `M${line.dot.x} ${line.dot.y}V${line.via.y}H${line.via.x2}V${line.join.y}H${line.join.x}`
                    : `M${line.join.x} ${line.join.y}L${line.dot.x} ${line.dot.y}`
                }
              />
            )}
            <circle className={styles.ring} cx={line.dot.x} cy={line.dot.y} r="9" />
            <circle cx={line.dot.x} cy={line.dot.y} r="5" />
          </svg>,
          host,
        )}
    </>
  );
}
