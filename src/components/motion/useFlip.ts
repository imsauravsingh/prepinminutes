"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { enter, play, stop } from "./engine";
import { DUR, EASE } from "./tokens";

/**
 * Shared-element / list-reorder transition (FLIP). Give each child a stable `data-flip="id"`.
 * After every render, children that moved glide from their old place to the new one,
 * and new children fade in. Works mid-animation: a moving child continues from where it is.
 *
 * Removed children disappear at once; wrap them in <Presence> if they need an exit.
 */
export function useFlip(
  container: RefObject<HTMLElement | null>,
  options: { duration?: number; enterPreset?: "fade" | "pop" } = {},
) {
  const last = useRef(new Map<string, { x: number; y: number }>());
  const duration = options.duration ?? DUR.move;

  useLayoutEffect(() => {
    const root = container.current;
    if (!root) return;
    const next = new Map<string, { x: number; y: number }>();
    const firstPass = last.current.size === 0;
    for (const child of root.querySelectorAll<HTMLElement>("[data-flip]")) {
      const id = child.dataset.flip!;
      // layout position, not affected by transforms
      const pos = { x: child.offsetLeft, y: child.offsetTop };
      next.set(id, pos);
      const was = last.current.get(id);
      if (!was) {
        if (!firstPass) enter(child, "fade");
        continue;
      }
      // where the child is drawn right now, relative to its new layout box
      const m = new DOMMatrixReadOnly(
        getComputedStyle(child).transform === "none" ? undefined : getComputedStyle(child).transform,
      );
      const dx = was.x + m.e - pos.x;
      const dy = was.y + m.f - pos.y;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
      stop(child);
      play(
        child,
        { frames: () => [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], duration, easing: EASE.inOut },
        { interrupt: false, fill: "none" },
      );
    }
    last.current = next;
  });
}
