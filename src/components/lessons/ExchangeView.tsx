"use client";

import { useState, type ReactNode } from "react";
import type { ExchangeDiagram } from "./types";
import { ScalingTopology } from "./ScalingTopology";
import styles from "./ExchangeView.module.css";

export function ExchangeView({ diagrams, activityLabel, sceneLabel, current, children }: {
  /** The point the player's Back and Next are on; it lives in the activity tab. "" = none yet. */
  current?: string;
  diagrams: ExchangeDiagram[];
  activityLabel: string;
  /** When set, the first tab lets the lesson's isometric diagram underneath show through. */
  sceneLabel?: string;
  children: ReactNode;
}) {
  const diagramLabel = sceneLabel ? "Detail diagrams" : diagrams.some(diagram => diagram.wide) ? "Design diagram" : "Message diagram";
  const tabs = sceneLabel ? [sceneLabel, diagramLabel, activityLabel] : [diagramLabel, activityLabel];
  const [tab, setTab] = useState(0);
  const offset = sceneLabel ? 1 : 0;
  // follow the player only when its point changes, so the reader can still switch tabs
  const [followed, setFollowed] = useState(current);
  if (current !== followed) {
    setFollowed(current);
    setTab(current ? offset + 1 : 0);
  }
  const scene = sceneLabel !== undefined && tab === 0;
  const activity = tab === offset + 1;
  return (
    <section className={`${styles.surface} ${scene ? styles.scene : ""}`} aria-label="Explore the exchange">
      <div className={styles.controls} role="group" aria-label="Presentation"
        onKeyDown={event => { if (event.key === " ") event.stopPropagation(); }}>
        {tabs.map((label, index) => (
          <button key={label} type="button" aria-pressed={tab === index}
            onClick={() => setTab(index)}>{label}</button>
        ))}
      </div>
      <div className={styles.body}>
        {scene ? null : activity ? children : (
          <div className={styles.grid}>
            {diagrams.map(diagram => (
              <figure key={diagram.name} className={diagram.wide ? styles.wide : undefined}>
                <figcaption>{diagram.name}</figcaption>
                {diagram.topology ? <ScalingTopology kind={diagram.topology} /> : <>
                <div className={styles.actors}><b>{diagram.caller}</b><b>{diagram.service}</b></div>
                <ol className={styles.messages}>
                  {(diagram.messages ?? []).map(message => (
                    <li key={message.label} className={message.direction === "send" ? styles.send : styles.receive}
                      aria-label={`${message.direction === "send" ? diagram.caller : diagram.service} to ${message.direction === "send" ? diagram.service : diagram.caller}: ${message.label}`}>
                      {message.label}<span aria-hidden="true" />
                    </li>
                  ))}
                </ol></>}
                <p>{diagram.takeaway}</p>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
