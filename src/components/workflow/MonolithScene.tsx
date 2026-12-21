"use client";

/*
 * Bespoke interactive visual scenes for Monolith vs Microservices:
 *   - MonolithShapesScene:    3 side-by-side architectures (Monolith, Modular Monolith, Microservices)
 *   - MonolithStranglerScene: 6-stage Strangler Fig migration with live traffic split bar & DB split last
 *
 * Pure white stage, PrepInMinutes pastel palette (#2a2622 outlines, hard shadows), paused by default,
 * exposes `data-point-now` for PanelLink dotted connectors.
 */
import { useState } from "react";
import s from "./MonolithScene.module.css";

const SHAPES = [
  {
    id: "mono",
    title: "Monolith",
    badge: "1 app · 1 DB",
    meta: "Fast function calls · One shared deploy",
    heading: "Monolith — At a glance",
    tag: "1 Deploy · 1 DB",
    pointers: [
      { label: "Deploy & Servers", text: "1 single codebase deployed as one running app." },
      { label: "How Features Talk", text: "Direct in-memory function calls (microseconds)." },
      { label: "Database Setup", text: "1 shared database — easy all-or-nothing saves." },
      { label: "Best Fit For", text: "Small teams, MVPs, and fast early shipping." },
    ],
    pro: "Simple to build, debug, test, and run on day one.",
    con: "One tiny change redeploys the whole app; slow code scales everything.",
  },
  {
    id: "modular",
    title: "Modular Monolith",
    badge: "Clean walls",
    meta: "Separate modules · Still 1 fast deploy",
    heading: "Modular Monolith — At a glance",
    tag: "1 Deploy · Clean Walls",
    pointers: [
      { label: "Deploy & Servers", text: "Still 1 single deploy, but tidy internal folders." },
      { label: "How Features Talk", text: "Strict public interfaces (zero network lag)." },
      { label: "Database Setup", text: "1 shared DB — each module owns its own tables." },
      { label: "Best Fit For", text: "Growing teams wanting order without network bugs." },
    ],
    pro: "Clean team boundaries with zero microservice failure overhead.",
    con: "All modules still share one release train and server scaling.",
  },
  {
    id: "micro",
    title: "Microservices",
    badge: "3 apps · 3 DBs",
    meta: "Independent deploys · Network calls",
    heading: "Microservices — At a glance",
    tag: "3 Deploys · 3 DBs",
    pointers: [
      { label: "Deploy & Servers", text: "Separate apps that ship on independent schedules." },
      { label: "How Features Talk", text: "HTTP / gRPC / Events over the network (add timeouts!)." },
      { label: "Database Setup", text: "Database per service — no cross-service SQL joins." },
      { label: "Best Fit For", text: "Large orgs or hot paths needing 10× solo scaling." },
    ],
    pro: "Scale Payments alone and let teams deploy without blocking each other.",
    con: "Network hops can hang, fail, or need retries, tracing, and Sagas.",
  },
] as const;

