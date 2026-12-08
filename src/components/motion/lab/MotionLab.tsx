"use client";

import { useEffect, useRef, useState } from "react";
import {
  Collapse,
  MotionProvider,
  Presence,
  ProgressBar,
  Reveal,
  Roll,
  Swap,
  chevronStyle,
  effect,
  useEscape,
  useFlip,
  useMotion,
  useStepNav,
  type EffectName,
} from "@/components/motion";
import s from "./MotionLab.module.css";
import { Board } from "@/components/lessons/Board";

/**
 * PrepMotion lab: every primitive on one page, in PrepFlow's own look.
 * Used for manual review and for the browser validation script (data-testid hooks).
 * Dev only; the route returns 404 in production.
 */

const STEPS = [
  {
    tag: "REQUEST",
    title: "The page asks for data",
    body: "A user opens the dashboard. The app sends one request to the API.",
    code: "GET /api/topics",
  },
  {
    tag: "QUERY",
    title: "The API asks the database",
    body: "The API turns the request into a query and waits for rows.",
    code: "SELECT * FROM topics;",
  },
  {
    tag: "RESULT",
    title: "Rows come back",
    body: "The database returns a copy of each row it read. The table itself is untouched.",
    code: "→ 6 rows",
  },
  {
    tag: "CACHE",
    title: "Keep a copy close",
    body: "The API stores the answer for a minute, so the next request skips the database. This step has more to say, so the box grows to fit it and shrinks again on the next step, instead of jumping.",
    code: "SET topics:all EX 60",
  },
  {
    tag: "DONE",
    title: "The page draws cards",
    body: "Each row becomes a card, in the order it arrived. Request answered.",
    code: "render(rows)",
  },
];

const CHAPTERS = [
  { name: "Fundamentals", items: ["Requirements", "Back-of-envelope maths", "APIs"] },
  { name: "Scaling", items: ["Load balancers", "Caching", "Sharding"] },
  { name: "Reliability", items: ["Replication", "Failover"] },
];

