"use client";

import { useState, type CSSProperties } from "react";
import { usePosition, type Reveal } from "./reveal";
import type { ComparisonSpec } from "./types";
import styles from "./PrepCompare.module.css";

export function PrepCompare({
  comparison,
  control,
  promoted = false,
}: {
  comparison: ComparisonSpec;
  control?: Reveal;
  /** Hide the bottom summary box when the right-side comic bubble already renders the active case. */
  promoted?: boolean;
}) {
  const { cases, subject, question } = comparison;
  const [position, setSelected] = usePosition(control);
  const selected = Math.max(0, position);
  const example = cases[selected] ?? cases[0];
  const [playthrough, setPlaythrough] = useState(0);
  const exchange = example.exchange;

  return (
    <section className={styles.stage} aria-label={question}>
      <h3>{question}</h3>
      <div className={styles.tree}>
        <div className={styles.root}>{subject}</div>
        <div className={styles.branches} role="group" aria-label="Explore a scenario">
          {cases.map((item, index) => (
            <button
              key={item.title}
              type="button"
              aria-pressed={selected === index}
              data-point-now={selected === index ? "" : undefined}
              onClick={() => {
                setSelected(index);
                setPlaythrough((run) => run + 1);
              }}
              onKeyDown={(event) => {
                if (event.key === " ") event.stopPropagation();
              }}
            >
              <span className={styles.job}><strong>{item.title}</strong><small>{item.signal}</small></span>
              <span aria-hidden="true" className={styles.link}><i /></span>
              <b className={styles.protocol}>{item.bestFit}</b>
            </button>
          ))}
        </div>
      </div>
      {exchange && <figure className={styles.playback}>
        <figcaption>
          <strong>{exchange.name} message flow</strong>
          <button type="button" onClick={() => setPlaythrough(run => run + 1)}
            onKeyDown={event => { if (event.key === " ") event.stopPropagation(); }}>Replay flow</button>
        </figcaption>
        <div className={styles.endpoints}><b>{exchange.caller}</b><b>{exchange.service}</b></div>
        <ol key={playthrough} className={styles.sequence}>
          {(exchange.messages ?? []).map((message, index) => (
            <li key={index} style={{ "--delay": `${index * 1.55}s` } as CSSProperties}>
              <span className={styles.srOnly}>{message.direction === "send" ? exchange.caller : exchange.service} sends: </span>
              {message.label}
              <span aria-hidden="true" className={styles.track} data-direction={message.direction}><i /></span>
            </li>
          ))}
        </ol>
        <p>{exchange.takeaway}</p>
      </figure>}
      {!promoted && (
        <article className={styles.detail} aria-live="polite">
          <h4>{example.title} · {example.bestFit}</h4>
          <p>{example.situation}</p>
          <p><strong>Why it fits</strong> {example.rationale}</p>
          <p><strong>Reconsider when</strong> {example.reconsider}</p>
        </article>
      )}
    </section>
  );
}
