"use client";

/*
 * PIM Decide: the "pick the fix" engine. A lesson lists incidents. Each incident is one story in three phases:
 *   1 The problem (what goes wrong, with the spot ringed), 2 Why it happens, 3 The fix.
 * Every phase is a few beats. A beat is one picture: edges and what they hold, who asks, who answers, how busy the origin is,
 * plus marks (a ring and a short label on the exact spot the caption talks about). Data only; see decideRules.ts and
 * dev-ai/knowledge/pim-decide.md. Back and Next of the lesson move one phase at a time; beats inside a phase play on their own.
 */
import { useEffect, useState } from "react";
import { SceneShell, type Fact } from "../workflow/SceneShell";
import s from "./Decide.module.css";
import { fullStory, type DecideCase, type IconName } from "./decideRules";

type Names = NonNullable<DecideCase["labels"]>;
import type { Beat, Phase, Tone } from "./types";

function CaseIcon({ id }: { id: IconName }) {
  return (
    <svg className={s.dIcon} viewBox="0 0 48 48" aria-hidden>
      {id === "file" && (
        <>
          <rect className={s.dIconBox} x="8" y="6" width="26" height="34" rx="4" />
          <path className={s.dIconLine} d="M14 16h14M14 23h14M14 30h8" />
          <circle className={s.dIconBad} cx="35" cy="34" r="9" />
          <path className={s.dIconWhite} d="M35 28v7l4 2" />
        </>
      )}
      {id === "fanout" && (
        <>
          <circle className={s.dIconLine} cx="9" cy="10" r="4" />
          <circle className={s.dIconLine} cx="9" cy="24" r="4" />
          <circle className={s.dIconLine} cx="9" cy="38" r="4" />
          <path className={s.dIconLine} d="M15 10l16 12M15 24h16M15 38l16-12" />
          <rect className={s.dIconBad} x="32" y="14" width="12" height="20" rx="3" />
        </>
      )}
      {id === "ratio" && (
        <>
          <circle className={s.dIconBox} cx="24" cy="24" r="16" />
          <path className={s.dIconBadLine} d="M24 8a16 16 0 0 1 15 11" />
          <text className={s.dIconText} x="24" y="28" textAnchor="middle">30%</text>
        </>
      )}
      {id === "clock" && (
        <>
          <circle className={s.dIconBox} cx="24" cy="24" r="16" />
          <path className={s.dIconLine} d="M24 14v10l7 4" />
        </>
      )}
      {id === "server" && (
        <>
          <rect className={s.dIconBox} x="9" y="8" width="30" height="12" rx="3" />
          <rect className={s.dIconBad} x="9" y="26" width="30" height="12" rx="3" />
          <circle className={s.dIconLine} cx="15" cy="14" r="1.5" />
          <circle className={s.dIconLine} cx="15" cy="32" r="1.5" />
        </>
      )}
      {id === "lock" && (
        <>
          <rect className={s.dIconBad} x="10" y="22" width="28" height="20" rx="4" />
          <path className={s.dIconLine} d="M16 22v-6a8 8 0 0 1 16 0v6" />
          <circle className={s.dIconWhiteFill} cx="24" cy="32" r="3" />
        </>
      )}
    </svg>
  );
}

const TONE_FILL: Record<Tone, string> = { good: s.chipGood, bad: s.chipBad, old: s.chipOld, empty: s.chipEmpty };