export function MonolithShapesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SHAPES.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Choose an architecture shape">
          {SHAPES.map((sh, i) => (
            <button key={sh.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {i + 1}. {sh.title}
            </button>
          ))}
        </div>
        <span className={s.hint}>Click a shape or press Next</span>
      </div>

      <div className={s.grid3}>
        {/* 1. Monolith */}
        <button
          type="button"
          className={s.shapeCard}
          data-active={idx === 0}
          data-point-now={idx === 0 ? "" : undefined}
          data-point-under={idx === 0 ? "" : undefined}
          onClick={() => pick(0)}
        >
          <div className={s.shapeHead}>
            <b>Monolith</b>
            <span className={s.shapeBadge}>1 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 176" role="img" aria-label="Monolith: one app box and one shared database">
            {/* Single deployable box */}
            <rect x="18" y="14" width="174" height="92" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="2.2" />
            <text x="105" y="33" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e3568">
              ONE APP DEPLOY
            </text>
            <rect x="28" y="42" width="46" height="32" rx="7" fill="#fff" stroke="#2a2622" strokeWidth="1.4" />
            <text x="51" y="62" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Users</text>
            <rect x="82" y="42" width="46" height="32" rx="7" fill="#fff" stroke="#2a2622" strokeWidth="1.4" />
            <text x="105" y="62" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Orders</text>
            <rect x="136" y="42" width="46" height="32" rx="7" fill="#fff" stroke="#2a2622" strokeWidth="1.4" />
            <text x="159" y="62" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Pay</text>
            {/* Tangled inner arrows */}
            <path d="M74 58h8M128 58h8" stroke="#a8402f" strokeWidth="1.8" />
            <path d="M51 74c0 16 108 16 108 0" fill="none" stroke="#a8402f" strokeWidth="1.4" strokeDasharray="3 3" />
            <text x="105" y="96" textAnchor="middle" fontSize="9.5" fill="#7c271b" fontWeight="700">direct function calls</text>
            {/* Connector to 1 DB */}
            <line x1="105" y1="106" x2="105" y2="124" stroke="#2a2622" strokeWidth="2.2" />
            {/* Shared DB */}
            <path d="M61 128 v30 a44 10 0 0 0 88 0 v-30 Z" fill="#d9cbef" stroke="#2a2622" strokeWidth="2" strokeLinejoin="round" />
            <ellipse cx="105" cy="128" rx="44" ry="10" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="153" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2a2622">1 Shared DB</text>
          </svg>
          <span className={s.shapeMeta}>{SHAPES[0].meta}</span>
        </button>

        {/* 2. Modular Monolith */}
        <button
          type="button"
          className={s.shapeCard}
          data-active={idx === 1}
          data-point-now={idx === 1 ? "" : undefined}
          data-point-under={idx === 1 ? "" : undefined}
          onClick={() => pick(1)}
        >
          <div className={s.shapeHead}>
            <b>Modular</b>
            <span className={s.shapeBadge}>2 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 176" role="img" aria-label="Modular monolith: clean internal walls inside one app">
            <rect x="18" y="14" width="174" height="92" rx="14" fill="#fff3d6" stroke="#2a2622" strokeWidth="2.2" />
            <text x="105" y="33" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6b4910">
              1 DEPLOY · CLEAN WALLS
            </text>
            {/* Dashed room walls */}
            <rect x="26" y="42" width="48" height="44" rx="7" fill="#fff" stroke="#3d6b26" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="50" y="61" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Users</text>
            <text x="50" y="75" textAnchor="middle" fontSize="8.5" fill="#3d6b26" fontWeight="700">API only</text>

            <rect x="81" y="42" width="48" height="44" rx="7" fill="#fff" stroke="#3d6b26" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="105" y="61" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Orders</text>
            <text x="105" y="75" textAnchor="middle" fontSize="8.5" fill="#3d6b26" fontWeight="700">API only</text>

            <rect x="136" y="42" width="48" height="44" rx="7" fill="#fff" stroke="#3d6b26" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="160" y="61" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Pay</text>
            <text x="160" y="75" textAnchor="middle" fontSize="8.5" fill="#3d6b26" fontWeight="700">API only</text>
            <path d="M74 60h7M129 60h7" stroke="#3d6b26" strokeWidth="1.8" />
            <text x="105" y="99" textAnchor="middle" fontSize="9.5" fill="#3d6b26" fontWeight="700">strict interfaces</text>
            <line x1="105" y1="106" x2="105" y2="118" stroke="#2a2622" strokeWidth="2.2" />
            <path d="M61 128 v30 a44 10 0 0 0 88 0 v-30 Z" fill="#d9cbef" stroke="#2a2622" strokeWidth="2" strokeLinejoin="round" />
            <ellipse cx="105" cy="128" rx="44" ry="10" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="153" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2a2622">1 Shared DB</text>
          </svg>
          <span className={s.shapeMeta}>{SHAPES[1].meta}</span>
        </button>

        {/* 3. Microservices */}
        <button
          type="button"
          className={s.shapeCard}
          data-active={idx === 2}
          data-point-now={idx === 2 ? "" : undefined}
          data-point-under={idx === 2 ? "" : undefined}
          onClick={() => pick(2)}
        >
          <div className={s.shapeHead}>
            <b>Microservices</b>
            <span className={s.shapeBadge}>3 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 176" role="img" aria-label="Microservices: three independent apps each with its own database">
            <text x="105" y="26" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#2a4a1b">
              3 DEPLOYS · NETWORK CALLS
            </text>
            {/* Dashed network links */}
            <path d="M62 62h16M132 62h16" stroke="#2f4f9a" strokeWidth="2" strokeDasharray="3 3" />
            {/* 3 independent services */}
            <rect x="14" y="40" width="48" height="44" rx="10" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
            <text x="38" y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Users</text>

            <rect x="81" y="40" width="48" height="44" rx="10" fill="#fee6cc" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Orders</text>

            <rect x="148" y="40" width="48" height="44" rx="10" fill="#fde9ef" stroke="#2a2622" strokeWidth="2" />
            <text x="172" y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Pay</text>

            {/* 3 separate DBs */}
            <line x1="38" y1="84" x2="38" y2="112" stroke="#2a2622" strokeWidth="1.8" />
            <line x1="105" y1="84" x2="105" y2="112" stroke="#2a2622" strokeWidth="1.8" />
            <line x1="172" y1="84" x2="172" y2="112" stroke="#2a2622" strokeWidth="1.8" />

            {[38, 105, 172].map((cx, i) => (
              <g key={cx}>
                <path d={`M${cx - 22} 116 v26 a22 6 0 0 0 44 0 v-26 Z`} fill="#d9cbef" stroke="#2a2622" strokeWidth="1.8" strokeLinejoin="round" />
                <ellipse cx={cx} cy="116" rx="22" ry="6" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
                <text x={cx} y="136" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2a2622">
                  {["DB 1", "DB 2", "DB 3"][i]}
                </text>
              </g>
            ))}
            <text x="105" y="164" textAnchor="middle" fontSize="9.5" fill="#2f4f9a" fontWeight="700">HTTP / gRPC / Events</text>
          </svg>
          <span className={s.shapeMeta}>{SHAPES[2].meta}</span>
        </button>
      </div>

      {/* Key pointer takeaways below the 3 cards (leaves clear gap above for the bottom-routed connector!) */}
      <div className={s.detailCard} role="region" aria-label={SHAPES[idx].heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{SHAPES[idx].heading}</span>
          <span className={s.detailPill} data-tone={SHAPES[idx].id}>
            {SHAPES[idx].tag}
          </span>
        </div>
        <div className={s.pointerGrid}>
          {SHAPES[idx].pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}>
            <b>✓ Big win:</b> {SHAPES[idx].pro}
          </div>
          <div className={s.conBox}>
            <b>⚠ Watch out:</b> {SHAPES[idx].con}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. STRANGLER FIG MIGRATION (6 safe steps) ---------- */

const STRANGLER_STAGES = [
  { label: "1 · Separate feature", oldPct: 100, newPct: 0, router: false, svc: false, ownDb: false, retired: false, stage: "1 of 6", db: "Shared DB", risk: "Low", tone: "good" as const },
  { label: "2 · Add router", oldPct: 100, newPct: 0, router: true, svc: false, ownDb: false, retired: false, stage: "2 of 6", db: "Shared DB", risk: "Low", tone: "good" as const },
  { label: "3 · New service", oldPct: 100, newPct: 0, router: true, svc: true, ownDb: false, retired: false, stage: "3 of 6", db: "Shared DB", risk: "Low", tone: "good" as const },
  { label: "4 · Test 5%", oldPct: 95, newPct: 5, router: true, svc: true, ownDb: false, retired: false, stage: "4 of 6", db: "Shared DB", risk: "Reversible", tone: "warn" as const },
  { label: "5 · Move DB last", oldPct: 0, newPct: 100, router: true, svc: true, ownDb: true, retired: false, stage: "5 of 6", db: "Dual-write → Own", risk: "Careful!", tone: "warn" as const },
  { label: "6 · Delete old", oldPct: 0, newPct: 100, router: true, svc: true, ownDb: true, retired: true, stage: "6 of 6", db: "Reviews DB only", risk: "Done", tone: "good" as const },
];

export function MonolithStranglerScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), STRANGLER_STAGES.length - 1);
  const st = STRANGLER_STAGES[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Strangler migration step">
          {STRANGLER_STAGES.map((item, i) => (
            <button key={item.label} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className={s.splitBar}>
        <div className={s.splitHead}>
          <span>Reviews traffic → Monolith: {st.oldPct}%</span>
          <span>New Reviews svc: {st.newPct}%</span>
        </div>
        <div className={s.barTrack} aria-hidden>
          <div className={s.barOld} style={{ width: `${st.oldPct}%` }} />
          <div className={s.barNew} style={{ width: `${st.newPct}%` }} />
        </div>
      </div>

      <div className={s.canvasCard} data-point-now="">
        <svg className={s.svg} viewBox="0 0 680 236" role="img" aria-label="Strangler fig migration moving Reviews out of the monolith">
          {/* Users */}
          <rect x="24" y="84" width="96" height="58" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
          <text x="72" y="110" textAnchor="middle" fontSize="13" fontWeight="700" fill="#2a2622">Shoppers</text>
          <text x="72" y="126" textAnchor="middle" fontSize="10.5" fill="#2f4f9a">/reviews/*</text>

          {/* Router */}
          <line x1="120" y1="113" x2="178" y2="113" stroke="#2a2622" strokeWidth="2.4" />
          <rect
            x="178"
            y="78"
            width="112"
            height="70"
            rx="14"
            fill={st.router ? "#fee6cc" : "#f2efe9"}
            stroke="#2a2622"
            strokeWidth={st.router ? 2.4 : 1.6}
            strokeDasharray={st.router ? undefined : "5 4"}
          />
          <text x="234" y="108" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={st.router ? "#2a2622" : "#6f665c"}>
            {st.router ? "Strangler Router" : "Direct call"}
          </text>
          <text x="234" y="126" textAnchor="middle" fontSize="10" fill="#6f665c">
            {st.router ? `${st.newPct}% → new` : "no router yet"}
          </text>

          {/* Route to Monolith */}
          <path d="M290 100 C330 100, 330 58, 366 58" fill="none" stroke={st.oldPct > 0 ? "#2f4f9a" : "#cdbfab"} strokeWidth={st.oldPct > 0 ? 3 : 2} strokeDasharray={st.oldPct > 0 ? undefined : "5 4"} />
          {/* Monolith box */}
          <rect x="366" y="20" width="160" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="2.2" />
          <text x="446" y="42" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1e3568">Monolith</text>
          <rect x="380" y="52" width="66" height="32" rx="7" fill="#fff" stroke="#2a2622" strokeWidth="1.4" />
          <text x="413" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Orders</text>
          {!st.retired ? (
            <>
              <rect x="454" y="52" width="60" height="32" rx="7" fill="#f6e2b5" stroke="#2a2622" strokeWidth="1.4" />
              <text x="484" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6b4910">Reviews</text>
            </>
          ) : (
            <>
              <rect x="454" y="52" width="60" height="32" rx="7" fill="#f2efe9" stroke="#cdbfab" strokeWidth="1.4" strokeDasharray="3 3" />
              <text x="484" y="72" textAnchor="middle" fontSize="9.5" fill="#6f665c">removed</text>
            </>
          )}

          {/* Route to New Reviews Service */}
          <path d="M290 128 C330 128, 330 174, 366 174" fill="none" stroke={st.newPct > 0 ? "#3d6b26" : "#cdbfab"} strokeWidth={st.newPct > 0 ? 3 : 2} strokeDasharray={st.newPct > 0 ? undefined : "5 4"} />
          <rect
            x="366"
            y="136"
            width="160"
            height="74"
            rx="14"
            fill={st.svc ? "#e2f2d7" : "#f7f5f0"}
            stroke={st.svc ? "#2a2622" : "#cdbfab"}
            strokeWidth={st.svc ? 2.4 : 1.6}
            strokeDasharray={st.svc ? undefined : "5 4"}
          />
          <text x="446" y="168" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={st.svc ? "#244019" : "#8b8176"}>
            {st.svc ? "New Reviews svc" : "(not built yet)"}
          </text>
          <text x="446" y="187" textAnchor="middle" fontSize="10" fill={st.svc ? "#3d6b26" : "#8b8176"}>
            {st.svc ? `${st.newPct}% live traffic` : "added in step 3"}
          </text>

          {/* Databases */}
          <line x1="526" y1="58" x2="564" y2="58" stroke="#2a2622" strokeWidth="2" />
          <rect x="564" y="28" width="96" height="60" rx="12" fill="#d9cbef" stroke="#2a2622" strokeWidth="2" />
          <text x="612" y="54" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2a2622">Monolith DB</text>
          <text x="612" y="71" textAnchor="middle" fontSize="9.5" fill="#5b3b96">
            {st.ownDb ? "orders only" : "orders + reviews"}
          </text>

          {/* Shared read line before DB split */}
          {st.svc && !st.ownDb && (
            <path d="M526 164 C546 164, 546 72, 564 72" fill="none" stroke="#5b3b96" strokeWidth="2" strokeDasharray="4 4" />
          )}

          {/* New Reviews DB */}
          <rect
            x="564"
            y="144"
            width="96"
            height="60"
            rx="12"
            fill={st.ownDb ? "#d9cbef" : "#f7f5f0"}
            stroke={st.ownDb ? "#2a2622" : "#cdbfab"}
            strokeWidth={st.ownDb ? 2.2 : 1.5}
            strokeDasharray={st.ownDb ? undefined : "4 4"}
          />
          <text x="612" y="170" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={st.ownDb ? "#2a2622" : "#8b8176"}>
            Reviews DB
          </text>
          <text x="612" y="187" textAnchor="middle" fontSize="9.5" fill={st.ownDb ? "#5b3b96" : "#8b8176"}>
            {st.ownDb ? "owned here!" : "moved last"}
          </text>
          {st.ownDb && <line x1="526" y1="174" x2="564" y2="174" stroke="#2a2622" strokeWidth="2.2" />}
        </svg>
      </div>

      <dl className={s.metrics}>
        <div className={s.metric}>
          <dt>Migration step</dt>
          <dd>{st.stage}</dd>
        </div>
        <div className={s.metric} data-tone={st.newPct > 0 ? "good" : undefined}>
          <dt>Traffic on new</dt>
          <dd>{st.newPct}%</dd>
        </div>
        <div className={s.metric} data-tone={idx === 4 ? "warn" : st.ownDb ? "good" : undefined}>
          <dt>Reviews data</dt>
          <dd>{st.db}</dd>
        </div>
        <div className={s.metric} data-tone={st.tone}>
          <dt>Risk level</dt>
          <dd>{st.risk}</dd>
        </div>
      </dl>
    </div>
  );
}
