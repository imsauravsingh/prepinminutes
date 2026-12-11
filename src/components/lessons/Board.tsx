"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronRight, RotateCcw, X } from "lucide-react";
import { enter } from "@/components/motion";
import type { BoardCard, BoardColumn, BriefCard, LessonBoard } from "./types";
import styles from "./LessonPlayer.module.css";

/** PrepFlow Board: steps made of cards (sort, columns, flip, pick) drawn in the stage. */
export function Board({ board }: { board: LessonBoard }) {
  return (
    <div className={styles.board}>
      {board.prompt && <p className={styles.boardPrompt}>{board.prompt}</p>}
      {board.mode === "sort" && <Sort columns={board.columns} cards={board.cards} />}
      {board.mode === "columns" &&
        (board.compare ? (
          <Compare columns={board.columns} cards={board.cards} {...board.compare} />
        ) : (
          <Columns columns={board.columns} cards={board.cards} />
        ))}
      {board.mode === "flip" && <Flip cards={board.cards} />}
      {board.mode === "pick" && <Pick board={board} />}
      {board.mode === "brief" && <Brief board={board} />}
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

/** Comparison table: one row per point, columns side by side. Rows can be revealed one at a time. */
function Compare({
  columns,
  cards,
  rows,
  reveal = false,
  guided = false,
  notes,
  summary,
}: {
  columns: BoardColumn[];
  cards: BoardCard[];
  rows?: string[];
  reveal?: boolean;
  guided?: boolean;
  notes?: string[];
  summary?: { title: string; points: string[] };
}) {
  const byCol = columns.map((col) => cards.filter((c) => c.col === col.id));
  const total = Math.max(rows?.length ?? 0, ...byCol.map((l) => l.length));
  const [shown, setShown] = useState(reveal ? 1 : total);
  const labels = !!rows?.length;
  const tpl = `${labels ? "minmax(70px, 0.6fr) " : ""}repeat(${columns.length}, minmax(0, 1fr))`;

  return (
    <>
      <div className={styles.bCmp} style={{ gridTemplateColumns: tpl, ["--cmp-cols" as string]: columns.length }} role="table">
        <div className={styles.bCmpRow} role="row">
          {labels && <span role="columnheader" />}
          {columns.map((col) => (
            <div key={col.id} role="columnheader" className={`${styles.bCmpHead} ${col.tone ? styles[`bc_${col.tone}`] : ""}`}>
              <ColHead col={col} />
            </div>
          ))}
        </div>
        {Array.from({ length: Math.min(shown, total) }, (_, r) => (
          <CmpRow key={r} animate={reveal && r > 0} now={reveal && r === shown - 1 && shown > 1}>
            {labels && (
              <b role="rowheader" className={styles.bCmpLabel}>
                {rows?.[r]}
              </b>
            )}
            {byCol.map((list, i) => (
              <div key={columns[i].id} role="cell">
                {list[r] ? <Card c={list[r]} /> : <span className={styles.bCmpEmpty}>—</span>}
              </div>
            ))}
          </CmpRow>
        ))}
      </div>
      {reveal && guided && (
        <>
          <div className={styles.bGuide}>
            {shown < total ? (
              <>
                <button type="button" className={styles.bGuideNext} onClick={() => setShown((n) => n + 1)}>
                  Next point ({shown}/{total}) <ChevronRight size={14} aria-hidden />
                </button>
                <button type="button" className={styles.bGuideAll} onClick={() => setShown(total)}>
                  Show all
                </button>
              </>
            ) : (
              <button
                type="button"
                className={styles.bGuideAll}
                onClick={() => setShown(1)}
                aria-label="Start the comparison again"
              >
                <RotateCcw size={12} /> Again
              </button>
            )}
          </div>
          {shown < total ? (
            <div className={styles.bGuideNote} aria-live="polite">
              {notes?.[shown - 1] && (
                <p>
                  <b>{rows?.[shown - 1]}:</b> <span dangerouslySetInnerHTML={{ __html: notes[shown - 1] }} />
                </p>
              )}
              <small>
                Tap <b>Next point</b> above the table to see the next difference.
              </small>
            </div>
          ) : (
            summary && (
              <div className={styles.bGuideSum} aria-live="polite">
                <b>{summary.title}</b>
                <ul>
                  {summary.points.map((p) => (
                    <li key={p} dangerouslySetInnerHTML={{ __html: p }} />
                  ))}
                </ul>
              </div>
            )
          )}
        </>
      )}
      {reveal && !guided && (
        <span className={styles.bTrayBtns} style={{ marginLeft: 0 }}>
          {shown < total ? (
            <>
              <button type="button" onClick={() => setShown((n) => n + 1)}>
                Next point ({shown}/{total}) <ChevronRight size={12} aria-hidden />
              </button>
              <button type="button" onClick={() => setShown(total)}>
                Show all
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setShown(1)} aria-label="Start the comparison again">
              <RotateCcw size={12} /> Again
            </button>
          )}
        </span>
      )}
    </>
  );
}

function CmpRow({ animate, now, children }: { animate: boolean; now: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!animate) return;
    const h = enter(ref.current, "rise");
    return () => h.cancel();
    // play once, when the row appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={ref} role="row" className={`${styles.bCmpRow} ${now ? styles.bCmpNow : ""}`}>
      {children}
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
  // start: null opens with nothing selected so the reader decides before the answer shows
  const [cur, setCur] = useState<string | null>(board.start === null ? null : (board.start ?? board.options[0].id));
  const position = board.options.findIndex(option => option.id === cur);
  const next = board.options[position + 1];
  const opt = cur === null ? null : (board.options.find((o) => o.id === cur) ?? board.options[0]);
  return (
    <div className={styles.bPick} onKeyDown={event => { if (event.key === " ") event.stopPropagation(); }}>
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
      {!opt && <p className={styles.bVerdict}>Decide first, then tap a case to see the answer.</p>}
      {opt && (
        <dl key={cur} className={styles.bRows}>
          {opt.rows.map(([k, v, tone]) => (
            <div key={k} className={tone ? styles[tone] : ""}>
              <dt>{k}</dt>
              <dd className={v.length > 14 ? styles.bLong : undefined}>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {opt?.verdict && <p className={styles.bVerdict} aria-live="polite">{opt.verdict}</p>}
      {board.guided && (
        <div className={styles.guidedNav}>
          <span>Option {position + 1} of {board.options.length}</span>
          <button type="button" disabled={position <= 0} onClick={() => setCur(board.options[position - 1].id)}>Previous option</button>
          {next ? <button type="button" onClick={() => setCur(next.id)}>Next: {next.label} →</button>
            : <button type="button" onClick={() => setCur(board.options[0].id)}>Review from start</button>}
        </div>
      )}
    </div>
  );
}

/** Problem brief: the service in one look, then question cards that zoom open into a worked answer. */
function Brief({ board }: { board: Extract<LessonBoard, { mode: "brief" }> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ card: BriefCard; x: number; y: number; top: number; h: number } | null>(null);
  const [closing, setClosing] = useState(false);
  const [seen, setSeen] = useState<Record<string, boolean>>({});
  const [line, setLine] = useState(0);

  const show = (c: BriefCard, el: HTMLElement) => {
    // the open card covers the visible part of the board and grows out of the tapped card
    const board = wrap.current?.parentElement;
    const r = el.getBoundingClientRect();
    setOpen({
      card: c,
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      top: board?.scrollTop ?? 0,
      h: board?.clientHeight ?? 0,
    });
    setClosing(false);
    setLine(1);
  };
  const close = () => {
    if (!open) return;
    setSeen((s) => ({ ...s, [open.card.id]: true }));
    if (prefersReducedMotion()) setOpen(null);
    else setClosing(true);
  };
  // reveal the worked lines one by one
  useLayoutEffect(() => {
    if (!open || closing || line > open.card.steps.length) return;
    const id = window.setTimeout(() => setLine((n) => n + 1), prefersReducedMotion() ? 0 : 650);
    return () => window.clearTimeout(id);
  }, [open, closing, line]);
  useLayoutEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const done = board.cards.filter((c) => seen[c.id]).length;
  const c = open?.card;
  const max = c?.bars ? Math.max(...c.bars.map((b) => b.value)) : 1;
  return (
    <div className={styles.brief} ref={wrap}>
      <div className={styles.brWhat}>
        <p>{board.what}</p>
        {board.example && (
          <div className={styles.brExample}>
            <code>{board.example.from}</code>
            <ArrowRight size={16} aria-hidden />
            <code className={styles.brShort}>{board.example.to}</code>
          </div>
        )}
        <div className={styles.brJobs}>
          {board.jobs.map((j, k) => (
            <div key={k}>
              <b>{j.label}</b>
              <span>{j.text}</span>
            </div>
          ))}
        </div>
        {board.scope && (
          <div className={styles.brScope}>
            <span>
              <b>In scope:</b> {board.scope.inc.join(" · ")}
            </span>
            <span>
              <b>Out of scope:</b> {board.scope.exc.join(" · ")}
            </span>
          </div>
        )}
      </div>
      <div className={styles.brHead}>
        <b>Ask the interviewer</b>
        <em>
          {done}/{board.cards.length} understood
        </em>
      </div>
      <div className={styles.brCards}>
        {board.cards.map((q, k) => (
          <button
            type="button"
            key={q.id}
            className={`${styles.brCard} ${seen[q.id] ? styles.brSeen : ""}`}
            onClick={(e) => show(q, e.currentTarget)}
            aria-haspopup="dialog"
          >
            <small>
              {k + 1}. {q.topic}
              {seen[q.id] && <Check size={13} aria-label="understood" />}
            </small>
            <span>{q.ask}</span>
            {seen[q.id] ? <b>{q.answer}</b> : <i>Tap to see the answer</i>}
          </button>
        ))}
      </div>
      {open && c && (
        <div className={styles.brShade} style={{ top: open.top, height: open.h || undefined }} onClick={close}>
          <div
            role="dialog"
            aria-label={c.ask}
            className={`${styles.brOpen} ${closing ? styles.brClosing : ""}`}
            ref={(el) => {
              // grow out of the tapped card: origin = card centre in this box's own coordinates
              if (!el || el.dataset.origin) return;
              const sh = (el.parentElement as HTMLElement).getBoundingClientRect();
              el.style.setProperty("--ox", `${open.x - sh.left - el.offsetLeft}px`);
              el.style.setProperty("--oy", `${open.y - sh.top - el.offsetTop}px`);
              el.dataset.origin = "1";
            }}
            onClick={(e) => e.stopPropagation()}
            onAnimationEnd={() => closing && (setOpen(null), setClosing(false))}
          >
            <div className={styles.brOpenTop}>
              <small>{c.topic}</small>
              <button type="button" onClick={close} aria-label="Close">
                <X size={15} />
              </button>
            </div>
            <h4>{c.ask}</h4>
            <div className={styles.brAnswer}>{c.answer}</div>
            <ol className={styles.brSteps}>
              {c.steps.map((t, k) => (
                <li key={k} className={k < line ? styles.brIn : ""} dangerouslySetInnerHTML={{ __html: t }} />
              ))}
            </ol>
            {c.bars && (
              <div className={`${styles.brBars} ${line > c.steps.length ? styles.brIn : ""}`}>
                {c.bars.map((b, k) => (
                  <div key={k}>
                    <span>{b.label}</span>
                    <i
                      className={b.tone ? styles[`b_${b.tone}`] : ""}
                      style={{ width: `${Math.max(2, (b.value / max) * 100)}%` }}
                    />
                    <em>{b.text}</em>
                  </div>
                ))}
              </div>
            )}
            <div className={`${styles.brDecides} ${line > c.steps.length ? styles.brIn : ""}`}>
              <small>What it decides</small>
              {c.decides}
            </div>
            <button type="button" className={styles.brDone} onClick={close}>
              <Check size={14} />
              Got it, close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