function DecideDemo({ beat, k, phase, names }: { beat: Beat; k: string; phase: Phase; names: Names }) {
  const edgeName = names.edge ?? "Edge";
  const originName = names.origin ?? "Origin";
  const shieldName = names.shield ?? "Shield";
  const { pops, users, shield, origin } = beat;
  const hs = pops.map((p) => 24 + Math.max(1, p.chips.length) * 20);
  const gap = 10;
  const total = hs.reduce((a, b) => a + b, 0) + gap * (pops.length - 1);
  const top = (170 - total) / 2;
  const ys: number[] = [];
  hs.reduce((y, h, i) => {
    ys[i] = y;
    return y + h + gap;
  }, top);
  const mid = (i: number) => ys[i] + hs[i] / 2;
  const oh = origin.big ? 104 : 76;
  const oy = 85 - oh / 2;
  const uy = (i: number) => (pops.length === users.length ? mid(i) : users.length === 1 ? 85 : 85 + (i - (users.length - 1) / 2) * 56);
  const toPop = (i: number) => (pops.length === users.length ? i : 0);
  const askEdge = beat.flow !== "none";
  const askOrigin = beat.flow === "origin" || beat.flow === "shield";
  return (
    <svg className={s.dSvg} viewBox="0 0 520 170" role="img" aria-label={beat.cap}>
      {users.map((u, i) => (
        <g key={`u${i}`}>
          <circle className={u.bad ? s.uBad : s.uDot} cx="34" cy={uy(i) - 8} r="7" />
          <path className={u.bad ? s.uBad : s.uDot} d={`M23 ${uy(i) + 12}c0-8 4-12 11-12s11 4 11 12z`} />
          <text className={s.t11} x="34" y={uy(i) + 26} textAnchor="middle">{u.name}</text>
          <path className={s.wire} d={`M52 ${uy(i)}L120 ${mid(toPop(i))}`} />
        </g>
      ))}
      {pops.map((p, i) => (
        <g key={`p${i}`}>
          <rect className={s.popBox} x="120" y={ys[i]} width="130" height={hs[i]} rx="8" />
          <text className={s.m11} x="128" y={ys[i] + 14}>{pops.length > 1 ? p.name : edgeName}</text>
          {p.chips.length === 0 && (
            <text className={s.m11} x="185" y={ys[i] + 38} textAnchor="middle">nothing kept</text>
          )}
          {p.chips.map((ch, j) => (
            <g key={ch.t}>
              <rect className={`${s.chip} ${TONE_FILL[ch.tone]}`} x="128" y={ys[i] + 22 + j * 20} width="114" height="17" rx="4" />
              <text className={s.t11} x="185" y={ys[i] + 34 + j * 20} textAnchor="middle">{ch.t}</text>
            </g>
          ))}
          {beat.flow !== "none" && <path className={s.wire} d={`M250 ${mid(i)}L${shield ? 292 : 380} 85`} data-off={!askOrigin || (beat.flow === "origin" && shield) || undefined} />}
        </g>
      ))}
      {shield && (
        <g>
          <path className={s.wire} d="M342 85H380" data-off={beat.flow !== "origin" || undefined} />
          <rect className={s.shield} x="292" y="65" width="50" height="40" rx="8" />
          <text className={s.t11} x="317" y="89" textAnchor="middle">{shieldName}</text>
        </g>
      )}
      <rect className={s.originBox} x="380" y={oy} width="120" height={oh} rx="10" />
      <text className={s.t12} x="440" y={oy + 20} textAnchor="middle">{origin.big ? `Bigger ${originName.toLowerCase()}` : originName}</text>
      <rect className={s.loadBg} x="394" y={oy + oh - 26} width="92" height="8" rx="4" />
      <rect className={s.loadFill} data-hot={origin.load > 0.6 || undefined} x="394" y={oy + oh - 26} width={92 * origin.load} height="8" rx="4" />
      <text className={s.m11} x="440" y={oy + oh - 6} textAnchor="middle">load {Math.round(origin.load * 100)}%</text>
      {beat.badge && (
        <g>
          <rect className={s.badgeBox} x="344" y="6" width="164" height="20" rx="10" />
          <text className={s.t11} x="426" y="20" textAnchor="middle">{beat.badge}</text>
        </g>
      )}
      {(beat.marks ?? []).map((m, mi) => {
        let r: { x: number; y: number; w: number; h: number } | null = null;
        if (m.on === "pop") r = { x: 116, y: ys[m.i ?? 0] - 4, w: 138, h: hs[m.i ?? 0] + 8 };
        else if (m.on === "pops") r = { x: 116, y: ys[0] - 4, w: 138, h: ys[pops.length - 1] + hs[pops.length - 1] - ys[0] + 8 };
        else if (m.on === "chip") {
          const i0 = m.i ?? 0;
          const j0 = m.j ?? i0;
          r = { x: 124, y: ys[0] + 20 + i0 * 20, w: 122, h: (j0 - i0 + 1) * 20 + 1 };
        } else if (m.on === "origin") r = { x: 376, y: oy - 4, w: 128, h: oh + 8 };
        else if (m.on === "shield") r = { x: 288, y: 61, w: 58, h: 48 };
        else if (m.on === "user") r = { x: 18, y: uy(m.i ?? 0) - 22, w: 32, h: 56 };
        else if (m.on === "badge") r = { x: 340, y: 3, w: 172, h: 26 };
        if (!r) return null;
        const w = m.text ? m.text.length * 5.7 + 16 : 0;
        let lx = r.x + r.w / 2;
        let ly = r.y + r.h + 13;
        if (m.on === "chip") {
          lx = 185;
          ly = ys[0] + hs[0] + 13;
          if (ly > 163) ly = ys[0] - 11;
        } else if (ly > 163) ly = r.y - 11;
        if (m.at) [lx, ly] = m.at;
        if (!m.at && m.on !== "chip") lx = r.x + r.w / 2;
        lx = Math.min(Math.max(lx, w / 2 + 4), 516 - w / 2);
        return (
          <g key={`m${mi}`} className={s.mark} data-ph={phase}>
            <rect className={s.ring} x={r.x} y={r.y} width={r.w} height={r.h} rx="8" />
            {m.text && (
              <>
                <rect className={s.callout} x={lx - w / 2} y={ly - 9} width={w} height="18" rx="9" />
                <text className={s.callText} x={lx} y={ly + 4} textAnchor="middle">{m.text}</text>
              </>
            )}
          </g>
        );
      })}
      <g key={k}>
        {askEdge &&
          users.map((_, i) => (
            <circle key={`a${i}`} className={s.pkt} r="4">
              <animateMotion dur="1.6s" repeatCount="indefinite" path={`M52 ${uy(i)}L120 ${mid(toPop(i))}`} />
            </circle>
          ))}
        {beat.flow === "origin" &&
          !shield &&
          pops.map((_, i) => (
            <circle key={`o${i}`} className={s.pktHot} r="4">
              <animateMotion dur="1.6s" repeatCount="indefinite" path={`M250 ${mid(i)}L380 85`} />
            </circle>
          ))}
        {beat.flow === "shield" &&
          pops.map((_, i) => (
            <circle key={`s${i}`} className={s.pkt} r="4">
              <animateMotion dur="1.6s" repeatCount="indefinite" path={`M250 ${mid(i)}L292 85`} />
            </circle>
          ))}
        {beat.flow === "origin" && shield && (
          <>
            {pops.map((_, i) => (
              <circle key={`s${i}`} className={s.pkt} r="4">
                <animateMotion dur="1.6s" repeatCount="indefinite" path={`M250 ${mid(i)}L292 85`} />
              </circle>
            ))}
            <circle className={s.pktHot} r="4">
              <animateMotion dur="1.6s" repeatCount="indefinite" path="M342 85H380" />
            </circle>
          </>
        )}
      </g>
    </svg>
  );
}

