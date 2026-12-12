"use client";

import { useEffect, useRef, useState } from "react";
import { useFlip } from "@/components/motion/useFlip";
import { useDeliveryMotion } from "./useDeliveryMotion";
import { orderedPage } from "./orderedPage";
import type { DatabaseFrame, DatabaseLesson, DatabaseTable } from "./types";
import styles from "./PrepDB.module.css";

function Table({ table, speed, boundary, delivery = false }: { table: DatabaseTable; speed: number; boundary?: number; delivery?: boolean }) {
  const body = useRef<HTMLTableSectionElement>(null);
  useFlip(body, { duration: 650 / speed });
  return <table>
    <caption>{table.name}</caption>
    <thead><tr>{table.columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
    <tbody ref={delivery ? undefined : body}>{table.rows.map((row, index) => (
      <tr key={row.id} data-flip={row.id} data-picked={table.highlighted?.includes(row.id)} data-cut={index + 1 === boundary}>
        {row.cells.map((cell, index) => <td key={table.columns[index]}>{cell ?? "NULL"}</td>)}
      </tr>
    ))}</tbody>
  </table>;
}

function DeliveryView({ source, delivery, speed, step }: {
  step: string;
  source: DatabaseTable;
  delivery: NonNullable<DatabaseFrame["delivery"]>;
  speed: number;
}) {
  const canvas = useRef<HTMLDivElement>(null);
  useDeliveryMotion(canvas, step, speed);
  const cards = useRef<HTMLOListElement>(null);

  const { ranked, result, offset, limit, appTitle } = delivery;
  return <div ref={canvas} className={styles.canvas} data-phase={result ? "app" : ranked.rows.length ? "result" : "source"}>
    <section className={styles.station} data-area="source">
      <header><strong>Database</strong><small>{source.rows.length} rows</small></header>
      <Table delivery table={source} speed={speed} />
    </section>
    <section className={styles.station} data-area="result">
      <header><strong>Result window</strong><small>{result ? `${result.rows.length} returned` : "Working rows"}</small></header>
      <Table delivery table={ranked} speed={speed} boundary={result && offset !== undefined ? offset + result.rows.length : undefined} />
      {result && limit !== undefined && <code>OFFSET {offset} · LIMIT {limit}</code>}
    </section>
    <section className={styles.appPreview} data-area="app" aria-label="Application preview">
      <header><small>Application</small><h4>{appTitle}</h4></header>
      <ol ref={cards}>{result?.rows.map(row => <li key={row.id} data-flip={row.id}>
        <strong>{row.cells[0]}</strong><span>{row.cells[1]} {result.columns[1]}</span>
      </li>)}</ol>
      <p role="status">{result ? `${result.rows.length} returned rows → ${result.rows.length} cards` : "Waiting for the query result…"}</p>
    </section>
  </div>;
}

export function PrepDB({ spec, paused, speed, standalone = false }: { spec: DatabaseLesson; paused: boolean; speed: number; standalone?: boolean }) {
  const [choice, setChoice] = useState(0);
  const [stage, setStage] = useState(0);
  const [ascending, setAscending] = useState(false);
  const [offset, setOffset] = useState(0);
  const [inView, setInView] = useState(true);
  const root = useRef<HTMLElement>(null);
  const scenarios = [...(spec.page ? [orderedPage(spec.page, ascending, offset)] : []), ...(spec.scenarios ?? [])];
  const scenario = scenarios[choice];
  const last = (scenario?.frames.length ?? 0) - 1;

  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!inView || paused || stage >= last || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setStage(stage + 1), 3200 / speed);
    return () => window.clearTimeout(timer);
  }, [choice, stage, ascending, offset, paused, speed, last, inView]);

  if (!scenario) return <p>No database scenario is configured.</p>;
  const frame = scenario.frames[stage];
  return <section ref={root} className={styles.lab} data-standalone={standalone} aria-label={spec.title}>
    <h4>{spec.title}</h4>
    <div className={styles.settings}>
      {scenarios.length > 1 && <label>Scenario <select value={choice} onChange={event => { setChoice(Number(event.target.value)); setStage(0); }}>
        {scenarios.map((s, i) => <option key={s.title} value={i}>{s.title}</option>)}
      </select></label>}
      {choice === 0 && spec.page && <>
        <label>Sort <select value={ascending ? "ASC" : "DESC"} onChange={event => { setAscending(event.target.value === "ASC"); setStage(0); }}>
          <option value="DESC">Largest first</option><option value="ASC">Smallest first</option>
        </select></label>
        <label>Page <select value={offset} onChange={event => { setOffset(Number(event.target.value)); setStage(0); }}>
          {Array.from({ length: Math.ceil(spec.page.rows.length / spec.page.pageSize) }, (_, i) =>
            <option key={i} value={i * spec.page!.pageSize}>{i + 1}</option>)}
        </select></label>
      </>}
    </div>
    <pre>{frame.sql.split("\n").map((line, i, lines) => <code key={i} data-active={i === lines.length - 1}>{line}</code>)}</pre>
    {frame.delivery ? <DeliveryView key={choice} step={`${stage}/${ascending}/${offset}`} source={frame.tables[0]} delivery={frame.delivery} speed={speed} />
      : <div className={styles.panels}>{frame.tables.map(table => <Table key={table.name} table={table} speed={speed} />)}</div>}
    <p aria-live="polite">{frame.note}</p>
    <div className={styles.settings}>
      <button type="button" disabled={stage === 0} onClick={() => setStage(stage - 1)}>← Back</button>
      <strong>Step {stage + 1} of {last + 1}</strong>
      <button type="button" onClick={() => setStage(stage === last ? 0 : stage + 1)}>
        {stage === last ? "Replay from start" : `Next: ${scenario.frames[stage + 1].label} →`}
      </button>
    </div>
    <nav aria-label="Database events" className={styles.settings}>{scenario.frames.map((event, i) =>
      <button key={i} type="button" aria-pressed={stage === i} onClick={() => setStage(i)}>{i + 1}. {event.label}</button>)}</nav>
  </section>;
}
