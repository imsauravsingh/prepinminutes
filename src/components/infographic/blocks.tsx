"use client";

import { useState, type CSSProperties } from "react";
import s from "./Infographic.module.css";
import { PosterView } from "./PosterView";
import type {
  FlipPanel,
  ImagePanel,
  LadderPanel,
  QuizPanel,
  Rich,
  SortPanel,
  SplitPanel,
  StepsPanel,
  Tint,
  TradeoffPanel,
  TransferPanel,
  WhenPanel,
} from "./types";

/** CSS variables for one tint: --tint (fill) and --tint-ink (text). */
export const tintVars = (t: Tint): CSSProperties =>
  ({ "--tint": `var(--${t})`, "--tint-ink": `var(--${t}-ink)` }) as CSSProperties;

/** Authored text with <b> only (enforced by the spec check). */
export const R = ({ html, as: Tag = "span", className }: { html: Rich; as?: "span" | "div" | "p"; className?: string }) => (
  <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />
);

const idx = (i: number): CSSProperties => ({ "--i": i }) as CSSProperties;

/** Re-mount a node so its pop animation plays again. */
function usePop() {
  const [n, setN] = useState(0);
  return [n, () => setN((x) => x + 1)] as const;
}

/* ---------- sort ---------- */
export function SortBlock({ p }: { p: SortPanel }) {
  const [sel, setSel] = useState<number | null>(null);
  const [placed, setPlaced] = useState<Record<number, string>>({});
  const [shake, setShake] = useState<{ bin: string; n: number } | null>(null);
  const [tip, setTip] = useState<{ html: string; n: number }>({ html: "Tap a card to pick it up.", n: 0 });
  const say = (html: string) => setTip((t) => ({ html, n: t.n + 1 }));

  const drop = (bin: string) => {
    if (sel === null) return say("Pick a card on the left first.");
    const card = p.cards[sel];
    if (card.bin === bin) {
      const next = { ...placed, [sel]: bin };
      setPlaced(next);
      setSel(null);
      say(
        Object.keys(next).length === p.cards.length
          ? `<b class="${s.okText}">All sorted!</b> ${p.done}`
          : `<b class="${s.okText}">✓ Right.</b> ${card.why}`,
      );
    } else {
      setShake((x) => ({ bin, n: (x?.n ?? 0) + 1 }));
      say(`<b class="${s.noText}">Not quite.</b> ${p.hint}`);
    }
  };

  return (
    <div className={s.sort}>
      <div className={`${s.list} ${s.rv}`} style={idx(3)}>
        <h4>{p.listTitle}</h4>
        {p.cards.map((c, i) => (
          <button
            key={c.text}
            className={`${s.item} ${placed[i] ? s.used : ""}`}
            aria-pressed={sel === i}
            onClick={() => {
              setSel(i);
              say(`Where does “${c.text}” go? Tap a box.`);
            }}
          >
            {c.text}
          </button>
        ))}
        <div key={tip.n} className={`${s.tip} ${tip.n ? s.pop : ""}`} dangerouslySetInnerHTML={{ __html: tip.html }} />
      </div>
      <div>
        <div className={`${s.bins} ${s.rv}`} style={idx(4)}>
          {p.bins.map((b) => (
            <button
              key={`${b.id}-${shake?.bin === b.id ? shake.n : 0}`}
              className={`${s.bin} ${shake?.bin === b.id ? s.shake : ""}`}
              style={tintVars(b.tint)}
              onClick={() => drop(b.id)}
            >
              <b>{b.title}</b>
              <small>{b.help}</small>
              <div className={s.got}>
                {p.cards.map((c, i) =>
                  placed[i] === b.id ? (
                    <span key={c.text} className={`${s.item} ${s.pop}`}>
                      {c.text}
                    </span>
                  ) : null,
                )}
              </div>
            </button>
          ))}
        </div>
        {p.bridge && <R as="div" className={`${s.bridge} ${s.rv}`} html={p.bridge} />}
      </div>
    </div>
  );
}