export default function MotionLab() {
  const [speed, setSpeed] = useState(1);
  const [reduced, setReduced] = useState<"auto" | "reduce" | "full">("auto");
  return (
    <MotionProvider speed={speed} reduced={reduced}>
      <main className={s.page}>
        <header className={s.top}>
          <div>
            <p className={s.kicker}>PrepMotion</p>
            <h1>Motion lab</h1>
            <p className={s.muted}>
              Every animation primitive, driven by shared presets. Use ← → to step, [ for the drawer, / for search.
            </p>
          </div>
          <div className={s.controls}>
            <label>
              Speed
              <select data-testid="speed" value={speed} onChange={(e) => setSpeed(+e.target.value)}>
                <option value={1}>1×</option>
                <option value={2}>0.5× (slower)</option>
                <option value={4}>0.25× (slower)</option>
              </select>
            </label>
            <label>
              Motion
              <select data-testid="reduced" value={reduced} onChange={(e) => setReduced(e.target.value as typeof reduced)}>
                <option value="auto">Follow system</option>
                <option value="reduce">Reduced</option>
                <option value="full">Full</option>
              </select>
            </label>
          </div>
        </header>
        <div className={s.grid}>
          <StepDemo />
          <div className={s.col}>
            <OverlayDemo />
            <AccordionDemo />
          </div>
          <ListDemo />
          <EffectsDemo />
          <CompareDemo />
        </div>
      </main>
    </MotionProvider>
  );
}

function StepDemo() {
  const nav = useStepNav({ count: STEPS.length, autoplayMs: 2200 });
  const st = STEPS[nav.index];
  const nextTitle = STEPS[nav.index + 1]?.title;
  return (
    <section className={`${s.card} ${s.stepCard}`} data-testid="step-card">
      <div className={s.stepHead}>
        <span className={s.counter}>
          Step{" "}
          <span data-testid="num">
            <Roll value={nav.index + 1} dir={nav.dir} className={s.num} />
          </span>{" "}
          / {STEPS.length}
        </span>
        <span data-testid="tag">
          <Roll value={st.tag} dir={nav.dir} axis="fade" className={s.tag} />
        </span>
      </div>
      <ProgressBar value={nav.index + 1} max={STEPS.length} label="Lesson progress" className={s.track} fillClassName={s.fill} />
      <Swap k={nav.index} dir={nav.dir} className={s.stage} announce>
        <div data-testid="step-text">
          <h2 className={s.h2}>{st.title}</h2>
          <p>{st.body}</p>
        </div>
      </Swap>
      <div data-testid="code">
        <Swap k={nav.index} dir={nav.dir} preset="lines" className={s.code}>
          <code>{st.code}</code>
        </Swap>
      </div>
      <div className={s.nav}>
        <button className={s.btn} onClick={nav.prev} disabled={!nav.canPrev} data-testid="back">
          ← Back
        </button>
        <button className={`${s.btn} ${s.play}`} onClick={() => nav.setPlaying(!nav.playing)} aria-pressed={nav.playing}>
          {nav.playing ? "Pause" : "Autoplay"}
        </button>
        <button className={`${s.btn} ${s.primary}`} onClick={nav.next} disabled={!nav.canNext} data-testid="next">
          <span data-testid="nextlbl" className={s.nextWrap}>
            <Roll value={nextTitle ?? "Finished"} dir={nav.dir} axis="x" className={s.nextLbl}>
              {nextTitle ? `Next: ${nextTitle}` : "Finished"}
            </Roll>
          </span>
          <span aria-hidden> →</span>
        </button>
      </div>
      <ol className={s.dots}>
        {STEPS.map((x, i) => (
          <li key={x.tag} className={i < nav.index ? s.done : i === nav.index ? s.now : ""}>
            <button onClick={() => nav.go(i)} aria-current={i === nav.index ? "step" : undefined}>
              {i + 1}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

function OverlayDemo() {
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const [menu, setMenu] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string; show: boolean }[]>([]);
  const nextId = useRef(1);
  useEscape(palette, () => setPalette(false));
  useEscape(menu, () => setMenu(false));
  useEscape(drawer, () => setDrawer(false));

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === "[") setDrawer((d) => !d);
      if (e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const toast = () => {
    const id = nextId.current++;
    setToasts((t) => [...t, { id, text: `Saved progress #${id}`, show: true }]);
    setTimeout(() => setToasts((t) => t.map((x) => (x.id === id ? { ...x, show: false } : x))), 2200);
  };

  return (
    <section className={s.card}>
      <h3 className={s.h3}>Overlays</h3>
      <div className={s.row}>
        <button className={s.btn} data-testid="drawer-btn" onClick={() => setDrawer((d) => !d)}>
          Course drawer <kbd>[</kbd>
        </button>
        <button className={s.btn} data-testid="palette-btn" onClick={() => setPalette(true)}>
          Search <kbd>/</kbd>
        </button>
        <div className={s.menuWrap}>
          <button className={s.btn} data-testid="menu-btn" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            Language <span style={chevronStyle(menu)}>›</span>
          </button>
          <Presence show={menu} preset="dropdown">
            <ul className={s.menu} role="menu" data-testid="menu">
              {["English", "हिन्दी", "Español"].map((l) => (
                <li key={l}>
                  <button role="menuitem" onClick={() => setMenu(false)}>
                    {l}
                  </button>
                </li>
              ))}
            </ul>
          </Presence>
        </div>
        <button className={s.btn} data-testid="toast-btn" onClick={toast}>
          Toast
        </button>
      </div>

      <Presence show={drawer} preset="drawerLeft">
        <aside className={s.drawer} data-testid="drawer" aria-label="Course">
          <div className={s.drawerHead}>
            <b>System Design</b>
            <button className={s.x} onClick={() => setDrawer(false)} aria-label="Close course">
              ×
            </button>
          </div>
          {CHAPTERS.map((c) => (
            <p key={c.name} className={s.muted}>
              {c.name}
            </p>
          ))}
        </aside>
      </Presence>

      <Presence show={palette} preset="scrim">
        <div className={s.scrim} onClick={() => setPalette(false)} />
      </Presence>
      <Presence show={palette} preset="dialog">
        <div className={s.palette} role="dialog" aria-label="Search" data-testid="palette">
          <input autoFocus placeholder="Search topics…" className={s.input} />
          <p className={s.muted}>Esc to close</p>
        </div>
      </Presence>

      <div className={s.toasts} aria-live="polite">
        {toasts.map((t) => (
          <Presence key={t.id} show={t.show} preset="toast" onExited={() => setToasts((all) => all.filter((x) => x.id !== t.id))}>
            <div className={s.toast} data-testid="toast">
              {t.text}
            </div>
          </Presence>
        ))}
      </div>
    </section>
  );
}

function AccordionDemo() {
  const [open, setOpen] = useState<string | null>("Fundamentals");
  const { reduced } = useMotion();
  return (
    <section className={s.card}>
      <h3 className={s.h3}>Accordion</h3>
      {CHAPTERS.map((c) => {
        const isOpen = open === c.name;
        return (
          <div key={c.name} className={s.chap}>
            <button
              className={s.chapBtn}
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : c.name)}
              data-testid={`chap-${c.name}`}
            >
              <span style={chevronStyle(isOpen, reduced)}>›</span> {c.name}
            </button>
            <Collapse open={isOpen}>
              <ul className={s.chapList}>
                {c.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </Collapse>
          </div>
        );
      })}
    </section>
  );
}

const ROWS = [
  { id: "lamp", name: "Requirements", score: 82 },
  { id: "desk", name: "Caching", score: 64 },
  { id: "chair", name: "Load balancers", score: 91 },
  { id: "mug", name: "Sharding", score: 47 },
  { id: "rug", name: "Replication", score: 73 },
];

function ListDemo() {
  const [rows, setRows] = useState(ROWS);
  const list = useRef<HTMLUListElement>(null);
  useFlip(list);
  const [revealKey, setRevealKey] = useState(0);
  return (
    <section className={s.card}>
      <h3 className={s.h3}>Reorder &amp; reveal</h3>
      <div className={s.row}>
        <button className={s.btn} data-testid="sort" onClick={() => setRows((r) => [...r].sort((a, b) => b.score - a.score))}>
          Sort by score
        </button>
        <button className={s.btn} onClick={() => setRows((r) => [...r].sort(() => Math.random() - 0.5))}>
          Shuffle
        </button>
        <button className={s.btn} onClick={() => setRows(ROWS)}>
          Reset
        </button>
        <button className={s.btn} onClick={() => setRevealKey((k) => k + 1)}>
          Replay reveal
        </button>
      </div>
      <ul ref={list} className={s.list} data-testid="flip-list">
        {rows.map((r) => (
          <li key={r.id} data-flip={r.id} className={s.item}>
            <span>{r.name}</span>
            <b>{r.score}</b>
          </li>
        ))}
      </ul>
      <Reveal key={revealKey} when="mount" className={s.chips}>
        {["Fade", "Slide", "Scale", "Roll", "Flip", "Stagger"].map((c) => (
          <span key={c} className={s.chip}>
            {c}
          </span>
        ))}
      </Reveal>
    </section>
  );
}

function EffectsDemo() {
  const target = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const fx: EffectName[] = ["shake", "tug", "pop", "flash", "grow"];
  return (
    <section className={s.card}>
      <h3 className={s.h3}>Feedback effects</h3>
      <div className={s.row}>
        {fx.map((f) => (
          <button key={f} className={s.btn} data-testid={`fx-${f}`} onClick={() => effect(target.current, f)}>
            {f}
          </button>
        ))}
        <button className={s.btn} data-testid="flip-card" onClick={() => setFlipped((v) => !v)}>
          flip card
        </button>
      </div>
      <div className={s.fxStage}>
        <div ref={target} className={s.target} data-testid="fx-target">
          Answer
        </div>
        <Swap k={flipped ? "back" : "front"} dir={flipped ? 1 : -1} preset="flip" className={s.flipBox} animateHeight={false}>
          <div className={`${s.face} ${flipped ? s.faceBack : ""}`}>
            {flipped ? "99.9% = 8.8 h down / year" : "What does 99.9% mean?"}
          </div>
        </Swap>
      </div>
    </section>
  );
}

function CompareDemo() {
  return (
    <section className={s.card} data-testid="compare">
      <h3 className={s.h3}>Board comparison (row by row)</h3>
      <div style={{ position: "relative", height: 380 }}>
        <Board
          board={{
            mode: "columns",
            prompt: "SQL vs NoSQL",
            compare: { rows: ["Schema", "Scaling", "Joins", "Best for"], reveal: true },
            columns: [
              { id: "sql", label: "SQL", tone: "good" },
              { id: "nosql", label: "NoSQL", tone: "warn" },
            ],
            cards: [
              { id: "s1", text: "Fixed tables, defined up front", col: "sql" },
              { id: "s2", text: "Mostly vertical; sharding is hard", col: "sql" },
              { id: "s3", text: "Built in", col: "sql" },
              { id: "s4", text: "Payments, orders", col: "sql" },
              { id: "n1", text: "Flexible documents or keys", col: "nosql" },
              { id: "n2", text: "Horizontal by design", col: "nosql" },
              { id: "n3", text: "Done in app code", col: "nosql" },
              { id: "n4", text: "Feeds, sessions, huge scale", col: "nosql" },
            ],
          }}
        />
      </div>
    </section>
  );
}
