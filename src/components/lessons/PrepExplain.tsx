"use client";

import { Infographic } from "@/components/infographic/Infographic";
import { PrepWorkflow, type After } from "@/components/workflow/PrepWorkflow";
import { WorkflowParts } from "@/components/workflow/WorkflowParts";
import { useState, type ReactNode } from "react";
import { usePosition, type Reveal } from "./reveal";
import type { ComparisonOption, ExplanationCard, ExplanationOverview, ScenarioPair } from "./types";
import styles from "./PrepExplain.module.css";

export function PrepExplain({ cards, control }: { cards: [ExplanationCard, ...ExplanationCard[]]; control?: Reveal }) {
  const [position, setIndex] = usePosition(control);
  const index = Math.max(0, position);
  const card = cards[index] ?? cards[0];

  return (
    <section className={styles.stage} aria-label="Worked example"
      onKeyDown={(event) => {
        if (event.key === " ") event.stopPropagation();
      }}>
      <nav aria-label="Explore the explanation" className={styles.choices}>
        {cards.map((item, position) => (
          <button key={position} type="button" aria-current={index === position ? "step" : undefined}
            onClick={() => setIndex(position)}>{item.label}</button>
        ))}
      </nav>
      <div aria-live="polite">
        <article className={styles.card} key={index}>
          <p className={styles.count}>Case study · {index + 1} of {cards.length}</p>
          <h3>{card.question}</h3>
          <p>{card.example}</p>
          <details open>
            <summary>Explore the reasoning</summary>
            <p>{card.reasoning}</p>
          </details>
          {cards.length > 1 && !control && <div className={styles.choices}>
            {index > 0 && <button type="button" onClick={() => setIndex(index - 1)}>Previous part</button>}
            {cards[index + 1] ? <button type="button" onClick={() => setIndex(index + 1)}>Next: {cards[index + 1].label} →</button>
              : <button type="button" onClick={() => setIndex(0)}>Review from start</button>}
          </div>}
        </article>
      </div>
    </section>
  );
}

function DecisionExercise({ exercise }: { exercise: NonNullable<ScenarioPair["exercise"]> }) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <details className={styles.exercise} onKeyDown={(event) => {
      if ([" ", "ArrowLeft", "ArrowRight"].includes(event.key)) event.stopPropagation();
    }}>
      <summary>What would change your decision?</summary>
      <fieldset>
        <legend>{exercise.prompt}</legend>
        <div className={styles.choices}>
          {exercise.choices.map((choice, index) => (
            <button key={choice.label} type="button" aria-pressed={selected === index}
              onClick={() => setSelected(index)}>{choice.label}</button>
          ))}
        </div>
      </fieldset>
      <div role="status">{selected !== null && <p>{exercise.choices[selected].consequence}</p>}</div>
    </details>
  );
}

function CompareScenarios({ pairs }: { pairs: [ScenarioPair, ...ScenarioPair[]] }) {
  const [selected, setSelected] = useState(0);
  const pair = pairs[selected];

  return (
    <section className={styles.comparison} aria-label="Compare marketplace scenarios">
      <h4>Compare scenarios</h4>
      <div className={styles.choices} role="group" aria-label="Choose a scenario pair">
        {pairs.map((item, index) => (
          <button key={item.label} type="button" aria-pressed={selected === index}
            onKeyDown={(event) => { if (event.key === " ") event.stopPropagation(); }}
            onClick={() => setSelected(index)}>{item.label}</button>
        ))}
      </div>
      <div aria-live="polite">
        <h4>{pair.question}</h4>
        <div key={pair.label} className={styles.pair}>
          {pair.cases.map((scenario) => (
            <article key={scenario.choice}>
              <p>{scenario.situation}</p>
              <h5>{scenario.choice}</h5>
              <ol className={styles.path} aria-label="Design sequence">
                {scenario.path.map((part) => <li key={part}>{part}</li>)}
              </ol>
              <dl>
                <dt>Gain</dt><dd>{scenario.benefit}</dd>
                <dt>Cost</dt><dd>{scenario.cost}</dd>
              </dl>
            </article>
          ))}
        </div>
      </div>
      {pair.exercise && <DecisionExercise key={pair.label} exercise={pair.exercise} />}
    </section>
  );
}

