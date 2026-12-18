import type { ReactNode } from "react";
import styles from "./LessonBar.module.css";

/**
 * The one button bar of a lesson, on top of the content card: Back and Next on the left, the content's own tools
 * (replay, pause, full screen …) on the right. Every engine uses it, so the buttons never move.
 */
export function LessonBar({
  back,
  next,
  children,
}: {
  back: { onClick: () => void; disabled?: boolean };
  next: { label: ReactNode; onClick: () => void };
  /** Tool buttons. Give each an icon and a <span> label; the label hides on narrow screens. */
  children?: ReactNode;
}) {
  return (
    <div className={styles.bar}>
      <div className={styles.walk}>
        <button type="button" onClick={back.onClick} disabled={back.disabled}>
          ← Back
        </button>
        <button type="button" className={styles.next} onClick={next.onClick}>
          <span>{next.label}</span>
          <span aria-hidden>→</span>
        </button>
      </div>
      {children && <div className={styles.tools}>{children}</div>}
    </div>
  );
}
