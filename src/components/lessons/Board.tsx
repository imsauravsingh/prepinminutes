"use client";

import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import type { BoardCard, BoardColumn, LessonBoard } from "./types";
import styles from "./LessonPlayer.module.css";

/** PrepFlow Board: steps made of cards (sort, columns, flip, pick) drawn in the stage. */
export function Board({ board }: { board: LessonBoard }) {
  return (
    <div className={styles.board}>
      {board.prompt && <p className={styles.boardPrompt}>{board.prompt}</p>}
      {board.mode === "sort" && <Sort columns={board.columns} cards={board.cards} />}
      {board.mode === "columns" && <Columns columns={board.columns} cards={board.cards} />}
      {board.mode === "flip" && <Flip cards={board.cards} />}
      {board.mode === "pick" && <Pick board={board} />}
    </div>
  );
}

function Card({ c, onClick, active, mark }: { c: BoardCard; onClick?: () => void; active?: boolean; mark?: "ok" | "no" }) {
  const cls = [
    styles.bCard,
    c.tone ? styles[`b_${c.tone}`] : "",
    active ? styles.bActive : "",
    mark ? styles[`b_${mark}`] : "",
  ].join(" ");
  const body = (
    <>
      <span>{c.text}</span>
      {c.sub && <small>{c.sub}</small>}
    </>
  );
  return onClick ? (
    <button type="button" className={cls} onClick={onClick} aria-pressed={active}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function ColHead({ col, n, total }: { col: BoardColumn; n?: number; total?: number }) {
  return (
    <div className={styles.bColHead}>
      <b>{col.label}</b>
      {total !== undefined && (
        <em>
          {n}/{total}
        </em>
      )}
      {col.help && <small>{col.help}</small>}
    </div>
  );
}

function Columns({ columns, cards }: { columns: BoardColumn[]; cards: BoardCard[] }) {
  return (
    <div className={styles.bCols} style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
      {columns.map((col) => (
        <div key={col.id} className={`${styles.bCol} ${col.tone ? styles[`bc_${col.tone}`] : ""}`}>
          <ColHead col={col} />
          {cards
            .filter((c) => c.col === col.id)
            .map((c) => (
              <Card key={c.id} c={c} />
            ))}
        </div>
      ))}
    </div>
  );
}

function Sort({ columns, cards }: { columns: BoardColumn[]; cards: BoardCard[] }) {
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [sel, setSel] = useState<string | null>(cards[0]?.id ?? null);
  const [miss, setMiss] = useState<{ card: string; col: string } | null>(null);
  const [tries, setTries] = useState(0);
  const left = cards.filter((c) => !placed[c.id]);
  const done = left.length === 0;
  const selected = cards.find((c) => c.id === sel);
  const [good, setGood] = useState<BoardCard | null>(null);

  const drop = (col: string) => {
    if (!selected) return;
    setTries((t) => t + 1);
    if (selected.col === col) {
      const nextPlaced = { ...placed, [selected.id]: col };
      setPlaced(nextPlaced);
      setMiss(null);
      setGood(selected);
      setSel(cards.find((c) => !nextPlaced[c.id])?.id ?? null);
    } else {
      setMiss({ card: selected.id, col });
      setGood(null);
    }
  };
  const reset = () => {
    setPlaced({});
    setMiss(null);
    setTries(0);
    setGood(null);
    setSel(cards[0]?.id ?? null);
  };
  const showAll = () => {
    setPlaced(Object.fromEntries(cards.map((c) => [c.id, c.col || ""])));
    setMiss(null);
    setGood(null);
    setSel(null);
  };
  const missCol = miss && columns.find((c) => c.id === miss.col);

  return (
    <>
      <div className={styles.bTray}>
        {done ? (
          <span className={styles.bDone}>
            <Check size={14} aria-hidden /> All {cards.length} sorted · {tries - cards.length} wrong tries
          </span>
        ) : (
          left.map((c) => (
            <Card
              key={c.id}
              c={c}
              active={c.id === sel}
              onClick={() => {
                setSel(c.id);
                setMiss(null);
              }}
            />
          ))
        )}
        <span className={styles.bTrayBtns}>
          {!done && (
            <button type="button" onClick={showAll}>
              Show answers
            </button>
          )}
          <button type="button" onClick={reset} aria-label="Start the sort again">
            <RotateCcw size={12} /> Again
          </button>
        </span>
      </div>
      <p className={`${styles.bHint} ${miss ? styles.bHintNo : ""}`} aria-live="polite">
        {miss && missCol ? (
          <>
            <X size={13} aria-hidden /> Not {missCol.label}. {selected?.why}
          </>
        ) : (
          <>
            {good && (
              <span className={styles.bHintOk}>
                <Check size={13} aria-hidden /> {good.why}{" "}
              </span>
            )}
            {selected && !good && <>Where does “{selected.text}” go? Tap a column.</>}
            {selected && good && <>Next: “{selected.text}”.</>}
          </>
        )}
      </p>
      <div className={styles.bCols} style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {columns.map((col) => {
          const inCol = cards.filter((c) => placed[c.id] === col.id);
          const total = cards.filter((c) => c.col === col.id).length;
          return (
            <button
              type="button"
              key={col.id}
              className={`${styles.bCol} ${styles.bDrop} ${col.tone ? styles[`bc_${col.tone}`] : ""} ${
                miss?.col === col.id ? styles.bShake : ""
              }`}
              onClick={() => drop(col.id)}
              disabled={!selected}
              aria-label={`Put the card in ${col.label}`}
            >
              <ColHead col={col} n={inCol.length} total={total} />
              {inCol.map((c) => (
                <Card key={c.id} c={c} mark="ok" />
              ))}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Flip({ cards }: { cards: BoardCard[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const all = cards.every((c) => open[c.id]);
  return (
    <>
      <div className={styles.bFlips}>
        {cards.map((c) => (
          <button
            type="button"
            key={c.id}
            className={`${styles.bFlip} ${open[c.id] ? styles.bTurned : ""}`}
            onClick={() => setOpen((o) => ({ ...o, [c.id]: !o[c.id] }))}
            aria-pressed={!!open[c.id]}
          >
            <span className={styles.bFront}>
              <b>{c.text}</b>
              {c.sub && <small>{c.sub}</small>}
            </span>
            <span className={`${styles.bBack} ${c.tone ? styles[`b_${c.tone}`] : ""}`}>
              <small>{c.text}</small>
              <b>{c.back}</b>
            </span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className={styles.bLink}
        onClick={() => setOpen(all ? {} : Object.fromEntries(cards.map((c) => [c.id, true])))}
      >
        {all ? "Turn all back" : "Turn all"}
      </button>
    </>
  );
}

function Pick({ board }: { board: Extract<LessonBoard, { mode: "pick" }> }) {
  const [cur, setCur] = useState(board.start ?? board.options[0].id);
  const opt = board.options.find((o) => o.id === cur) ?? board.options[0];
  return (
    <div className={styles.bPick}>
      <div className={styles.bOpts} role="radiogroup">
        {board.options.map((o) => (
          <button
            type="button"
            role="radio"
            aria-checked={o.id === cur}
            key={o.id}
            className={o.id === cur ? styles.bActive : ""}
            onClick={() => setCur(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
      <dl key={cur} className={styles.bRows}>
        {opt.rows.map(([k, v, tone]) => (
          <div key={k} className={tone ? styles[tone] : ""}>
            <dt>{k}</dt>
            <dd className={v.length > 14 ? styles.bLong : undefined}>{v}</dd>
          </div>
        ))}
      </dl>
      {opt.verdict && <p className={styles.bVerdict}>{opt.verdict}</p>}
    </div>
  );
}