function ComparisonGuide({ options }: { options: [ComparisonOption, ...ComparisonOption[]] }) {
  const [selected, setSelected] = useState(0);
  const option = options[selected];

  return (
    <section className={styles.guide} aria-label="Compare options">
      <div className={styles.tableWrap} tabIndex={0} aria-label="Comparison table" role="region">
        <table>
          <caption>Compare your options</caption>
          <thead><tr>{["Option", "Interaction", "Use when", "Poor fit when"].map(label =>
            <th key={label} scope="col">{label}</th>
          )}</tr></thead>
          <tbody>{options.map(item => (
            <tr key={item.name}>
              <th scope="row">{item.name}</th><td>{item.interaction}</td>
              <td>{item.useWhen}</td><td>{item.poorFit}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <h4>Explore a worked example</h4>
      <div className={styles.choices} role="group" aria-label="Choose an option">
        {options.map((item, index) => (
          <button type="button" key={item.name} aria-pressed={selected === index}
            onKeyDown={event => { if (event.key === " ") event.stopPropagation(); }}
            onClick={() => setSelected(index)}>{item.name}</button>
        ))}
      </div>
      <article className={styles.detail} aria-live="polite">
        <h5>{option.name} in practice</h5><p>{option.example}</p>
        <dl>
          <div><dt>Advantage</dt><dd>{option.benefit}</dd></div>
          <div><dt>Cost</dt><dd>{option.cost}</dd></div>
          <div><dt>Limitation</dt><dd>{option.limitation}</dd></div>
        </dl>
      </article>
    </section>
  );
}

/** `after` is the lesson's next step. The workflow's own Next button leads there, so the page has only one. */
export function PrepExplainOverview({
  overview,
  after,
  drill,
  introPanel,
  introBar,
}: {
  overview: ExplanationOverview;
  after?: After;
  /** Shown directly under the heading. */
  drill?: ReactNode;
  /** When set, only this one point of the infographic is shown (with `introBar`); the rest comes after the last one. */
  introPanel?: number;
  introBar?: ReactNode;
}) {
  if (introPanel !== undefined && overview.infographic) {
    const one = { ...overview.infographic, panels: [overview.infographic.panels[introPanel]] };
    return (
      <section className={overview.tone === "light" ? `${styles.overview} ${styles.light}` : styles.overview} aria-label="Decision overview" data-tone={overview.tone}>
        <header className={styles.overviewHeader}>
          <p className={styles.count}>Decision overview</p>
          <h3>{overview.title}</h3>
          <p>{overview.context}</p>
        </header>
        {introBar}
        <div onKeyDown={(e) => e.key === " " && e.stopPropagation()}>
          <Infographic spec={one} from={introPanel + 1} />
        </div>
      </section>
    );
  }
  const info = overview.infographic && (
    // Space presses the focused button here; the lesson page would otherwise use it to pause.
    <div onKeyDown={(e) => e.key === " " && e.stopPropagation()}>
      <Infographic spec={overview.infographic} from={1} />
    </div>
  );
  return (
    <section className={overview.tone === "light" ? `${styles.overview} ${styles.light}` : styles.overview} aria-label="Decision overview" data-tone={overview.tone}>
      <header className={styles.overviewHeader}>
        <p className={styles.count}>Decision overview</p>
        <h3>{overview.title}</h3>
        <p>{overview.context}</p>
      </header>
      {drill}
      {overview.workflow && (
        <section className={styles.workflow}>
          <h4>See it work</h4>
          <p>Start with one step, then zoom out. Choose a level, or select a part to find it in the picture.</p>
          {Array.isArray(overview.workflow) ? (
            <WorkflowParts parts={overview.workflow} after={after} />
          ) : (
            <PrepWorkflow spec={overview.workflow} after={after} />
          )}
        </section>
      )}
      {!drill && info}
      {overview.options && <ComparisonGuide options={overview.options} />}
      {overview.comparisons && <CompareScenarios pairs={overview.comparisons} />}
      {!overview.options && <ol className={styles.overviewList}>
        {overview.stages.map(({ label, summary }) => (
          <li key={label}><strong>{label}</strong><span>{summary}</span></li>
        ))}
      </ol>}
    </section>
  );
}
