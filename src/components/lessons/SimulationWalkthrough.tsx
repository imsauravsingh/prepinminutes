"use client";

import { useState } from "react";
import { PrepSim } from "@/components/sim/PrepSim";
import type { LessonStep } from "./types";
import styles from "./ExchangeView.module.css";
import layout from "./SimulationWalkthrough.module.css";

export function SimulationWalkthrough({ chapters, paused, replay, speed }: {
  chapters: NonNullable<LessonStep["simChapters"]>;
  paused: boolean;
  replay: number;
  speed: number;
}) {
  const [active, setActive] = useState(0);
  return (
    <section className={`${styles.surface} ${layout.caseStage}`} aria-label="Case walkthrough"
      onKeyDown={event => { if (event.key === " " && (event.target as HTMLElement).closest("button")) event.stopPropagation(); }}>
      <nav className={styles.controls} aria-label="Case chapters">
        {chapters.map(({ label }, index) => (
          <button key={label} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>
            {index + 1}. {label}
          </button>
        ))}
      </nav>
      <p className={layout.instruction} aria-live="polite"><strong>Part {active + 1} of {chapters.length}.</strong> {chapters[active].instruction}</p>
      <div className={styles.body}>
        <PrepSim key={`${active}-${replay}`} sim={chapters[active].sim} paused={paused} playbackSpeed={speed} />
      </div>
      <div className={layout.advance}>
        {active < chapters.length - 1 ? (
          <button type="button" onClick={() => setActive(active + 1)}>
            Continue to {active + 2}. {chapters[active + 1].label} →
          </button>
        ) : <span>End of walkthrough · Continue with the lesson’s Next button.</span>}
      </div>
    </section>
  );
}
