"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dir } from "./tokens";

const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/**
 * Step navigation state for any Next/Back flow: index, direction of the last move,
 * ← / → keys, and optional autoplay. No lock: every press moves at once and the
 * newest step wins, matching the reference. Animations follow `dir`.
 */
export function useStepNav({
  count,
  initial = 0,
  keyboard = true,
  autoplayMs = 0,
  onChange,
}: {
  count: number;
  initial?: number;
  /** ← / → move between steps, P toggles autoplay. Ignored while typing. */
  keyboard?: boolean;
  /** Autoplay interval; 0 turns the feature off. */
  autoplayMs?: number;
  onChange?: (index: number, dir: Dir) => void;
}) {
  const [state, setState] = useState({ index: Math.min(initial, Math.max(0, count - 1)), dir: 1 as Dir });
  const [playing, setPlaying] = useState(false);
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  });

  // the latest index, so rapid presses within one frame each advance by one
  const at = useRef(state.index);
  const go = useCallback(
    (to: number) => {
      const index = Math.min(Math.max(0, to), count - 1);
      if (index === at.current) return;
      const dir: Dir = index > at.current ? 1 : -1;
      at.current = index;
      setState({ index, dir });
      cb.current?.(index, dir);
    },
    [count],
  );
  const next = useCallback(() => go(at.current + 1), [go]);
  const prev = useCallback(() => go(at.current - 1), [go]);

  useEffect(() => {
    if (!keyboard) return;
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if ((e.key === "p" || e.key === "P") && autoplayMs > 0) setPlaying((p) => !p);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [keyboard, next, prev, autoplayMs]);

  useEffect(() => {
    if (!playing || autoplayMs <= 0 || state.index >= count - 1) return;
    const t = setTimeout(next, autoplayMs);
    return () => clearTimeout(t);
  }, [playing, autoplayMs, state.index, count, next]);

  return {
    index: state.index,
    dir: state.dir,
    next,
    prev,
    go,
    canPrev: state.index > 0,
    canNext: state.index < count - 1,
    /** Autoplay stops by itself on the last step. */
    playing: playing && state.index < count - 1,
    setPlaying,
  };
}
