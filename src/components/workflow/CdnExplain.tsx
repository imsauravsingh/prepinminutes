"use client";

/*
 * CdnExplain: two explainer scenes for lesson steps. KeyScene is a warehouse: boxes of one photo ride a conveyor, a scanner reads
 * each tag and the edge shelf piles boxes by key. TtlScene is a journey: a phone, an edge and the origin, with a time ruler.
 * The learner taps parts of the key, or the Cache-Control header. Back and Next set the starting moment.
 */
import { useEffect, useState, type CSSProperties } from "react";
import frame from "./LiveScene.module.css";
import shared from "./PromiseWait.module.css";
import styles from "./ScaleWait.module.css";
import extra from "./CdnWait.module.css";
import s from "./CdnExplain.module.css";
import { fullStory, type Beat, type Phase, type Tone } from "./cdnDecideScripts";
import { HEADERS, KEEP_TEXT, KEY_TAGS, keyState, ttlState, type Header, type KeyParts, type TtlStage } from "./cdnExplainRules";

type Fact = { name: string; value: string; bad?: boolean };

function Shell({ fill, facts, tall, children }: { fill?: boolean; facts: Fact[]; tall?: boolean; children: React.ReactNode }) {
  return (
    <div className={`${frame.root} ${extra.layer} ${fill ? extra.layerFill : ""} ${tall ? s.tall : ""}`}>
      <div className={frame.main}>
        <div className={`${frame.card} ${fill ? extra.fill : ""}`}>
          <div className={styles.art}>{children}</div>
          <dl className={`${frame.result} ${shared.strip}`} style={{ "--n": facts.length } as CSSProperties} data-ready>
            {facts.map((f) => (
              <div key={f.name} data-tone={f.bad ? "bad" : undefined}>
                <dt>{f.name}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

function Photo({ x, y, w = 22, h = 16, cls = s.box }: { x: number; y: number; w?: number; h?: number; cls?: string }) {
  const k = w / 22;
  return (
    <g>
      <rect className={cls} x={x} y={y} width={w} height={h} rx="3" />
      <path
        className={s.hill}
        d={`M${x + 2 * k} ${y + h - 2}L${x + 9 * k} ${y + h * 0.4}L${x + 14 * k} ${y + h * 0.7}L${x + 17 * k} ${y + h * 0.5}L${x + 20 * k} ${y + h - 2}Z`}
      />
    </g>
  );
}

/* ---------- the cache key: a warehouse ---------- */
export function KeyScene({ n, utm, fill }: { n: number; utm: boolean; fill?: boolean }) {
  const [parts, setParts] = useState<KeyParts>({ utm, cookie: false });
  useEffect(() => {
    const id = requestAnimationFrame(() => setParts({ utm, cookie: false }));
    return () => cancelAnimationFrame(id);
  }, [utm, n]);
  const st = keyState(parts, n);
  const last = st.keys[n - 1];
  const circ = 2 * Math.PI * 20;
  const toggles: { id: "utm" | "cookie"; label: string }[] = [
    { id: "utm", label: "?utm tag" },
    { id: "cookie", label: "cookie" },
  ];
  const facts: Fact[] = [
    { name: "Copies on the edge", value: `${st.slots.length} ${st.slots.length === 1 ? "copy" : "copies"}`, bad: st.slots.length > 1 },
    { name: "Hit ratio", value: `${st.ratio}%`, bad: st.ratio === 0 && n > 1 },
    { name: "Mumbai asked", value: `${st.asks} ${st.asks === 1 ? "time" : "times"}`, bad: st.asks > 1 },
  ];
  return (
    <Shell fill={fill} facts={facts}>
      <figure className={s.fig}>
        <svg className={s.svg} viewBox="0 0 560 310" role="img" aria-label={`Cache key: ${st.slots.length} copies on the shelf, hit ratio ${st.ratio}%`}>
          <rect className={s.metal} x="14" y="194" width="244" height="10" rx="5" />
          {[40, 110, 180, 240].map((x) => (
            <circle key={x} className={s.metal} cx={x} cy="214" r="5" />
          ))}
          {KEY_TAGS.map((g, i) => {
            const x = 24 + i * 76;
            const here = i < n;
            return (
              <g key={g} opacity={here ? 1 : 0.25}>
                <rect className={s.tagBox} x={x - 6} y="82" width="68" height="46" rx="4" />
                <text className={s.t11} x={x + 28} y="97" textAnchor="middle">dish.jpg</text>
                <text className={`${s.t11} ${parts.utm ? "" : s.strike}`} x={x + 28} y="110" textAnchor="middle">?utm={g}</text>
                <text className={`${s.t11} ${parts.cookie ? "" : s.strike}`} x={x + 28} y="123" textAnchor="middle">sid={i + 1}</text>
                <path className={s.line} d={`M${x + 28} 128V144`} />
                <rect className={s.food} x={x} y="146" width="56" height="44" rx="5" />
                <Photo x={x + 14} y={158} w={28} h={20} cls={s.box} />
                {here && (
                  <text className={`${s.t11} ${st.hits[i] ? s.good : s.bad}`} x={x + 28} y="234" textAnchor="middle">
                    {st.hits[i] ? "hit" : "miss"}
                  </text>
                )}
              </g>
            );
          })}
          <rect className={s.box} x="205" y="26" width="170" height="30" rx="6" />
          <text className={s.t12} x="290" y="45" textAnchor="middle">key = {last}</text>
          <path className={s.line} d="M290 56V106" />
          <rect className={s.metal} x="270" y="116" width="8" height="96" />
          <rect className={s.metal} x="302" y="116" width="8" height="96" />
          <rect className={s.metal} x="266" y="108" width="48" height="10" rx="3" />
          <line className={s.laser} x1="278" y1="164" x2="302" y2="164" />
          <path className={s.line} d="M318 164H340" />

          <rect className={s.box} x="344" y="92" width="204" height="150" rx="8" />
          <text className={s.t12} x="356" y="112">Edge shelf</text>
          {st.slots.slice(0, 3).map((sl, i) => {
            const sx = 356 + i * 64;
            const [l1, l2] = sl.key.replace("dish.jpg", "").split("#");
            return (
              <g key={sl.key}>
                <rect className={s.ghost} x={sx} y="124" width="56" height="86" rx="5" />
                {Array.from({ length: Math.min(sl.count, 3) }, (_, j) => (
                  <g key={j}>
                    <rect className={s.pile} x={sx + 6 + j * 4} y={176 - j * 9} width="40" height="28" rx="4" />
                    {j === Math.min(sl.count, 3) - 1 && <Photo x={sx + 14 + j * 4} y={181 - j * 9} w={24} h={16} cls={s.box} />}
                  </g>
                ))}
                {sl.count > 1 && (
                  <g>
                    <circle className={s.badge} cx={sx + 46} cy="134" r="10" />
                    <text className={s.badgeText} x={sx + 46} y="138" textAnchor="middle">×{sl.count}</text>
                  </g>
                )}
                <text className={s.m11} x={sx + 28} y="224" textAnchor="middle">{l1 || "dish.jpg"}</text>
                {l2 && <text className={s.m11} x={sx + 28} y="236" textAnchor="middle">#{l2}</text>}
              </g>
            );
          })}
          {Array.from({ length: Math.max(0, 3 - st.slots.length) }, (_, j) => (
            <rect key={j} className={s.ghost} x={356 + (st.slots.length + j) * 64} y="124" width="56" height="86" rx="5" opacity="0.5" />
          ))}

          <circle className={s.ring} cx="512" cy="50" r="20" />
          <circle
            className={s.ringOn}
            cx="512"
            cy="50"
            r="20"
            strokeDasharray={`${(circ * st.ratio) / 100} ${circ}`}
            transform="rotate(-90 512 50)"
          />
          <text className={s.t12} x="512" y="54" textAnchor="middle">{st.ratio}%</text>
          <text className={s.m11} x="470" y="54" textAnchor="end">hit ratio</text>

          <text className={s.m11} x="356" y="258">Mumbai asked: {st.asks} {st.asks === 1 ? "time" : "times"}</text>

          <rect className={s.pill} data-on data-fixed x="14" y="270" width="96" height="26" rx="13" />
          <text className={s.t11} x="62" y="287" textAnchor="middle">path: in key</text>
          {toggles.map((t, i) => {
            const on = parts[t.id];
            const x = 120 + i * 106;
            return (
              <g
                key={t.id}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={`${t.label} ${on ? "in" : "out of"} the key`}
                style={{ cursor: "pointer" }}
                onClick={() => setParts((p) => ({ ...p, [t.id]: !p[t.id] }))}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setParts((p) => ({ ...p, [t.id]: !p[t.id] })))}
              >
                <rect className={s.pill} data-on={on || undefined} x={x} y="270" width="98" height="26" rx="13" />
                <text className={`${s.t11} ${on ? "" : s.strike}`} x={x + 49} y="287" textAnchor="middle">{t.label}: {on ? "in" : "out"}</text>
              </g>
            );
          })}
          <text className={s.m11} x="340" y="287">Tap a part to change the key</text>
        </svg>
      </figure>
    </Shell>
  );
}

/* ---------- Cache-Control: a journey ---------- */
const HEADER_ORDER: Header[] = ["maxage", "smaxage", "private", "nostore"];
const X = (t: number) => (t <= 0 ? 70 : t <= 30 ? 70 + (t / 30) * 60 : t <= 60 ? 130 + ((t - 30) / 30) * 60 : t <= 3600 ? 190 + ((t - 60) / 3540) * 190 : 380 + ((t - 3600) / 3600) * 160);

export function TtlScene({ stage, header, fill }: { stage: TtlStage; header: Header; fill?: boolean }) {
  const [pick, setPick] = useState<Header>(header);
  useEffect(() => {
    const id = requestAnimationFrame(() => setPick(header));
    return () => cancelAnimationFrame(id);
  }, [header, stage]);
  const [still, setStill] = useState(true);
  useEffect(() => {
    const id = requestAnimationFrame(() => setStill(matchMedia("(prefers-reduced-motion: reduce)").matches));
    return () => cancelAnimationFrame(id);
  }, []);
  const h = HEADERS[pick];
  const st = ttlState(pick, stage);
  const places: { id: "browser" | "edge" | "origin"; x: number }[] = [
    { id: "browser", x: 90 },
    { id: "edge", x: 280 },
    { id: "origin", x: 470 },
  ];
  const shelfText = (v: "kept" | "blocked" | "expired") => (v === "kept" ? "kept" : v === "expired" ? "expired" : "never kept");
  const facts: Fact[] = [
    { name: "Browser keeps", value: KEEP_TEXT(h.browser) },
    { name: "Edge keeps", value: KEEP_TEXT(h.edge) },
    { name: "Answer came from", value: `${st.from === "origin" ? "Mumbai" : st.from === "edge" ? "Edge" : "Browser"}, ${st.ms} ms`, bad: st.from === "origin" && stage === "again" },
  ];
  const lane = (y: number, keep: number) =>
    keep === 0 ? (
      <g>
        <rect className={s.barOff} x="70" y={y} width="470" height="10" rx="3" />
        <text className={s.m11} x="305" y={y + 9} textAnchor="middle">keeps nothing</text>
      </g>
    ) : (
      <rect className={s.bar} x="70" y={y} width={X(keep) - 70} height="10" rx="3" />
    );
  const wire = (d: string, on: boolean) => (
    <g>
      <path className={on ? s.go : s.line} d={d} strokeDasharray={on ? undefined : "3 6"} />
      {on && !still && (
        <g>
          <Photo x={-9} y={-6} w={18} h={12} cls={s.food} />
          <animateMotion dur="1.8s" repeatCount="indefinite" path={d} keyPoints="1;0" keyTimes="0;1" calcMode="linear" />
        </g>
      )}
    </g>
  );
  return (
    <Shell fill={fill} facts={facts}>
      <figure className={s.fig}>
        <svg className={s.svg} viewBox="0 0 560 340" role="img" aria-label={`Cache-Control ${h.name}: answer from ${st.from}`}>
          {HEADER_ORDER.map((id, i) => {
            const x = 12 + i * 138;
            const hd = HEADERS[id];
            return (
              <g
                key={id}
                role="button"
                tabIndex={0}
                aria-pressed={pick === id}
                style={{ cursor: "pointer" }}
                onClick={() => setPick(id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setPick(id))}
              >
                <rect className={s.card} data-on={pick === id || undefined} x={x} y="8" width="128" height="50" rx="8" />
                <text className={s.t12} x={x + 64} y="26" textAnchor="middle">{hd.name}</text>
                <circle className={hd.browser ? s.dotOn : s.dotOff} cx={x + 14} cy="43" r="4" />
                <text className={s.m11} x={x + 22} y="47">Browser</text>
                <circle className={hd.edge ? s.dotOn : s.dotOff} cx={x + 78} cy="43" r="4" />
                <text className={s.m11} x={x + 86} y="47">Edge</text>
              </g>
            );
          })}

          {wire("M124 140H232", st.from !== "browser")}
          {wire("M328 140H432", st.from === "origin")}

          <rect className={s.place} data-ans={st.from === "browser" || undefined} x="62" y="82" width="56" height="94" rx="10" />
          <rect className={st.b === "kept" ? s.pile : st.b === "expired" ? s.expired : s.ghost} x="69" y="92" width="42" height="64" rx="4" />
          {st.b !== "blocked" && <Photo x={74} y={114} w={32} h={22} />}
          <circle className={s.metal} cx="90" cy="166" r="3.5" />

          <path className={s.place} data-ans={st.from === "edge" || undefined} d="M236 120L280 88L324 120Z" />
          <rect className={s.place} data-ans={st.from === "edge" || undefined} x="244" y="120" width="72" height="58" />
          <rect className={st.e === "kept" ? s.pile : st.e === "expired" ? s.expired : s.ghost} x="254" y="130" width="52" height="38" rx="4" />
          {st.e !== "blocked" && <Photo x={264} y={140} w={32} h={22} />}

          <g>
            {[88, 118, 148].map((y) => (
              <g key={y}>
                <rect className={s.place} data-ans={st.from === "origin" || undefined} x="434" y={y} width="72" height="24" rx="4" />
                <circle className={s.dotOn} cx="446" cy={y + 12} r="3.5" />
                <rect className={s.metal} x="458" y={y + 9} width="38" height="6" rx="3" />
              </g>
            ))}
          </g>

          <text className={s.t12} x="90" y="200" textAnchor="middle">Browser</text>
          <text className={`${s.m11} ${st.b === "blocked" ? s.bad : ""}`} x="90" y="214" textAnchor="middle">{shelfText(st.b)}</text>
          <text className={s.t12} x="280" y="200" textAnchor="middle">Edge (CDN)</text>
          <text className={`${s.m11} ${st.e === "blocked" ? s.bad : ""}`} x="280" y="214" textAnchor="middle">{shelfText(st.e)}</text>
          <text className={s.t12} x="470" y="200" textAnchor="middle">Origin, Mumbai</text>
          <text className={s.m11} x="470" y="214" textAnchor="middle">always has it</text>
          <text className={`${s.t12} ${st.from === "origin" ? s.bad : s.good}`} x={st.from === "browser" ? 90 : st.from === "edge" ? 280 : 470} y="236" textAnchor="middle">
            answers in {st.ms} ms
          </text>

          <text className={s.m11} x="12" y="266">Browser</text>
          {lane(257, h.browser)}
          <text className={s.m11} x="12" y="284">Edge</text>
          {lane(275, h.edge)}
          <line className={s.rule} x1="70" y1="304" x2="540" y2="304" />
          {[
            [0, "0"],
            [30, "30 s"],
            [3600, "1 hour"],
            [7200, "2 hours"],
          ].map(([t, l]) => (
            <g key={String(l)}>
              <circle className={s.badge} cx={X(Number(t))} cy="304" r="2.5" />
              <text className={s.m11} x={X(Number(t))} y="322" textAnchor="middle">{l}</text>
            </g>
          ))}
          <line className={s.now} x1={X(st.t)} y1="250" x2={X(st.t)} y2="304" />
          <circle className={s.badge} cx={X(st.t)} cy="304" r="6" />
          <text className={s.t11} x={Math.min(Math.max(X(st.t), 48), 512)} y="248" textAnchor="middle">now</text>
        </svg>
      </figure>
    </Shell>
  );
}

export type DecideCase = {
  id: "stale" | "viral" | "ratio" | "private";
  incident: string;
  tempting: string;
  better: string;
  why: string;
  verdict: string;
  look: string;
};

function CaseIcon({ id }: { id: DecideCase["id"] }) {
  return (
    <svg className={s.dIcon} viewBox="0 0 48 48" aria-hidden>
      {id === "stale" && (
        <>
          <rect className={s.dIconBox} x="8" y="6" width="26" height="34" rx="4" />
          <path className={s.dIconLine} d="M14 16h14M14 23h14M14 30h8" />
          <circle className={s.dIconBad} cx="35" cy="34" r="9" />
          <path className={s.dIconWhite} d="M35 28v7l4 2" />
        </>
      )}
      {id === "viral" && (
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
      {id === "private" && (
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

function DecideDemo({ beat, k, phase }: { beat: Beat; k: string; phase: Phase }) {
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
          <text className={s.m11} x="128" y={ys[i] + 14}>{pops.length > 1 ? p.name : "Edge"}</text>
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
          <text className={s.t11} x="317" y="89" textAnchor="middle">Shield</text>
        </g>
      )}
      <rect className={s.originBox} x="380" y={oy} width="120" height={oh} rx="10" />
      <text className={s.t12} x="440" y={oy + 20} textAnchor="middle">{origin.big ? "Bigger origin" : "Origin"}</text>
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

export function DecideScene({ cases, at, fill }: { cases: DecideCase[]; at: number; fill?: boolean }) {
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
  const story = fullStory(c.id);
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
    <Shell fill={fill} facts={facts} tall>
      <div className={s.decide}>
        <div className={s.dTabs} role="tablist" aria-label="Incidents">
          {cases.map((x, i) => (
            <button key={x.id} type="button" role="tab" aria-selected={i === pick} aria-label={x.incident} className={s.dTab} data-on={i === pick || undefined} onClick={() => { setPick(i); setPh("problem"); }}>
              <CaseIcon id={x.id} />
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
          <DecideDemo beat={b} phase={cur.phase} k={`${c.id}-${idx}-${run}`} />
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
    </Shell>
  );
}
