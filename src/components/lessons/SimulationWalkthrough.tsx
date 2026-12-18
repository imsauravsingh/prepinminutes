"use client";

import { firstIds, usePosition, type Reveal } from "./reveal";
import { frameCount } from "./subSteps";
import { PrepDB } from "@/components/database/PrepDB";
import { PrepSim } from "@/components/sim/PrepSim";
import type { LessonStep } from "./types";
import styles from "./ExchangeView.module.css";
import layout from "./SimulationWalkthrough.module.css";

export function SimulationWalkthrough({ chapters, paused, replay, speed, control }: {
  control?: Reveal;
  chapters: NonNullable<LessonStep["simChapters"]>;
  paused: boolean;
  replay: number;
  speed: number;
}) {
  // one position across every frame of every chapter
  const counts = chapters.map((c) => frameCount(c.sim));
  const startOf = (chapter: number) => counts.slice(0, chapter).reduce((a, b) => a + b, 0);
  const [position, setPosition] = usePosition(control);
  const at = Math.max(0, position);
  let active = 0;
  while (active < chapters.length - 1 && at >= startOf(active + 1)) active++;
  const setActive = (chapter: number) => setPosition(startOf(chapter));
  // the player inside the chapter sees only its own frames
  const inner: Reveal | undefined = control && {
    opened: firstIds(at - startOf(active) + 1),
    setOpened: (ids) => setPosition(startOf(active) + ids.length - 1),
  };
  // without a player, the chapter's own player keeps its place
  const content = chapters[active].sim;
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
        {content.kind === "database"
          ? <PrepDB key={`${active}-${replay}`} spec={content} paused={paused} speed={speed} control={inner} />
          : <PrepSim key={`${active}-${replay}`} sim={content} paused={paused} playbackSpeed={speed} control={inner} />}
      </div>
      {!control && <div className={layout.advance}>
        {active < chapters.length - 1 ? (
          <button type="button" onClick={() => setActive(active + 1)}>
            Continue to {active + 2}. {chapters[active + 1].label} →
          </button>
        ) : <span>End of walkthrough · Continue with the lesson’s Next button.</span>}
      </div>}
    </section>
  );
}
