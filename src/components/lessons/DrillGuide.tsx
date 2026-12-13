import type { DatabaseLesson } from "@/components/database/types";
import styles from "./LessonPlayer.module.css";
import type { LessonStep } from "./types";

/**
 * The right panel of a drill-down, built like the lesson's side panel. Only the section the reader is in: its name as the
 * heading, then the current point and its explanation. Both change on each Next.
 */
export function DrillGuide({
  drill,
  here,
  step,
  total,
  tag,
}: {
  drill: DatabaseLesson;
  here: number;
  step: number;
  total: number;
  tag: LessonStep["tag"];
}) {
  const frames = drill.scenarios?.[0].frames ?? [];
  const stages = drill.plain?.stages ?? [];
  const now = frames[here];
  const at = stages.reduce((found, stage, i) => (stage.from <= here ? i : found), 0);
  const from = stages[at]?.from ?? 0;
  const points = frames.slice(from, stages[at + 1]?.from ?? frames.length);
  const name = stages[at]?.label.replace(/^\d+\s*·\s*/, "");

  return (
    <aside className={styles.drillGuide} aria-label="Where you are">
      <div>
        <div className={`${styles.card} ${styles.panel}`}>
          <div className={styles.panelTop}>
            <span>
              STEP {step} / {total}
            </span>
            <span className={`${styles.tag} ${styles[tag]}`}>{tag}</span>
          </div>
          <h5 className={styles.drillTitle}>{name}</h5>
          <div className={styles.textIn}>
            <div className={styles.drillText} aria-live="polite">
              <h6>
                IN THIS SECTION · {here - from + 1} of {points.length}
              </h6>
              <div className={styles.subDots} aria-hidden>
                {points.map((frame, i) => (
                  <i key={i} className={i === here - from ? styles.subAt : i < here - from ? styles.subSeen : ""} />
                ))}
              </div>
              {now && now.label !== name && <b>{now.label}</b>}
              {now?.note && <p>{now.note}</p>}
              {now?.explain?.split("\n\n").map((text) => <p key={text}>{text}</p>)}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
