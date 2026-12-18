"use client";

import type { CSSProperties } from "react";
import { useMotion } from "./MotionProvider";
import { EASE } from "./tokens";

/**
 * Progress bar that glides to its new value. Animates transform (scaleX), not width,
 * so it never causes layout work. Style the track with `className`, the fill with `fillClassName`.
 */
export function ProgressBar({
  value,
  max = 1,
  label,
  className,
  fillClassName,
  style,
}: {
  value: number;
  max?: number;
  label?: string;
  className?: string;
  fillClassName?: string;
  style?: CSSProperties;
}) {
  const { reduced, speed } = useMotion();
  const f = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={className}
      style={{ overflow: "hidden", ...style }}
    >
      <div
        className={fillClassName}
        style={{
          height: "100%",
          transformOrigin: "left center",
          transform: `scaleX(${f})`,
          transition: reduced ? "none" : `transform ${Math.round(500 * speed)}ms ${EASE.out}`,
        }}
      />
    </div>
  );
}
