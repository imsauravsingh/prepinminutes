"use client";

import type { CSSProperties, ReactNode } from "react";
import { useMotion } from "./MotionProvider";
import { DUR, EASE } from "./tokens";

/**
 * Accordion body. Opens to its natural height with the grid-rows 0fr → 1fr technique
 * (no measuring), and fades the content in slightly after the height starts (measured: 320ms, +60ms).
 * Closed content is inert so it cannot be tabbed into.
 */
export function Collapse({
  open,
  children,
  className,
  style,
}: {
  open: boolean;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const { reduced, speed } = useMotion();
  const t = (ms: number) => (reduced ? 0 : Math.round(ms * speed));
  return (
    <div
      className={className}
      style={{
        display: "grid",
        gridTemplateRows: open ? "1fr" : "0fr",
        transition: `grid-template-rows ${t(DUR.md)}ms ${EASE.out}`,
        ...style,
      }}
    >
      <div
        inert={!open || undefined}
        style={{
          minHeight: 0,
          overflow: "hidden",
          opacity: open ? 1 : 0,
          transition: open ? `opacity ${t(300)}ms ${t(60)}ms` : `opacity ${t(180)}ms`,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Chevron that turns 90° when open (measured: 200ms). */
export function chevronStyle(open: boolean, reduced = false): CSSProperties {
  return {
    display: "inline-block",
    transform: open ? "rotate(90deg)" : "none",
    transition: reduced ? "none" : `transform ${DUR.sm}ms`,
  };
}
