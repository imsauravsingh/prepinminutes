import { useEffect, useRef, useState } from "react";
import styles from "./PrepDBGuide.module.css";
import { PanelLink } from "../workflow/PanelLink";
import type { DatabaseLesson } from "./types";

/**
 * The right panel of a drill-down, for data with `plain.stages`. Only the section the reader is in: its name as the heading,
 * then the current point and its explanation. The host puts it beside the tables; in a narrow container it goes above them.
 */
export function PrepDBGuide({
  spec,
  here,
  step,
  total,
  tag,
}: {
  spec: DatabaseLesson;
  /** Index of the frame on screen, in the first scenario. */
  here: number;
  /** The host's own step counter and label, shown on top when given. */
  step?: number;
  total?: number;
  tag?: "PROBLEM" | "TECHNIQUE" | "SOLUTION" | "RECAP";
}) {
  const frames = spec.scenarios?.[0].frames ?? [];
  const stages = spec.plain?.stages ?? [];
  const now = frames[here];
  const at = stages.reduce((found, stage, i) => (stage.from <= here ? i : found), 0);
  const from = stages[at]?.from ?? 0;
  const points = frames.slice(from, stages[at + 1]?.from ?? frames.length);
  const name = stages[at]?.label.replace(/^\d+\s*·\s*/, "");
  // With `plain.bubbles`: the panel is the bubble, and a dotted line joins it to the newest table.
  const own = useRef<HTMLElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(own.current?.closest<HTMLElement>("[data-bubble-host]") ?? null), []);

  return (
    <aside className={styles.guide} aria-label="Where you are" ref={own}>
      {spec.plain?.bubbles && <PanelLink host={host} target='[data-kind="slab"]' last />}
      <div>
        <div className={styles.card} data-comic-panel={spec.plain?.bubbles ? "" : undefined}>
          {(step !== undefined || tag) && (
            <div className={styles.top}>
              {step !== undefined && (
                <span>
                  STEP {step} / {total}
                </span>
              )}
              {tag && <span className={`${styles.tag} ${styles[tag]}`}>{tag}</span>}
            </div>
          )}
          <h5 className={styles.title}>{name}</h5>
          <div className={styles.text} aria-live="polite">
            <h6>
              IN THIS SECTION · {here - from + 1} of {points.length}
            </h6>
            <div className={styles.dots} aria-hidden>
              {points.map((frame, i) => (
                <i key={i} className={i === here - from ? styles.at : i < here - from ? styles.seen : ""} />
              ))}
            </div>
            {now && now.label !== name && <b>{now.label}</b>}
            {now?.note && <p>{now.note}</p>}
            {now?.explain?.split("\n\n").map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