const PHASES: { id: Phase; label: string }[] = [
  { id: "problem", label: "1 The problem" },
  { id: "why", label: "2 Why it happens" },
  { id: "fix", label: "3 The fix" },
];

const ORDER: Phase[] = ["problem", "why", "fix"];

export function PimDecide({ cases, at, fill }: { cases: DecideCase[]; at: number; fill?: boolean }) {
  const [pick, setPick] = useState(Math.floor(at / 3));
  const [ph, setPh] = useState<Phase>(ORDER[at % 3]);
  const [beat, setBeat] = useState(0);
  const [run, setRun] = useState(0);
  const [play, setPlay] = useState(true);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setPick(Math.floor(at / 3));
      setPh(ORDER[at % 3]);
    });
    return () => cancelAnimationFrame(id);
  }, [at]);
  const c = cases[Math.min(pick, cases.length - 1)];
  const story = fullStory(c.story);
  const lo = Math.max(0, story.findIndex((x) => x.phase === ph));
  const hi = story.reduce((m, x, i) => (x.phase === ph ? i : m), lo);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setBeat(lo);
      setPlay(true);
    });
    return () => cancelAnimationFrame(id);
  }, [pick, ph, run, lo]);
  useEffect(() => {
    if (!play) return;
    const id = setInterval(() => setBeat((b) => (b < hi ? b + 1 : b)), 3600);
    return () => clearInterval(id);
  }, [play, hi, pick, ph, run]);
  const idx = Math.min(Math.max(beat, lo), hi);
  const cur = story[idx];
  const b = cur.beat;
  const facts: Fact[] = [
    { name: "Tempting", value: c.tempting, bad: true },
    { name: "Better", value: c.better },
    { name: "The rule", value: c.verdict },
  ];
  return (
    <SceneShell fill={fill} facts={facts} className={s.tall}>
      <div className={s.decide}>
        <div className={s.dTabs} role="tablist" aria-label="Incidents">
          {cases.map((x, i) => (
            <button key={x.id} type="button" role="tab" aria-selected={i === pick} aria-label={x.incident} className={s.dTab} data-on={i === pick || undefined} onClick={() => { setPick(i); setPh("problem"); }}>
              <CaseIcon id={x.icon} />
              <span className={s.dTabName}>{x.incident}</span>
            </button>
          ))}
        </div>
        <p className={s.dIncident}>{c.incident}</p>
        <div className={s.dDemo} data-phase={cur.phase}>
          <ol className={s.dPhases} aria-label="Steps of the story">
            {PHASES.map((p) => (
              <li key={p.id}>
                <button type="button" className={s.dPhase} data-on={p.id === cur.phase || undefined} data-ph={p.id} onClick={() => setPh(p.id)}>
                  {p.label}
                </button>
              </li>
            ))}
          </ol>
          <DecideDemo beat={b} phase={cur.phase} names={c.labels ?? {}} k={`${c.id}-${idx}-${run}`} />
          <div className={s.dCapRow}>
            <p className={s.dCap} aria-live="polite">
              <b>{idx - lo + 1}/{hi - lo + 1}</b> {b.cap}
            </p>
            <span className={s.dBtns}>
              <button type="button" className={s.dBtn} disabled={idx <= lo} onClick={() => { setPlay(false); setBeat(idx - 1); }}>Back</button>
              <button type="button" className={s.dBtn} disabled={idx >= hi} onClick={() => { setPlay(false); setBeat(idx + 1); }}>Next</button>
              <button type="button" className={s.dBtn} onClick={() => setRun((x) => x + 1)}>Replay</button>
            </span>
          </div>
        </div>
      </div>
    </SceneShell>
  );
}