/* ---------- split ---------- */
export function SplitBlock({ p }: { p: SplitPanel }) {
  const [tip, setTip] = useState<{ label: string; text: string } | null>(null);
  const [n, pop] = usePop();
  return (
    <>
      <div className={`${s.split} ${s.rv}`} style={{ ...idx(3), gridTemplateColumns: `repeat(${p.sides.length}, 1fr)` }}>
        {p.sides.map((side) => (
          <div key={side.label} className={s.side} style={tintVars(side.tint)}>
            <span className={s.sideLabel}>{side.label}</span>
            <h3>{side.title}</h3>
            <p className={s.sideSub}>{side.sub}</p>
            {side.svg && <div className={s.drawing} dangerouslySetInnerHTML={{ __html: side.svg }} />}
            <div>
              {side.chips.map((c) => (
                <button
                  key={c.label}
                  className={s.chip}
                  aria-pressed={tip?.label === c.label}
                  onClick={() => {
                    setTip({ label: c.label, text: c.tip });
                    pop();
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div key={n} className={`${s.tip} ${s.rv} ${n ? s.pop : ""}`} style={idx(4)}>
        {tip ? (
          <>
            <b>{tip.label}:</b> {tip.text}
          </>
        ) : (
          "Tap a chip above."
        )}
      </div>
    </>
  );
}

/* ---------- when to use ---------- */
export function WhenBlock({ p }: { p: WhenPanel }) {
  return (
    <div className={`${s.split} ${s.rv}`} style={{ ...idx(3), gridTemplateColumns: `repeat(${p.columns.length}, 1fr)` }}>
      {p.columns.map((col) => (
        <div key={col.title} className={s.side} style={tintVars(col.tint)}>
          <h3>{col.title}</h3>
          <ul className={s.when}>
            {col.items.map((it) => (
              <li key={it.place}>
                <b>{it.place}</b>
                <span>{it.pick}</span>
                <p>{it.why}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ---------- quiz ---------- */
export function QuizBlock({ p }: { p: QuizPanel }) {
  const [picked, setPicked] = useState<Record<number, string>>({});
  const label = (id: string) => p.options.find((o) => o.id === id)?.label ?? id;
  const done = Object.keys(picked).length;
  const right = p.items.filter((it, i) => picked[i] === it.answer).length;
  return (
    <>
      {p.rule && (
        <div className={`${s.rule} ${s.rv}`} style={idx(2)}>
          {[p.rule.a, p.rule.b].map((r, i) => (
            <div key={r.big} className={s.say} style={{ ...tintVars(r.tint), gridColumn: i ? 3 : 1 }}>
              <small>{r.small}</small>
              <b>{r.big}</b>
              <small>{r.note}</small>
            </div>
          ))}
          <div className={s.vs} style={{ gridColumn: 2, gridRow: 1 }}>
            vs
          </div>
        </div>
      )}
      <div className={`${s.quiz} ${s.rv}`} style={idx(3)}>
        {p.items.map((it, i) => {
          const got = picked[i];
          const ok = got === it.answer;
          return (
            <div key={it.text} className={`${s.qrow} ${got ? (ok ? s.qOk : s.qNo) + " " + s.pop : ""}`}>
              <span>{it.text}</span>
              <span className={s.qopts}>
                {p.options.map((o) => (
                  <button
                    key={o.id}
                    disabled={!!got}
                    className={got && o.id === it.answer ? s.isAnswer : got === o.id ? s.isWrong : ""}
                    onClick={() => setPicked((x) => ({ ...x, [i]: o.id }))}
                  >
                    {o.label}
                  </button>
                ))}
              </span>
              <div className={s.why}>
                {got &&
                  (ok ? (
                    `✓ ${it.why}`
                  ) : (
                    <>
                      ✕ It&apos;s <b>{label(it.answer).toLowerCase()}</b>. {it.why}
                    </>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
      {done === p.items.length && (
        <div className={s.score}>
          {right} / {p.items.length} right.{" "}
          {right === p.items.length ? "You've got it." : "Read the reasons in red, then move on."}
        </div>
      )}
    </>
  );
}

/* ---------- flip ---------- */
export function FlipBlock({ p }: { p: FlipPanel }) {
  const [on, setOn] = useState<boolean[]>(() => p.cards.map(() => false));
  const all = on.every(Boolean);
  return (
    <>
      <div className={s.flips}>
        {p.cards.map((c, i) => (
          <button
            key={c.front}
            className={`${s.flip} ${s.rv} ${on[i] ? s.turned : ""}`}
            style={{ ...idx(i + 3), ...tintVars(c.tint) }}
            aria-pressed={on[i]}
            onClick={() => setOn((x) => x.map((v, k) => (k === i ? !v : v)))}
          >
            <span className={`${s.face} ${s.front}`}>
              <i>“{c.front}”</i>
              <small>tap to make it testable</small>
            </span>
            <span className={`${s.face} ${s.back}`}>
              <b>{c.back}</b>
              <small>{c.note}</small>
            </span>
          </button>
        ))}
      </div>
      <div className={`${s.rowBtns} ${s.rv}`} style={idx(p.cards.length + 3)}>
        <button className={s.btn} onClick={() => setOn(p.cards.map(() => !all))}>
          {all ? "Turn all back" : "Turn all"}
        </button>
      </div>
    </>
  );
}

/* ---------- ladder ---------- */
export function LadderBlock({ p }: { p: LadderPanel }) {
  const [k, setK] = useState(p.start);
  const lv = p.levels[k];
  return (
    <div className={s.ladder}>
      <div className={`${s.slider} ${s.rv}`} style={idx(2)}>
        <input
          type="range"
          min={0}
          max={p.levels.length - 1}
          step={1}
          value={k}
          aria-label={p.title}
          onChange={(e) => setK(+e.target.value)}
        />
        <div className={s.ticks}>
          {p.levels.map((l, i) => (
            <button key={l.label} aria-pressed={i === k} onClick={() => setK(i)}>
              {l.label}
            </button>
          ))}
        </div>
        <div className={s.legend}>{p.legend}</div>
        <div className={s.bars}>
          {p.levels.map((l, i) => (
            <div key={l.label} className={`${s.brow} ${i === k ? s.active : ""}`}>
              <span>{l.label}</span>
              <span className={s.track}>
                <span className={s.fill} style={{ width: `${l.bar}%` }} />
              </span>
              <span>{l.value}</span>
            </div>
          ))}
        </div>
      </div>
      <div key={k} className={`${s.feel} ${s.rv} ${s.pop}`} style={{ ...idx(3), ...tintVars(lv.tint) }}>
        <div className={s.feelTop}>{lv.label} UP MEANS</div>
        <div className={s.big}>{lv.value}</div>
        <div style={{ fontWeight: 700 }}>{lv.unit}</div>
        <div>≈ {lv.like}</div>
        <div className={s.need}>
          <b>To get there:</b> {lv.need}
          <div className={s.coins}>
            Cost:{" "}
            {Array.from({ length: lv.cost }, (_, i) => (
              <i key={i}>$</i>
            ))}
          </div>
          <div className={s.verdict}>{lv.verdict}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- trade-off ---------- */
export function TradeoffBlock({ p }: { p: TradeoffPanel }) {
  const [pick, setPick] = useState<Record<number, "left" | "right">>({});
  return (
    <div className={s.trades}>
      {p.items.map((it, i) => {
        const side = pick[i];
        const ok = side === it.win;
        const fill = (me: "left" | "right") => (side === me ? (ok ? "#cfe5b8" : "#f3c9c2") : "#fff");
        return (
          <div key={i} className={`${s.tcard} ${s.rv}`} style={idx(i + 3)}>
            <svg viewBox="0 0 260 120" aria-hidden="true">
              <path d="M120 106 L130 86 L140 106Z" fill="#2a2622" />
              {/* the picked side goes down */}
              <g className={s.beam} style={{ transform: side ? `rotate(${side === "right" ? 9 : -9}deg)` : undefined }}>
                <rect x="30" y="80" width="200" height="8" rx="4" fill="#2a2622" />
                <rect x="30" y="48" width="90" height="32" rx="8" fill={fill("left")} stroke="#2a2622" strokeWidth="1.5" />
                <text x="75" y="69" textAnchor="middle" fontSize="11.5" fontWeight="700">
                  {it.left}
                </text>
                <rect x="140" y="48" width="90" height="32" rx="8" fill={fill("right")} stroke="#2a2622" strokeWidth="1.5" />
                <text x="185" y="69" textAnchor="middle" fontSize="11.5" fontWeight="700">
                  {it.right}
                </text>
              </g>
            </svg>
            <div className={s.ctx}>{it.context}</div>
            <div className={s.pick}>
              <button onClick={() => setPick((x) => ({ ...x, [i]: "left" }))}>{it.left} wins</button>
              <button onClick={() => setPick((x) => ({ ...x, [i]: "right" }))}>{it.right} wins</button>
            </div>
            <div key={side} className={`${s.res} ${side ? s.pop : ""}`}>
              {side &&
                (ok ? (
                  <>
                    <b className={s.okText}>✓ Agreed.</b> {it.yes}
                  </>
                ) : (
                  <>
                    <b className={s.noText}>Hmm.</b> {it.no} <i>Try the other side.</i>
                  </>
                ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- steps ---------- */
export function StepsBlock({ p }: { p: StepsPanel }) {
  const [k, setK] = useState(0);
  const last = p.steps.length - 1;
  // the line runs between the first and last dot centres
  const edge = `${50 / p.steps.length}%`;
  const span = 100 - 100 / p.steps.length;
  return (
    <>
      <div
        className={`${s.steps} ${s.rv}`}
        style={{ ...idx(2), gridTemplateColumns: `repeat(${p.steps.length}, 1fr)`, ["--edge" as string]: edge }}
      >
        <div className={s.stepsBar} style={{ width: `${(k / last) * span}%` }} />
        {p.steps.map((st, i) => (
          <div key={st.mark} className={`${s.step} ${i > k ? s.ahead : ""} ${i === k ? s.now : ""}`} style={tintVars(st.tint)}>
            <div className={s.dot}>{st.mark}</div>
            <b>{st.title}</b>
            <small>{st.sub}</small>
          </div>
        ))}
      </div>
      <div key={k} className={`${s.script} ${s.rv} ${s.pop}`} style={idx(3)}>
        <b>Minute {p.steps[k].mark}, say:</b> <R html={p.steps[k].say} />
      </div>
      <div className={`${s.rowBtns} ${s.rv}`} style={idx(4)}>
        <button className={s.btn} onClick={() => setK((x) => Math.max(0, x - 1))}>
          ← Back
        </button>
        <button className={`${s.btn} ${s.dark}`} onClick={() => setK((x) => (x === last ? 0 : x + 1))}>
          {k === last ? "Start again ↺" : "Next minute →"}
        </button>
      </div>
    </>
  );
}

/* ---------- transfer ---------- */
export function TransferBlock({ p }: { p: TransferPanel }) {
  const [name, setName] = useState(p.start);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const ex = p.examples.find((e) => e.name === name) ?? p.examples[0];
  const done = Object.keys(picked).length;
  const right = p.check.filter((c, i) => picked[i] === c.answer).length;
  return (
    <div className={s.transfer}>
      <div className={s.rv} style={idx(3)}>
        {p.examples.map((e) => (
          <button key={e.name} className={s.chip} aria-pressed={e.name === name} onClick={() => setName(e.name)}>
            {e.name}
          </button>
        ))}
        <div key={name} className={`${s.sheet} ${s.pop}`}>
          <h4>{ex.name}</h4>
          {ex.groups.map((g) => (
            <div key={g.label} className={s.grp} style={tintVars(g.tint)}>
              <small>{g.label}</small>
              <ul>
                {g.items.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className={`${s.check} ${s.rv}`} style={idx(4)}>
        {p.check.map((c, i) => {
          const got = picked[i];
          const answered = got !== undefined;
          return (
            <div key={c.q} className={s.cq}>
              <p>
                {i + 1}. {c.q}
              </p>
              <div className={s.cqOpts}>
                {c.options.map((o, k) => (
                  <button
                    key={o}
                    disabled={answered}
                    className={answered && k === c.answer ? s.isAnswer : got === k ? s.isWrong : ""}
                    onClick={() => setPicked((x) => ({ ...x, [i]: k }))}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {answered && <div className={s.fb}>{(got === c.answer ? "✓ " : "✕ ") + c.why}</div>}
            </div>
          );
        })}
        <div key={done} className={`${s.final} ${done === p.check.length ? s.pop : ""} ${right === p.check.length ? s.win : ""}`}>
          {done < p.check.length
            ? `Answer all ${p.check.length} to finish.`
            : right === p.check.length
              ? `${right} / ${p.check.length}. ${p.pass}`
              : `${right} / ${p.check.length}. ${p.fail}`}
        </div>
      </div>
    </div>
  );
}

/* ---------- image ---------- */
export function ImageBlock({ p, file }: { p: ImagePanel; file: string }) {
  return <PosterView spec={p.poster} file={file} />;
}
