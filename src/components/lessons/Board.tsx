"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { firstIds, usePosition, useReveal, type Reveal } from "./reveal";
import { ArrowRight, Check, ChevronRight, RotateCcw, X } from "lucide-react";
import { enter } from "@/components/motion";
import type { BoardCard, BoardColumn, BriefCard, LessonBoard } from "./types";
import styles from "./LessonPlayer.module.css";

/** Keeps the current point visible, scrolling only the board so the page and the Next button stay put. */
function useKeepInView<T extends HTMLElement>(current: string | undefined) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    const box = el?.closest<HTMLElement>(`.${styles.board}`);
    if (!el || !box) return;
    const e = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (e.bottom > b.bottom) box.scrollBy({ top: e.bottom - b.bottom + 12, behavior: "smooth" });
    else if (e.top < b.top) box.scrollBy({ top: e.top - b.top - 12, behavior: "smooth" });
  }, [current]);
  return ref;
}

/** PrepFlow Board: steps made of cards (sort, columns, flip, pick) drawn in the stage. */
export function Board({ board, reveal }: { board: LessonBoard; reveal?: Reveal }) {
  return (
    <div className={styles.board}>
      {board.prompt && <p className={styles.boardPrompt}>{board.prompt}</p>}
      {board.mode === "sort" && <Sort columns={board.columns} cards={board.cards} control={reveal} />}
      {board.mode === "columns" &&
        (board.compare ? (
          <Compare columns={board.columns} cards={board.cards} control={reveal} {...board.compare} />
        ) : (
          <Columns columns={board.columns} cards={board.cards} />
        ))}
      {board.mode === "flip" && <Flip cards={board.cards} control={reveal} />}
      {board.mode === "pick" && <Pick board={board} control={reveal} />}
      {board.mode === "brief" && <Brief board={board} control={reveal} />}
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
  control,
}: {
  control?: Reveal;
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
  const { opened, setOpened } = useReveal(control, firstIds(reveal ? 1 : total));
  const shown = reveal ? Math.max(1, opened.length) : total;
  const setShown = (n: number) => setOpened(firstIds(n));
  const nowRef = useKeepInView<HTMLDivElement>(control && String(shown));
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
          <CmpRow
            key={r}
            animate={reveal && r > 0}
            now={reveal && r === shown - 1 && (shown > 1 || !!control)}
            innerRef={r === shown - 1 ? nowRef : undefined}
          >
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
                {!control && (
                  <button type="button" className={styles.bGuideNext} onClick={() => setShown(shown + 1)}>
                    Next point ({shown}/{total}) <ChevronRight size={14} aria-hidden />
                  </button>
                )}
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
                {control ? "Press" : "Tap"} <b>{control ? "Next" : "Next point"}</b> {control ? "" : "above the table "}to see the next difference.
              </small>
            </div>
          ) : (
            <>
            {control && notes?.[total - 1] && (
              <div className={styles.bGuideNote}>
                <p>
                  <b>{rows?.[total - 1]}:</b> <span dangerouslySetInnerHTML={{ __html: notes[total - 1] }} />
                </p>
              </div>
            )}
            {summary && (
              <div className={styles.bGuideSum} aria-live="polite">
                <b>{summary.title}</b>
                <ul>
                  {summary.points.map((p) => (
                    <li key={p} dangerouslySetInnerHTML={{ __html: p }} />
                  ))}
                </ul>
              </div>
            )}
            </>
          )}
        </>
      )}
      {reveal && !guided && (
        <span className={styles.bTrayBtns} style={{ marginLeft: 0 }}>
          {shown < total ? (
            <>
              {!control && (
                <button type="button" onClick={() => setShown(shown + 1)}>
                  Next point ({shown}/{total}) <ChevronRight size={12} aria-hidden />
                </button>
              )}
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

function CmpRow({
  animate,
  now,
  innerRef,
  children,
}: {
  animate: boolean;
  now: boolean;
  innerRef?: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}) {
  const own = useRef<HTMLDivElement>(null);
  const ref = innerRef ?? own;
  useLayoutEffect(() => {
    if (!animate) return;
    const h = enter(ref.current ?? own.current, "rise");
    return () => h.cancel();
    // play once, when the row appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={ref} role="row" className={`${styles.bCmpRow} ${now ? styles.bCmpNow : ""}`} data-point-now={now || undefined}>
      {children}
    </div>
  );
}

function Sort({ columns, cards, control }: { columns: BoardColumn[]; cards: BoardCard[]; control?: Reveal }) {
  const { opened, setOpened } = useReveal(control, []);
  const placed: Record<string, string> = Object.fromEntries(
    cards.filter((c) => opened.includes(c.id)).map((c) => [c.id, c.col || ""]),
  );
  const [picked, setSel] = useState<string | null>(null);
  const [missed, setMiss] = useState<{ card: string; col: string; after: number } | null>(null);
  const [wrong, setWrong] = useState(0);
  const left = cards.filter((c) => !placed[c.id]);
  const done = left.length === 0;
  const sel = picked && !placed[picked] ? picked : (left[0]?.id ?? null);
  const selected = cards.find((c) => c.id === sel);
  // a miss is out of date once another card has been placed
  const miss = missed && missed.after === opened.length ? missed : null;
  const good = cards.find((c) => c.id === opened[opened.length - 1]) ?? null;
  const nowRef = useKeepInView<HTMLDivElement>(control && good?.id);

  const drop = (col: string) => {
    if (!selected) return;
    if (selected.col === col) {
      setOpened([...opened, selected.id]);
      setMiss(null);
      setSel(null);
    } else {
      setWrong((n) => n + 1);
      setMiss({ card: selected.id, col, after: opened.length });
    }
  };
  const reset = () => {
    setOpened([]);
    setMiss(null);
    setWrong(0);
    setSel(null);
  };
  const showAll = () => {
    setOpened([...opened, ...left.map((c) => c.id)]);
    setMiss(null);
  };
  const missCol = miss && columns.find((c) => c.id === miss.col);

  return (
    <>
      <div className={styles.bTray}>
        {done ? (
          <span className={styles.bDone}>
            <Check size={14} aria-hidden /> All {cards.length} sorted · {wrong} wrong tries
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
              {inCol.map((c) =>
                control && c.id === good?.id ? (
                  <div key={c.id} ref={nowRef} className={styles.subNow}>
                    <Card c={c} mark="ok" />
                  </div>
                ) : (
                  <Card key={c.id} c={c} mark="ok" />
                ),
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Flip({ cards, control }: { cards: BoardCard[]; control?: Reveal }) {
  const { opened, setOpened } = useReveal(control, []);
  const open: Record<string, boolean> = Object.fromEntries(opened.map((id) => [id, true]));
  const all = cards.every((c) => open[c.id]);
  const current = control ? opened[opened.length - 1] : undefined;
  const nowRef = useKeepInView<HTMLButtonElement>(current);
  return (
    <>
      <div className={styles.bFlips}>
        {cards.map((c) => (
          <button
            type="button"
            key={c.id}
            ref={c.id === current ? nowRef : undefined}
            className={`${styles.bFlip} ${open[c.id] ? styles.bTurned : ""} ${c.id === current ? styles.subNow : ""}`}
            onClick={() => setOpened(open[c.id] ? opened.filter((id) => id !== c.id) : [...opened, c.id])}
            aria-pressed={!!open[c.id]}
          >
            <span className={styles.bFront} aria-hidden={!!open[c.id]}>
              <b>{c.text}</b>
              {c.sub && <small>{c.sub}</small>}
            </span>
            <span className={`${styles.bBack} ${c.tone ? styles[`b_${c.tone}`] : ""}`} aria-hidden={!open[c.id]}>
              <small>{c.text}</small>
              <b>{c.back}</b>
            </span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className={styles.bLink}
        onClick={() => setOpened(all ? [] : [...opened, ...cards.filter((c) => !open[c.id]).map((c) => c.id)])}
      >
        {all ? "Turn all back" : "Turn all"}
      </button>
    </>
  );
}

function Pick({ board, control }: { board: Extract<LessonBoard, { mode: "pick" }>; control?: Reveal }) {
  // start: null opens with nothing selected so the reader decides before the answer shows
  const first = board.start === null ? -1 : board.options.findIndex((o) => o.id === (board.start ?? board.options[0].id));
  const [position, setPosition] = usePosition(control, first);
  const cur = board.options[position]?.id ?? null;
  const setCur = (id: string) => setPosition(board.options.findIndex((o) => o.id === id));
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
      {board.guided && !control && (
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
function Brief({ board, control }: { board: Extract<LessonBoard, { mode: "brief" }>; control?: Reveal }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ card: BriefCard; x: number; y: number; top: number; h: number } | null>(null);
  const [closing, setClosing] = useState(false);
  const { opened, setOpened } = useReveal(control, []);
  const seen: Record<string, boolean> = Object.fromEntries(opened.map((id) => [id, true]));
  const [line, setLine] = useState(0);
  const current = control ? opened[opened.length - 1] : undefined;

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
    if (control && current !== c.id) setOpened([...opened.filter((id) => id !== c.id), c.id]);
  };
  const close = () => {
    if (!open) return;
    if (!seen[open.card.id]) setOpened([...opened, open.card.id]);
    if (prefersReducedMotion()) setOpen(null);
    else setClosing(true);
  };
  // the panel's Back and Next open the matching card
  const last = useRef(current);
  useEffect(() => {
    if (current === last.current) return;
    last.current = current;
    const k = board.cards.findIndex((c) => c.id === current);
    const el = wrap.current?.querySelectorAll<HTMLElement>(`.${styles.brCard}`)[k];
    if (el) show(board.cards[k], el);
    else setOpen(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);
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
