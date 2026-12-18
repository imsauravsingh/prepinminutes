"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { stagger } from "./engine";
import type { TransitionName, TransitionPreset } from "./presets";

/**
 * Plays an enter preset on each direct child, one after another, when the block mounts
 * or first scrolls into view. Children stay hidden until then, so nothing flashes.
 */
export function Reveal({
  children,
  preset = "rise",
  gap = 50,
  when = "view",
  threshold = 0.2,
  className,
  style,
}: {
  children: ReactNode;
  preset?: TransitionName | TransitionPreset;
  /** Delay between children (ms). */
  gap?: number;
  when?: "mount" | "view";
  threshold?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(true);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let h: { cancel(): void } | null = null;
    const go = () => {
      // start the animations (start pose applies at once) and unhide in the same frame
      h = stagger(Array.from(el.children) as HTMLElement[], preset, gap);
      setHidden(false);
    };
    if (when === "mount" || typeof IntersectionObserver === "undefined") {
      go();
      return () => h?.cancel();
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          go();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      h?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className={className} style={{ ...style, visibility: hidden ? "hidden" : undefined }}>
      {children}
    </div>
  );
}
