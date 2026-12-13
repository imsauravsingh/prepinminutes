"use client";

import { useEffect, useRef } from "react";
import type { DatabaseLesson } from "@/components/database/types";
import styles from "./LessonPlayer.module.css";

/**
 * The side list of a drill-down: every point under its stage, the current one with its explanation. It scrolls inside
 * itself to follow the reader. In a narrow box only the current point shows.
 */
export function DrillGuide({ drill, here, onJump }: { drill: DatabaseLesson; here: number; onJump: (frame: number) => void }) {
  const list = useRef<HTMLOListElement>(null);
  const frames = drill.scenarios?.[0].frames ?? [];
  const stages = drill.plain?.stages ?? [];

  useEffect(() => {
    // Move only the list, never the page.
    const box = list.current;
    const item = box?.querySelector<HTMLElement>("[aria-current]")?.parentElement;
    if (box && item) box.scrollTop = item.offsetTop - (box.clientHeight - item.offsetHeight) / 2;
  }, [here]);

  return (
    <ol className={styles.drillGuide} ref={list} aria-label="Where you are">
      {stages.map((stage, s) => {
        const end = stages[s + 1]?.from ?? frames.length;
        return (
          <li key={stage.label} data-current={here >= stage.from && here < end}>
            <button type="button" className={styles.drillStage} onClick={() => onJump(stage.from)}>
              {stage.label}
            </button>
            <ol>
              {frames.slice(stage.from, end).map((frame, k) => {
                const i = stage.from + k;
                return (
                  <li key={i} data-current={i === here}>
                    <button
                      type="button"
                      className={styles.drillPoint}
                      aria-current={i === here ? "step" : undefined}
                      data-done={i < here}
                      onClick={() => onJump(i)}
                    >
                      <span aria-hidden>{i < here ? "✓" : i + 1}</span>
                      {frame.label}
                    </button>
                    {i === here && frame.explain && <p>{frame.explain}</p>}
                  </li>
                );
              })}
            </ol>
          </li>
        );
      })}
    </ol>
  );
}
