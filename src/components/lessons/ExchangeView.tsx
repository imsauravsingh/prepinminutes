"use client";

import { useState, type ReactNode } from "react";
import type { ExchangeDiagram } from "./types";
import { ScalingTopology } from "./ScalingTopology";
import styles from "./ExchangeView.module.css";

export function ExchangeView({ diagrams, activityLabel, children }: {
  diagrams: ExchangeDiagram[];
  activityLabel: string;
  children: ReactNode;
}) {
  const [activity, setActivity] = useState(false);
  return (
    <section className={styles.surface} aria-label="Explore the exchange">
      <div className={styles.controls} role="group" aria-label="Presentation"
        onKeyDown={event => { if (event.key === " ") event.stopPropagation(); }}>
        {[diagrams.some(diagram => diagram.wide) ? "Design diagram" : "Message diagram", activityLabel].map((label, index) => (
          <button key={label} type="button" aria-pressed={activity === Boolean(index)}
            onClick={() => setActivity(Boolean(index))}>{label}</button>
        ))}
      </div>
      <div className={styles.body}>
        {activity ? children : (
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
