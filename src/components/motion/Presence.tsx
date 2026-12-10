"use client";

import { cloneElement, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactElement, type Ref } from "react";
import { enter, exit } from "./engine";
import { useMotion } from "./MotionProvider";
import type { TransitionName, TransitionPreset } from "./presets";

/**
 * Mount/unmount with an enter and exit animation: drawers, dialogs, menus, toasts, scrims.
 * The child stays mounted until its exit has finished, then it is removed.
 * The child must be a single DOM element (or a component that passes `ref` to one).
 */
export function Presence({
  show,
  preset,
  children,
  appear = true,
  onExited,
}: {
  show: boolean;
  preset: TransitionName | TransitionPreset;
  children: ReactElement<{ ref?: Ref<HTMLElement> }>;
  /** Animate on first mount when `show` starts true. */
  appear?: boolean;
  onExited?: () => void;
}) {
  const { preset: pick } = useMotion();
  const p = pick(preset);
  const [mounted, setMounted] = useState(show);
  if (show && !mounted) setMounted(true);

  const el = useRef<HTMLElement | null>(null);
  const attach = useCallback((node: HTMLElement | null) => {
    el.current = node;
  }, []);
  const firstRun = useRef(true);

  useLayoutEffect(() => {
    const isFirst = firstRun.current;
    firstRun.current = false;
    if (show) {
      if (isFirst && !appear) return;
      const h = enter(el.current, p);
      return () => h.cancel();
    }
    if (!mounted) return;
    const h = exit(el.current, p);
    let live = true;
    h.finished.then((ok) => {
      if (ok && live) {
        setMounted(false);
        onExited?.();
      }
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  if (!mounted) return null;
  // `attach` is a callback ref; cloneElement only hands it to the child, it is not read during render
  // eslint-disable-next-line react-hooks/refs
  return cloneElement(children, { ref: attach });
}

/** Close on Escape while `open`. */
export function useEscape(open: boolean, onClose: () => void) {
  const cb = useRef(onClose);
  useEffect(() => {
    cb.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => e.key === "Escape" && cb.current();
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [open]);
}
