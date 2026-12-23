"use client";

/*
 * Bespoke interactive 3D scenes for ACID & Transactions:
 *   - AcidPillarsScene:   Step 1 — 4 ACID pillars + bottom-routed connector + dynamic "At a glance" card
 *   - AcidTransferScene:  Step 2 — Open isometric 3D bank transfer w/ top-left metrics, flicker-free tooltips & bottom pills
 *   - AcidAnomaliesScene: Step 3 — White PrepDB flying-row animation (Read + Write bugs), Look-here-first cue & highlighted SQL below
 *   - AcidMvccScene:      Step 4 — Visual MVCC row versions (v1 vs v2) + 4 Isolation Levels matrix (stepped 1..7)
 *   - AcidChooseScene:    Step 5 — Bespoke 3D decision diagrams for 4 real-world concurrency cases
 *   - AcidInterviewScene: Step 6 — Full interactive Interview Whiteboard synced 1-to-1 with right panel + dynamic anchors
 *
 * Uses 5 custom 3D pastel clay icons in public/icons/acid/ (42 KB total).
 * Strictly follows docs/INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md.
 */
import { useMemo, useState } from "react";
import { PrepDB } from "@/components/database/PrepDB";
import type { DatabaseLesson } from "@/components/database/types";
import { firstIds, type Reveal } from "@/components/lessons/reveal";
import s from "./AcidScene.module.css";

type AcidIcon = "vault" | "ledger" | "snapshot" | "wal" | "buyer";

const ICON_3D: Record<AcidIcon, string> = {
  vault: "/icons/acid/vault.jpg",
  ledger: "/icons/acid/ledger.jpg",
  snapshot: "/icons/acid/snapshot.jpg",
  wal: "/icons/acid/wal.jpg",
  buyer: "/icons/acid/buyer.jpg",
};

function Icon3D({ name, size = 28, medallion = false }: { name: AcidIcon; size?: number; medallion?: boolean }) {
  const img = (
    <img src={ICON_3D[name]} alt="" aria-hidden width={size} height={size} className={s.icon3d} style={{ width: size, height: size }} />
  );
  if (!medallion) return img;
  return <span className={s.iconMedallion}>{img}</span>;
}

function SvgCard3D({
  x,
  y,
  w,
  h,
  topFill = "#fff",
  lipFill = "#cfc7bb",
  stroke = "#2a2622",
  dashed = false,
  dim = false,
  icon,
  iconSize = 34,
  title,
  titleColor = "#2a2622",
  titleSize = 12,
  sub,
  subColor = "#4f473f",
  subSize = 9.5,
  extra,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  topFill?: string;
  lipFill?: string;
  stroke?: string;
  dashed?: boolean;
  dim?: boolean;
  icon: AcidIcon;
  iconSize?: number;
  title: string;
  titleColor?: string;
  titleSize?: number;
  sub?: string;
  subColor?: string;
  subSize?: number;
  extra?: string;
}) {
  const rx = 14;
  const depth = 6;
  const pad = 9;
  const textX = x + pad + iconSize + 10 + (w - pad - iconSize - 16) / 2;
  const midY = y + h / 2;
  return (
    <g opacity={dim ? 0.45 : 1}>
      <rect x={x} y={y + depth} width={w} height={h} rx={rx} fill={lipFill} stroke={dashed ? "#b8ab9a" : stroke} strokeWidth={dashed ? 1.5 : 1.9} strokeDasharray={dashed ? "5 4" : undefined} />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={topFill} stroke={stroke} strokeWidth={2.2} strokeDasharray={dashed ? "5 4" : undefined} />
      <rect x={x + pad} y={midY - iconSize / 2 - 2} width={iconSize + 4} height={iconSize + 4} rx="9" fill="#fff" stroke="#e2d6c6" strokeWidth="1.3" />
      <image href={ICON_3D[icon]} x={x + pad + 2} y={midY - iconSize / 2} width={iconSize} height={iconSize} className={s.svgIcon3d} />
      <text x={textX} y={sub ? (extra ? midY - 12 : midY - 5) : midY + 4} textAnchor="middle" fontSize={titleSize} fontWeight="800" fill={titleColor}>
        {title}
      </text>
      {sub && (
        <text x={textX} y={extra ? midY + 5 : midY + 12} textAnchor="middle" fontSize={subSize} fontWeight="700" fill={subColor}>
          {sub}
        </text>
      )}
      {extra && (
        <text x={textX} y={midY + 19} textAnchor="middle" fontSize={subSize - 0.8} fontWeight="600" fill="#6f665c">
          {extra}
        </text>
      )}
    </g>
  );
}

/** True isometric 3D diamond slab matching Monolith Step 2 / Service Discovery Step 2 aesthetic. */
function IsoSlab({
  cx,
  cy,
  hw = 58,
  hh = 28,
  depth = 20,
  top,
  left,
  right,
  stroke = "#2a2622",
  active = false,
  pointNow = false,
  accent = "#2f4f9a",
  icon,
  title,
  sub,
  titleColor = "#2a2622",
  subColor = "#4f473f",
  onHover,
  onLeave,
  onClick,
  ariaLabel,
}: {
  cx: number;
  cy: number;
  hw?: number;
  hh?: number;
  depth?: number;
  top: string;
  left: string;
  right: string;
  stroke?: string;
  active?: boolean;
  pointNow?: boolean;
  accent?: string;
  icon: AcidIcon;
  title: string;
  sub: string;
  titleColor?: string;
  subColor?: string;
  onHover?: () => void;
  onLeave?: () => void;
  onClick?: () => void;
  ariaLabel: string;
}) {
  const topP = `M ${cx} ${cy - hh} L ${cx + hw} ${cy} L ${cx} ${cy + hh} L ${cx - hw} ${cy} Z`;
  const leftP = `M ${cx - hw} ${cy} L ${cx} ${cy + hh} L ${cx} ${cy + hh + depth} L ${cx - hw} ${cy + depth} Z`;
  const rightP = `M ${cx} ${cy + hh} L ${cx + hw} ${cy} L ${cx + hw} ${cy + depth} L ${cx} ${cy + hh + depth} Z`;
  const sil = `M ${cx} ${cy - hh} L ${cx + hw} ${cy} L ${cx + hw} ${cy + depth} L ${cx} ${cy + hh + depth} L ${cx - hw} ${cy + depth} L ${cx - hw} ${cy} Z`;
  const shadow = `M ${cx} ${cy - hh + depth + 10} L ${cx + hw + 2} ${cy + depth + 10} L ${cx} ${cy + hh + depth + 10} L ${cx - hw - 2} ${cy + depth + 10} Z`;
  return (
    <g
      className={s.isoNode}
      data-focused={active ? "true" : undefined}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onPointerEnter={onHover}
      onPointerLeave={onLeave}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onFocus={onHover}
      onBlur={onLeave}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <path d={shadow} fill="rgba(42,38,34,0.10)" />
      {active && <ellipse cx={cx} cy={cy + depth + 4} rx={hw + 8} ry={hh + 6} fill="none" stroke={accent} strokeWidth="2.4" className={s.pulseHalo} />}
      <path d={leftP} fill={left} />
      <path d={rightP} fill={right} />
      <path d={topP} fill={top} />
      <path d={`M ${cx - hw + 5} ${cy} L ${cx} ${cy - hh + 3} L ${cx + hw - 5} ${cy}`} fill="none" stroke="rgba(255,255,255,0.78)" strokeWidth="1.6" strokeLinecap="round" />
      <path d={sil} fill="none" stroke={stroke} strokeWidth={active ? 2.6 : 2} strokeLinejoin="round" />
      <image href={ICON_3D[icon]} x={cx - 14} y={cy - 18} width="28" height="28" className={s.svgIcon3d} />
      <text x={cx} y={cy + hh + depth + 16} textAnchor="middle" fontSize="11.8" fontWeight="800" fill={titleColor}>
        {title}
      </text>
      <text x={cx} y={cy + hh + depth + 29} textAnchor="middle" fontSize="9.8" fontWeight="700" fill={subColor}>
        {sub}
      </text>
      {pointNow && <rect data-point-now="" x={cx - 1} y={cy + hh + depth + 35} width="2" height="2" fill="transparent" />}
    </g>
  );
}

function IsoCylinder({
  cx,
  cy,
  rx = 50,
  ry = 17,
  h = 38,
  active = false,
  pointNow = false,
  title,
  sub,
  topFill = "#f2eaf9",
  bodyFill = "#d3c3f0",
  ink = "#5b3b96",
  icon = "wal",
  onHover,
  onLeave,
  onClick,
}: {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  h?: number;
  active?: boolean;
  pointNow?: boolean;
  title: string;
  sub: string;
  topFill?: string;
  bodyFill?: string;
  ink?: string;
  icon?: AcidIcon;
  onHover?: () => void;
  onLeave?: () => void;
  onClick?: () => void;
}) {
  return (
    <g
      className={s.isoNode}
      data-focused={active ? "true" : undefined}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onPointerEnter={onHover}
      onPointerLeave={onLeave}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      role="button"
      tabIndex={0}
      aria-label={`Inspect ${title}`}
      onFocus={onHover}
      onBlur={onLeave}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <ellipse cx={cx} cy={cy + h + 11} rx={rx + 2} ry={ry} fill="rgba(42,38,34,0.10)" />
      {active && <ellipse cx={cx} cy={cy + h + 4} rx={rx + 8} ry={ry + 6} fill="none" stroke={ink} strokeWidth="2.4" className={s.pulseHalo} />}
      <path d={`M ${cx - rx} ${cy} v${h} a${rx} ${ry} 0 0 0 ${rx * 2} 0 v-${h} Z`} fill={bodyFill} stroke="#2a2622" strokeWidth={active ? 2.6 : 2} />
      <ellipse data-point-now={pointNow ? "" : undefined} cx={cx} cy={cy} rx={rx} ry={ry} fill={topFill} stroke="#2a2622" strokeWidth={active ? 2.6 : 2} />
      <image href={ICON_3D[icon]} x={cx - 14} y={cy - 14} width="28" height="28" className={s.svgIcon3d} />
      <text x={cx} y={cy + h + ry + 15} textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#2a2622">
        {title}
      </text>
      <text x={cx} y={cy + h + ry + 28} textAnchor="middle" fontSize="9.8" fontWeight="700" fill={ink}>
        {sub}
      </text>
    </g>
  );
}

/* ---------- 1. STEP 1: FOUR ACID PILLARS + BOTTOM-ROUTED CONNECTOR ---------- */

const PILLARS = [
  {
    id: "a",
    letter: "A",
    title: "Atomicity",
    icon: "vault" as const,
    meta: "All steps succeed, or NONE do",
    tag: "All or Nothing",
    pointers: [
      { label: "Simple Promise", text: "A multi-step task behaves like one unbreakable action." },
      { label: "Real Example", text: "Debit Alice ₹500 AND credit Bob ₹500 — never just one!" },
      { label: "If Power Cuts Mid-Way", text: "Database rolls back Alice's debit automatically." },
      { label: "How DB Does It", text: "Undo log (safety reverse-list) reverses every unfinished change on crash." },
    ],
    pro: "Never leaves money floating in thin air after a crash.",
    con: "Does NOT cover separate databases — use a Saga (chain of local undo steps) across services.",
  },
  {
    id: "c",
    letter: "C",
    title: "Consistency",
    icon: "ledger" as const,
    meta: "Rules stay true before & after",
    tag: "No Broken Rules",
    pointers: [
      { label: "Simple Promise", text: "Data starts valid and ends valid — zero illegal states." },
      { label: "DB Rules Enforced", text: "UNIQUE email, CHECK balance ≥ 0, foreign keys (row links)." },
      { label: "Who Helps", text: "Both DB constraints AND your app's own business rules." },
      { label: "Real Example", text: "Total cash of Alice + Bob stays ₹1,000 before & after transfer." },
    ],
    pro: "Rejects bad writes automatically before they corrupt your tables.",
    con: "DB only knows the rules you tell it — add CHECK & UNIQUE constraints!",
  },
  {
    id: "i",
    letter: "I",
    title: "Isolation",
    icon: "snapshot" as const,
    meta: "Overlapping users don't collide",
    tag: "No Messy Collisions",
    pointers: [
      { label: "Simple Promise", text: "Two users running at once don't see half-finished edits." },
      { label: "Why It Matters", text: "Stops double-selling the last ticket or losing a deposit." },
      { label: "Cheapest Control", text: "4 isolation levels let you trade safety vs speed." },
      { label: "Postgres Secret", text: "Default Read Committed still allows Lost Update (overwrite clash) & Write Skew (split-row clash)!" },
    ],
    pro: "Prevents sneaky race-condition bugs under heavy traffic.",
    con: "Stricter isolation adds retries or slows overlapping writers.",
  },
  {
    id: "d",
    letter: "D",
    title: "Durability",
    icon: "wal" as const,
    meta: "Committed = saved forever",
    tag: "Survives Power Cuts",
    pointers: [
      { label: "Simple Promise", text: "Once the DB says COMMIT OK, a crash cannot erase it." },
      { label: "How DB Does It", text: "Writes changes to disk log (WAL) BEFORE replying OK." },
      { label: "When Power Returns", text: "DB replays the WAL log to restore every committed row." },
      { label: "Real Example", text: "Order confirmation email only goes out AFTER WAL flush." },
    ],
    pro: "Users can trust “Payment received!” even if the server reboots 1 ms later.",
    con: "If a single disk dies completely, you still need backups / replicas.",
  },
] as const;

export function AcidPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PILLARS.length - 1);
  const p = PILLARS[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner} style={{ marginBottom: 0 }}>
        <span className={s.goalBadge}>End goal</span>
        <div className={s.goalBody}>
          <b>A database transaction bundles related edits into 1 unbreakable task — learn the 4 ACID promises before tracing transfers and race bugs.</b>
        </div>
      </div>

      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Choose an ACID pillar">
          {PILLARS.map((item, i) => (
            <button key={item.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {item.letter} · {item.title}
            </button>
          ))}
        </div>
        <span className={s.hint}>Click a letter or press Next</span>
      </div>

      <div className={s.grid4}>
        {PILLARS.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className={s.pillarCard}
            data-active={idx === i}
            data-point-now={idx === i ? "" : undefined}
            data-point-under={idx === i ? "" : undefined}
            onClick={() => pick(i)}
          >
            <div className={s.pillarHead}>
              <Icon3D name={item.icon} size={34} medallion />
              <span className={s.pillarLetter}>{item.letter}</span>
            </div>
            <b>{item.title}</b>
            <span className={s.pillarMeta}>{item.meta}</span>
          </button>
        ))}
      </div>

      <div className={s.detailCard} role="region" aria-label={`${p.title} at a glance`}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{p.title} — At a glance</span>
          <span className={s.detailPill} data-tone={p.id}>{p.tag}</span>
        </div>
        <div className={s.pointerGrid}>
          {p.pointers.map((pt) => (
            <div key={pt.label} className={s.pointerItem}>
              <small>{pt.label}</small>
              <span>{pt.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Big win:</b> {p.pro}</div>
          <div className={s.conBox}><b>⚠ Watch out:</b> {p.con}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. STEP 2: OPEN ISOMETRIC 3D TRANSFER + HOVER/CLICK TOOLTIPS ---------- */

type TxNodeId = "client" | "db" | "wal";
interface TxTip {
  owner: "buyer" | "ledger" | "wal" | "bad";
  title: string;
  tone: "ok" | "bad" | "warn";
  desc: string;
  data: string;
}

const TX_STEPS: {
  label: string;
  alice: string;
  bob: string;
  status: string;
  walText: string;
  tone: "good" | "warn" | "bad";
  note: string;
  point: TxNodeId;
  tips: Record<TxNodeId, TxTip>;
}[] = [
  {
    label: "1 · Start envelope",
    alice: "₹1,000",
    bob: "₹0",
    status: "STARTED",
    walText: "waiting",
    tone: "good",
    point: "client",
    note: "End goal: move ₹500 from Alice to Bob safely. First, we open ONE private envelope (BEGIN) so both edits succeed or fail together.",
    tips: {
      client: { owner: "buyer", title: "App · Open Transfer (BEGIN)", tone: "ok", desc: "Starts one unbreakable task for both money updates.", data: `BEGIN;\n-- Moving ₹500: Alice → Bob` },
      db: { owner: "ledger", title: "Accounts DB · Starting Money", tone: "ok", desc: "Total money is ₹1,000 before we touch anything.", data: `Alice: ₹1,000\nBob:   ₹0\nTotal: ₹1,000 ✓` },
      wal: { owner: "wal", title: "Safety Log (WAL) · Quiet", tone: "ok", desc: "Nothing written yet because no money moved yet.", data: `[log #100] (nothing yet)` },
    },
  },
  {
    label: "2 · Take ₹500 (Alice)",
    alice: "₹500 (draft)",
    bob: "₹0",
    status: "IN PROGRESS",
    walText: "noted",
    tone: "warn",
    point: "db",
    note: "Alice drops to ₹500 — BUT it is still a private draft! Nobody else sees it yet, and the safety log notes the old ₹1,000 just in case.",
    tips: {
      client: { owner: "buyer", title: "App · Subtract From Alice", tone: "warn", desc: "First edit sent; still inside the open transfer.", data: `UPDATE accounts\nSET balance = balance - 500\nWHERE user = 'Alice';` },
      db: { owner: "ledger", title: "Accounts DB · Private Draft!", tone: "warn", desc: "Only this transfer sees ₹500. Everyone else still sees ₹1,000!", data: `Alice: ₹500 (draft, hidden)\nBob:   ₹0\nTotal: ₹500 (not done yet!)` },
      wal: { owner: "wal", title: "Safety Log (WAL) · Backup Note", tone: "ok", desc: "Writes down Alice's old ₹1,000 so it can undo if power cuts.", data: `[log #101] Alice: 1000 → 500\nstatus: NOT FINAL YET` },
    },
  },
  {
    label: "3 · Give ₹500 (Bob)",
    alice: "₹500 (draft)",
    bob: "₹500 (draft)",
    status: "BOTH READY",
    walText: "2 notes saved",
    tone: "warn",
    point: "db",
    note: "Bob climbs to ₹500. Total cash is ₹1,000 again (no money created or lost!). Ready to save permanently — OR test a power cut next!",
    tips: {
      client: { owner: "buyer", title: "App · Add To Bob", tone: "ok", desc: "Both steps worked! Next step decides: crash vs save.", data: `UPDATE accounts\nSET balance = balance + 500\nWHERE user = 'Bob';` },
      db: { owner: "ledger", title: "Accounts DB · Balanced!", tone: "ok", desc: "Rule holds: ₹500 + ₹500 = ₹1,000 total!", data: `Alice: ₹500 (draft)\nBob:   ₹500 (draft)\nTotal: ₹1,000 ✓` },
      wal: { owner: "wal", title: "Safety Log (WAL) · Both Noted", tone: "ok", desc: "Both edits are noted in the diary before we finish.", data: `[log #101] Alice: 1000 → 500\n[log #102] Bob:      0 → 500` },
    },
  },
  {
    label: "4 · What if power cuts?",
    alice: "₹1,000 ✓",
    bob: "₹0 ✓",
    status: "CANCELLED ✓",
    walText: "undid safely",
    tone: "bad",
    point: "wal",
    note: "Power died before we hit Save! When the server wakes up, it checks the safety log, sees NO 'Done' stamp, and puts Alice's ₹1,000 right back.",
    tips: {
      client: { owner: "bad", title: "App · Lost Connection!", tone: "bad", desc: "Never got 'Done', so the app knows it can safely retry.", data: `✕ POWER CUT before save!\nAlice keeps ₹1,000 — zero lost money!` },
      db: { owner: "ledger", title: "Accounts DB · Restored!", tone: "ok", desc: "Alice's deduction was undone cleanly (called ROLLBACK).", data: `Alice: ₹1,000 (back to start ✓)\nBob:   ₹0\nTotal: ₹1,000 ✓` },
      wal: { owner: "wal", title: "Safety Log (WAL) · No Done Stamp", tone: "bad", desc: "On restart, DB sees unfinished work → reverses it automatically!", data: `[log #101] NOT FINAL (no Done!)\n→ UNDO Alice back to ₹1,000` },
    },
  },
  {
    label: "5 · Save forever ✓",
    alice: "₹500 ✓",
    bob: "₹500 ✓",
    status: "SAVED ✓",
    walText: "locked on disk",
    tone: "good",
    point: "wal",
    note: "Happy path! The database writes the 'Done' stamp onto disk FIRST, and ONLY THEN tells the app 'Transfer complete!' — safe even if power cuts 1 ms later.",
    tips: {
      client: { owner: "buyer", title: "App · Done! Safe to Notify", tone: "ok", desc: "Now it is safe to send the SMS or email receipt.", data: `COMMIT;\n← DONE (safely on disk ✓)` },
      db: { owner: "ledger", title: "Accounts DB · Live For All", tone: "ok", desc: "Both ₹500 changes show up together to every user.", data: `Alice: ₹500 (saved ✓)\nBob:   ₹500 (saved ✓)\nTotal: ₹1,000 ✓` },
      wal: { owner: "wal", title: "Safety Log (WAL) · Locked!", tone: "ok", desc: "Forced onto real disk first (called fsync) so crashes can't erase it.", data: `[log #101] Alice: 1000 → 500\n[log #102] Bob:      0 → 500\n[log #103] DONE (SAFE ON DISK ✓)` },
    },
  },
];

const TX_TIP_POS: Record<TxNodeId, { left: string; top: string }> = {
  client: { left: "3%", top: "14%" },
  db: { left: "34%", top: "42%" },
  wal: { left: "56%", top: "14%" },
};

export function AcidTransferScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [hovered, setHovered] = useState<TxNodeId | null>(null);
  const [pinned, setPinned] = useState<TxNodeId | null>(null);
  const [viewMode, setViewMode] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TX_STEPS.length - 1);
  const st = TX_STEPS[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    setPinned(null);
    onPick?.(i);
  };
  const jumpTo = (i: number) => {
    setViewMode("step");
    pick(i);
  };

  // Pinned tooltip ALWAYS wins over hover (zero flicker!)
  const activeTipId = pinned ?? hovered;
  const activeTip = activeTipId ? st.tips[activeTipId] : null;
  const isCrash = idx === 3;
  const isCommit = idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.openStage} onClick={() => setPinned(null)}>
        {/* Context & End Goal first + toggle to inspect all 5 steps at once */}
        <div className={s.goalTopRow}>
          <div className={s.goalBanner} role="note">
            <span className={s.goalBadge}>End goal</span>
            <div className={s.goalBody}>
              <b>Send ₹500 from Alice to Bob — safely, even if the power cuts mid-way!</b>
              <span>Watch how the database bundles both edits into one envelope (Transaction) and writes a safety receipt first (WAL) before replying “Done”.</span>
            </div>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "step"} onClick={() => setViewMode("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "all"} onClick={() => setViewMode("all")}>
              See all 5 steps
            </button>
          </div>
        </div>

        {viewMode === "all" ? (
          <div className={s.storyBoard} role="region" aria-label="All 5 transaction transfer steps">
            <div className={s.storyScopeRow}>
              <span className={s.storyScopeMeta}>All 5 moments at a glance — click any step to watch it animate live!</span>
              <button type="button" className={s.storyJump} onClick={() => setViewMode("step")}>
                ← Back to step-by-step
              </button>
            </div>
            {TX_STEPS.map((item, i) => (
              <div
                key={item.label}
                className={s.storyItem}
                data-tone={item.tone === "bad" ? "bad" : item.tone === "warn" ? "warn" : undefined}
                data-active={idx === i ? "true" : undefined}
              >
                <span className={s.storyNum}>{i + 1}</span>
                <div className={s.storyContent}>
                  <div className={s.storyHead}>
                    <b>{item.label}</b>
                    <div className={s.storyPills}>
                      <span className={s.storyPill} data-owner="t1">Alice: {item.alice}</span>
                      <span className={s.storyPill} data-owner="db">Bob: {item.bob}</span>
                      <span className={s.storyPill} data-owner="t2" data-bad={item.tone === "bad" ? "true" : undefined}>
                        {item.status} · log: {item.walText}
                      </span>
                    </div>
                  </div>
                  <p className={s.storyDesc}>{item.note}</p>
                </div>
                <button type="button" className={s.storyJump} onClick={() => jumpTo(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        ) : (
        <>
        <div className={s.stageTopRow}>
          <dl className={s.headerMetrics}>
            <div className={s.headerMetric}><dt>Alice</dt><dd>{st.alice}</dd></div>
            <div className={s.headerMetric}><dt>Bob</dt><dd>{st.bob}</dd></div>
            <div className={s.headerMetric} data-tone={st.tone}><dt>Transfer</dt><dd>{st.status}</dd></div>
            <div className={s.headerMetric} data-tone={isCommit ? "good" : isCrash ? "bad" : undefined}><dt>Safety log</dt><dd>{st.walText}</dd></div>
          </dl>
          <span className={s.stageHint}>Hover/click any block for details</span>
        </div>

        <div className={s.isoStageWrap}>
          <svg className={s.svg} viewBox="0 0 760 286" role="img" aria-label="Isometric 3D bank transfer diagram showing App Client, Accounts DB, and WAL Disk Log across Begin, Debit, Credit, Power Cut Rollback, and Commit">
            <defs>
              <path id="ac-c-db" d="M 192 156 L 320 156" />
              <path id="ac-db-wal" d="M 440 156 L 548 156" />
              <path id="ac-wal-db" d="M 548 142 C 492 102, 466 102, 424 134" />
            </defs>
            <path d="M 60 156 L 380 28 L 700 156 L 380 274 Z" fill="rgba(247,245,240,0.65)" stroke="#e6dfd3" strokeWidth="1.2" strokeDasharray="4 6" />

            <use href="#ac-c-db" stroke={isCrash ? "#a8402f" : isCommit ? "#3d6b26" : "#d07b3a"} strokeWidth="2.8" className={s.wireFlow} />
            <use href="#ac-db-wal" stroke={isCommit ? "#3d6b26" : isCrash ? "#a8402f" : "#5b3b96"} strokeWidth={isCommit || isCrash ? 3.2 : 2.3} className={s.wireFlow} />
            {isCrash && <use href="#ac-wal-db" fill="none" stroke="#a8402f" strokeWidth="2.6" className={s.wireFlow} />}

            {/* Animated dots painted BEFORE pills */}
            <circle r="6" fill={isCrash ? "#e87a6a" : isCommit ? "#76c070" : "#f2b27e"} stroke="#2a2622" strokeWidth="1.4">
              <animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#ac-c-db" /></animateMotion>
            </circle>
            {(idx >= 1) && (
              <circle r="5.8" fill={isCommit ? "#76c070" : isCrash ? "#e87a6a" : "#d3c3f0"} stroke="#2a2622" strokeWidth="1.4">
                <animateMotion dur="1.6s" begin="-0.5s" repeatCount="indefinite"><mpath href="#ac-db-wal" /></animateMotion>
              </circle>
            )}
            {isCrash && (
              <circle r="6" fill="#e87a6a" stroke="#7c271b" strokeWidth="1.4">
                <animateMotion dur="1.5s" begin="-0.3s" repeatCount="indefinite"><mpath href="#ac-wal-db" /></animateMotion>
              </circle>
            )}

            <IsoSlab
              cx={134}
              cy={142}
              hw={58}
              hh={28}
              depth={20}
              top="#fee6cc"
              left="#f9c697"
              right="#eba96f"
              accent="#9a4f17"
              icon="buyer"
              title="App Client"
              sub={isCommit ? "COMMIT OK ✓" : isCrash ? "crash! retry" : "Alice → Bob"}
              titleColor="#7a3b0e"
              subColor={isCrash ? "#a8402f" : "#9a4f17"}
              active={activeTipId === "client"}
              pointNow={st.point === "client"}
              ariaLabel="Inspect App Client SQL"
              onHover={() => setHovered("client")}
              onLeave={() => setHovered(null)}
              onClick={() => setPinned((p) => (p === "client" ? null : "client"))}
            />

            <IsoSlab
              cx={380}
              cy={142}
              hw={62}
              hh={30}
              depth={22}
              top={isCrash ? "#fce0dc" : isCommit ? "#cfe5b8" : "#e2f2d7"}
              left={isCrash ? "#f3b7ae" : isCommit ? "#b0d594" : "#c3e1b2"}
              right={isCrash ? "#e4968a" : isCommit ? "#93c072" : "#a7cf92"}
              stroke={isCrash ? "#a8402f" : "#2a2622"}
              accent={isCrash ? "#a8402f" : "#3d6b26"}
              icon="ledger"
              title="Accounts DB"
              sub={`A: ${st.alice.split(" ")[0]} · B: ${st.bob.split(" ")[0]}`}
              titleColor={isCrash ? "#7c271b" : "#244019"}
              subColor={isCrash ? "#a8402f" : "#3d6b26"}
              active={activeTipId === "db"}
              pointNow={st.point === "db"}
              ariaLabel="Inspect Accounts DB table"
              onHover={() => setHovered("db")}
              onLeave={() => setHovered(null)}
              onClick={() => setPinned((p) => (p === "db" ? null : "db"))}
            />

            <IsoCylinder
              cx={608}
              cy={124}
              rx={52}
              ry={18}
              h={40}
              active={activeTipId === "wal"}
              pointNow={st.point === "wal"}
              title="Safety Log (WAL)"
              sub={isCommit ? "saved on disk ✓" : isCrash ? "undo helper!" : "backup diary"}
              icon="wal"
              onHover={() => setHovered("wal")}
              onLeave={() => setHovered(null)}
              onClick={() => setPinned((p) => (p === "wal" ? null : "wal"))}
            />

            {/* Crisp wire pills drawn LAST */}
            <g transform="translate(256, 156)">
              <rect x="-52" y="-11" width="104" height="22" rx="11" fill={isCrash ? "#f3c9c2" : isCommit ? "#cfe5b8" : "#fff3d6"} stroke="#2a2622" strokeWidth="1.5" />
              <text y="3.5" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">
                {idx === 0 ? "Open transfer" : idx === 1 ? "Alice −500" : idx === 2 ? "Bob +500" : isCrash ? "✕ power cut!" : "Saved ✓"}
              </text>
            </g>
            <g transform="translate(494, 156)">
              <rect x="-48" y="-11" width="96" height="22" rx="11" fill={isCommit ? "#cfe5b8" : "#f2eaf9"} stroke="#2a2622" strokeWidth="1.5" />
              <text y="3.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#2a2622">
                {isCommit ? "disk saved ✓" : isCrash ? "no stamp!" : "backup note"}
              </text>
            </g>
            {isCrash && (
              <g transform="translate(486, 98)">
                <rect x="-66" y="-11" width="132" height="22" rx="11" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.6" />
                <text y="3.5" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">↺ Undo Alice</text>
              </g>
            )}
          </svg>

          {activeTip && activeTipId && (
            <div
              className={s.isoTooltip}
              data-owner={activeTip.owner}
              style={{ ...TX_TIP_POS[activeTipId], pointerEvents: pinned ? "auto" : "none" }}
              onClick={(e) => e.stopPropagation()}
              role="tooltip"
            >
              <div className={s.isoTipHead}>
                <span className={s.isoTipTitle}>
                  <Icon3D name={activeTip.owner === "bad" ? "vault" : activeTip.owner} size={17} />
                  {activeTip.title}
                </span>
                {pinned && (
                  <button type="button" className={s.isoTipClose} aria-label="Close tooltip" onClick={() => setPinned(null)}>
                    ×
                  </button>
                )}
              </div>
              <div className={s.isoTipDesc}>{activeTip.desc}</div>
              <pre className={s.dataPre} data-tone={activeTip.tone}>{activeTip.data}</pre>
            </div>
          )}
        </div>
        </>
        )}
      </div>

      {viewMode === "step" && (
      <div className={s.footerBar}>
        <div className={s.pillGroup} role="group" aria-label="Transaction transfer step">
          {TX_STEPS.map((item, i) => (
            <button
              key={item.label}
              type="button"
              className={s.footerPill}
              data-tone={i === 3 ? "bad" : i === 4 ? "good" : undefined}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className={s.footerNote}>{st.note}</div>
      </div>
      )}

      {viewMode === "step" && (
      <div className={s.dotLegend} aria-hidden>
        <span><i className={s.legDot} style={{ background: "#f2b27e" }} />SQL update</span>
        <span><i className={s.legDot} style={{ background: "#d3c3f0" }} />WAL append</span>
        <span><i className={s.legDot} style={{ background: "#76c070" }} />committed / durable</span>
        <span><i className={s.legDot} style={{ background: "#e87a6a" }} />power cut / rollback</span>
      </div>
      )}
    </div>
  );
}

/* ---------- 2B. STEP 3: ANOMALIES (WHITE PREPDB FLYING-ROW ANIMATION + LOOK-HERE CUE + HIGHLIGHTED SQL BELOW) ---------- */

interface AnomCue {
  tone: "ok" | "warn" | "bad";
  who: string;
  iso: string;
  watch: string;
  why: string;
  point: string;
}

/** 1-to-1 cues aligned to READ_ANOMALY_DB (0..8, 9 frames) + WRITE_ANOMALY_DB (9..20, 12 frames) = 21 frames total. */
const ANOM_CUES: AnomCue[] = [
  // Dirty read (0..2)
  { tone: "warn", who: "T1 edits", iso: "Read Uncommitted", watch: "Look at T1: balance drops to 50, while DB accounts stays 100.", why: "T1 has NOT committed yet — 50 is still an unsaved draft.", point: "T1" },
  { tone: "bad", who: "T2 reads", iso: "Read Uncommitted", watch: "Watch the row fly from T1 straight into T2 (red row: 50)!", why: "T2 skipped the saved 100 in DB and read T1's unfinished draft.", point: "T2" },
  { tone: "bad", who: "T1 cancels", iso: "Fix: Read Committed+", watch: "Notice T1 is now empty & DB is still 100, yet T2 stays red with 50!", why: "50 never existed in the database, yet T2 already trusted it.", point: "T2" },

  // Non-repeatable read (3..5)
  { tone: "ok", who: "T1 reads", iso: "Read Committed", watch: "Watch price 10 fly from products into T1 (1st read).", why: "T1 saves this answer while keeping its transaction open.", point: "T1" },
  { tone: "warn", who: "T2 commits", iso: "Read Committed", watch: "Watch 20 fly from T2 into the stored products table.", why: "Another user legally changed the row while T1 was still running.", point: "products" },
  { tone: "bad", who: "T1 reads again", iso: "Fix: Repeatable Read", watch: "Look at T1's red 2nd read: same query gave 10, then 20!", why: "Reports or bills can contradict themselves inside one transaction.", point: "T1" },

  // Phantom read (6..8)
  { tone: "ok", who: "T1 counts", iso: "Read Committed", watch: "Watch orders flow to T1: 1st count = 3 open rows (#71–#73).", why: "Baseline count before another user creates a new order.", point: "T1" },
  { tone: "warn", who: "T2 inserts", iso: "Read Committed", watch: "Watch brand-new row #74 fly from T2 into the orders table!", why: "No old row changed — a matching NEW row joined the table.", point: "orders" },
  { tone: "bad", who: "T1 counts again", iso: "Fix: Repeatable Read", watch: "Look at T1's red 2nd count: 3 jumped to 4 inside the same TX!", why: "Batch jobs or totals can see 'ghost' rows mid-run.", point: "T1" },

  // Lost update (9..14)
  { tone: "ok", who: "Two deposits", iso: "Read Committed", watch: "Start here: accounts holds 100. T1 will add +10, T2 will add +20.", why: "The right final answer MUST be 100 + 10 + 20 = 130.", point: "accounts" },
  { tone: "ok", who: "T1 reads", iso: "Read Committed", watch: "Watch 100 fly from accounts into T1.", why: "T1 grabs the starting balance into its memory.", point: "T1" },
  { tone: "warn", who: "T2 reads", iso: "Read Committed", watch: "Watch the SAME 100 fly into T2 before T1 saves!", why: "Both sessions now hold stale copies of 100.", point: "T2" },
  { tone: "ok", who: "T1 commits", iso: "Read Committed", watch: "Watch 110 fly from T1 into accounts (100 + 10 = 110).", why: "Correct for a split second — but T2 still holds old 100!", point: "accounts" },
  { tone: "bad", who: "T2 commits", iso: "Read Committed", watch: "Watch 120 fly from T2 and overwrite accounts in RED!", why: "Zero errors! Both committed OK, yet T2 erased T1's +10.", point: "accounts" },
  { tone: "bad", who: "Check balance", iso: "Fix: Atomic UPDATE", watch: "Look at accounts (red 120) vs callout 'should be 130'.", why: "Fix cheaply with balance = balance + 20 or FOR UPDATE lock.", point: "accounts" },

  // Write skew (15..20)
  { tone: "ok", who: "Hospital rule", iso: "Repeatable Read", watch: "Start here: doctors table shows Alice = yes and Bob = yes.", why: "Hospital rule: at least ONE doctor must stay on call.", point: "doctors" },
  { tone: "ok", who: "T1 checks", iso: "Repeatable Read", watch: "Watch count 2 fly into T1 for Alice.", why: "2 doctors on call, so Alice's check says 'safe to leave'.", point: "T1" },
  { tone: "warn", who: "T2 checks", iso: "Repeatable Read", watch: "Watch count 2 ALSO fly into T2 for Bob!", why: "Neither committed yet, so Bob's check also says 'safe to leave'.", point: "T2" },
  { tone: "warn", who: "T1 commits", iso: "Repeatable Read", watch: "Watch Alice → no fly from T1 into Alice's row ONLY.", why: "Bob's row was untouched.", point: "doctors" },
  { tone: "bad", who: "T2 commits", iso: "Repeatable Read", watch: "Watch Bob → no fly into Bob's DIFFERENT row!", why: "No row overlapped, so even Repeatable Read sees zero conflict!", point: "doctors" },
  { tone: "bad", who: "Rule check", iso: "Fix: SERIALIZABLE", watch: "Look at BOTH red rows in doctors: 0 left on call!", why: "Different rows broke one shared rule — fix with SERIALIZABLE.", point: "doctors" },
];

export function AcidAnomaliesScene({
  at,
  chapters,
  onPick,
}: {
  at: number;
  chapters: [DatabaseLesson, DatabaseLesson];
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [viewMode, setViewMode] = useState<"step" | "all">("step");
  const [scope, setScope] = useState<"bug" | "all">("bug");
  const meta = useMemo(() => {
    const chCounts = chapters.map((ch) => (ch.scenarios ?? []).reduce((sum, sc) => sum + sc.frames.length, 0));
    const total = chCounts[0] + chCounts[1];
    const bugs: {
      chap: 0 | 1;
      title: string;
      firstIdx: number;
      frames: {
        label: string;
        globalIdx: number;
        sql: string;
        note: string;
        t1: string;
        dbName: string;
        dbVal: string;
        t2: string;
        bad: boolean;
      }[];
    }[] = [];
    const summarizeRows = (rows: { cells: (string | number | null)[] }[]) =>
      rows.length ? rows.map((r) => r.cells.filter((c) => c !== null && c !== undefined).join(" ")).join(" · ") : "idle";
    let cursor = 0;
    chapters.forEach((ch, ci) => {
      (ch.scenarios ?? []).forEach((sc) => {
        const frames = sc.frames.map((fr, fi) => {
          const t1 = fr.tables[0];
          const db = fr.tables[1];
          const t2 = fr.tables[2];
          return {
            label: fr.label,
            globalIdx: cursor + fi,
            sql: fr.sql,
            note: fr.note,
            t1: summarizeRows(t1?.rows ?? []),
            dbName: db?.name ?? "db",
            dbVal: summarizeRows(db?.rows ?? []),
            t2: summarizeRows(t2?.rows ?? []),
            bad: Boolean((t1?.wrong?.length ?? 0) + (db?.wrong?.length ?? 0) + (t2?.wrong?.length ?? 0) > 0),
          };
        });
        bugs.push({ chap: ci as 0 | 1, title: sc.title, firstIdx: cursor, frames });
        cursor += sc.frames.length;
      });
    });
    return { chCounts, total, bugs };
  }, [chapters]);

  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), meta.total - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const jumpTo = (i: number) => {
    setViewMode("step");
    pick(i);
  };

  const chap: 0 | 1 = idx < meta.chCounts[0] ? 0 : 1;
  const localPos = chap === 0 ? idx : idx - meta.chCounts[0];
  const chapBugs = meta.bugs.filter((b) => b.chap === chap);
  const activeBug = meta.bugs.find((b) => idx >= b.firstIdx && idx < b.firstIdx + b.frames.length) ?? meta.bugs[0];
  const cue = ANOM_CUES[idx] ?? ANOM_CUES[0];
  const activeDb = chapters[chap];
  const activeFrame = (() => {
    let rem = localPos;
    for (const sc of activeDb.scenarios ?? []) {
      if (rem < sc.frames.length) return sc.frames[rem];
      rem -= sc.frames.length;
    }
    return activeDb.scenarios?.[0].frames[0];
  })();

  const control: Reveal = {
    opened: firstIds(localPos + 1),
    setOpened: (ids) => pick((chap === 0 ? 0 : meta.chCounts[0]) + Math.max(0, ids.length - 1)),
  };

  return (
    <div className={s.wrap}>
      <div className={s.openStage}>
        {/* Top chapter tabs + view toggle + bug chips inside the clean white drafting-dot stage */}
        <div className={s.anomTop}>
          <div className={s.anomChapTabs} role="tablist" aria-label="Anomaly category">
            <button
              type="button"
              role="tab"
              aria-selected={chap === 0}
              aria-pressed={chap === 0}
              className={s.anomChapBtn}
              onClick={() => pick(0)}
            >
              1 · Read bugs ({chapters[0].scenarios?.length ?? 3})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={chap === 1}
              aria-pressed={chap === 1}
              data-tone="bad"
              className={s.anomChapBtn}
              onClick={() => pick(meta.chCounts[0])}
            >
              2 · Write bugs ({chapters[1].scenarios?.length ?? 2})
            </button>
          </div>
          <div className={s.anomRight}>
            <div className={s.modeToggle} role="group" aria-label="View mode">
              <button type="button" className={s.modeBtn} aria-pressed={viewMode === "step"} onClick={() => setViewMode("step")}>
                Step by step
              </button>
              <button type="button" className={s.modeBtn} aria-pressed={viewMode === "all"} onClick={() => setViewMode("all")}>
                See all steps
              </button>
            </div>
            <div className={s.pillGroup} role="group" aria-label="Choose concurrency bug">
              {chapBugs.map((b) => (
                <button
                  key={b.title}
                  type="button"
                  className={s.pill}
                  aria-pressed={activeBug.title === b.title}
                  onClick={() => pick(b.firstIdx)}
                >
                  {b.title === "Non-repeatable read" ? "Non-repeatable" : b.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Full-width big-picture context line */}
        <p className={s.anomGoalLine}>
          <b>Big picture:</b> Two users hit the exact same database at the same second. Watch the flying rows to spot all <b>5 classic bugs</b> (3 read bugs + 2 write bugs) — and the simple fix interviewers ask for.
        </p>

        {viewMode === "all" ? (
          <div className={s.storyBoard} role="region" aria-label="All anomaly steps at once">
            <div className={s.storyScopeRow}>
              <div className={s.pillGroup} role="group" aria-label="Storyboard filter">
                <button
                  type="button"
                  className={s.pill}
                  aria-pressed={scope === "bug"}
                  onClick={() => setScope("bug")}
                >
                  This bug: {activeBug.title} ({activeBug.frames.length})
                </button>
                <button
                  type="button"
                  className={s.pill}
                  aria-pressed={scope === "all"}
                  onClick={() => setScope("all")}
                >
                  All 5 bugs ({meta.total})
                </button>
              </div>
              <button type="button" className={s.storyJump} onClick={() => setViewMode("step")}>
                ← Back to live animation
              </button>
            </div>
            {(scope === "bug" ? [activeBug] : meta.bugs).map((bug) => (
              <div key={bug.title}>
                <div className={s.storyGroupHead}>
                  <span className={s.storyGroupBadge} data-tone={bug.chap === 1 ? "bad" : undefined}>
                    {bug.chap === 0 ? "Read bug" : "Write bug"}
                  </span>
                  <span>{bug.title} ({bug.frames.length} steps)</span>
                </div>
                <div className={s.storyBoard}>
                  {bug.frames.map((fr, fi) => {
                    const fc = ANOM_CUES[fr.globalIdx];
                    return (
                      <div
                        key={`${bug.title}-${fi}`}
                        className={s.storyItem}
                        data-tone={fc?.tone === "bad" ? "bad" : fc?.tone === "warn" ? "warn" : undefined}
                        data-active={idx === fr.globalIdx ? "true" : undefined}
                      >
                        <span className={s.storyNum}>{fi + 1}</span>
                        <div className={s.storyContent}>
                          <div className={s.storyHead}>
                            <b>{fr.label}</b>
                            <div className={s.storyPills}>
                              <span className={s.storyPill} data-owner="t1">T1: {fr.t1}</span>
                              <span className={s.storyPill} data-owner="db" data-bad={fr.bad ? "true" : undefined}>
                                {fr.dbName}: {fr.dbVal}
                              </span>
                              <span className={s.storyPill} data-owner="t2" data-bad={fc?.tone === "bad" ? "true" : undefined}>
                                T2: {fr.t2}
                              </span>
                            </div>
                          </div>
                          {fc && <p className={s.storyDesc}><b>Look for:</b> {fc.watch} <span>({fc.why})</span></p>}
                          <pre className={s.storySql}>{fr.sql}</pre>
                        </div>
                        <button type="button" className={s.storyJump} onClick={() => jumpTo(fr.globalIdx)}>
                          Play step →
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
        <>
        {/* Look-here-first spotlight so freshers immediately know what to notice and why it matters */}
        <div className={s.anomSpot} data-tone={cue.tone} role="note" aria-live="polite">
          <span className={s.anomSpotBadge}>Look here first</span>
          <div className={s.anomSpotBody}>
            <b>{cue.watch}</b>
            <span>Why it matters: {cue.why}</span>
          </div>
        </div>

        {/* Real PrepDB flying-row animation skinned in clean white + full-width highlighted SQL directly below */}
        <PrepDB
          key={chap}
          spec={activeDb}
          paused
          speed={1}
          control={control}
          appearance="white"
          hideControls
          sqlWho={cue.who}
          sqlTag={cue.iso}
          sqlTone={cue.tone}
          pointTable={cue.point}
          fitAll
          zoom={1.12}
        />
        </>
        )}
      </div>

      {/* Bottom frame stepper for the active bug + 1-line summary */}
      {viewMode === "step" && (
      <div className={s.footerBar}>
        <div className={s.anomFrameNav} role="group" aria-label={`${activeBug.title} frames`}>
          {activeBug.frames.map((fr, fi) => {
            const fc = ANOM_CUES[fr.globalIdx];
            return (
              <button
                key={`${activeBug.title}-${fi}`}
                type="button"
                className={s.anomStepDot}
                data-tone={fc?.tone === "bad" ? "bad" : undefined}
                aria-pressed={idx === fr.globalIdx}
                onClick={() => pick(fr.globalIdx)}
              >
                {fi + 1} · {fr.label}
              </button>
            );
          })}
        </div>
        {activeFrame && <div className={s.footerNote}>{activeFrame.note}</div>}
      </div>
      )}
    </div>
  );
}

/* ---------- 3. STEP 4: MVCC ROW VERSIONS + 4 ISOLATION LEVELS ---------- */

const MVCC_STEPS = [
  { id: "v1", label: "1 · Reader takes v1", note: "T1 opens a snapshot and reads price = ₹10 (v1). Think of it like saving a photo of the page!" },
  { id: "v2", label: "2 · Writer adds v2", note: "T2 updates price to ₹20. Instead of erasing v1, the DB writes a brand-new version card (v2) right next to it!" },
  { id: "noblock", label: "3 · Zero blocking!", note: "T1 keeps reading v1 (₹10) while T2 commits v2 (₹20). Readers NEVER wait for writers!" },
  { id: "ru", label: "4 · Read Uncommitted", note: "Cheapest & riskiest: allows ALL 5 bugs — even reading half-finished uncommitted edits (Dirty Read)!" },
  { id: "rc", label: "5 · Read Committed (PG)", note: "Postgres default! Stops Dirty Reads, but Row shift (non-repeatable), Phantom, Lost Update & Write Skew can still happen." },
  { id: "rr", label: "6 · Repeatable Read (MySQL)", note: "MySQL's default engine uses a snapshot so your reads never shift mid-TX. Write Skew can still slip past!" },
  { id: "ser", label: "7 · Serializable", note: "Strictest safety: stops ALL 5 bugs! Trade-off: slower throughput and callers must retry aborted transactions." },
] as const;

const LEVELS = [
  { id: "ru", name: "Read Uncommitted", dirty: false, nonrep: false, phantom: false, lost: false, skew: false },
  { id: "rc", name: "Read Committed (PG)", dirty: true, nonrep: false, phantom: false, lost: false, skew: false },
  { id: "rr", name: "Repeatable Read (MySQL)", dirty: true, nonrep: true, phantom: true, lost: true, skew: false },
  { id: "ser", name: "Serializable", dirty: true, nonrep: true, phantom: true, lost: true, skew: true },
] as const;

export function AcidMvccScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), MVCC_STEPS.length - 1);
  const st = MVCC_STEPS[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const showMvcc = idx <= 2;
  const activeLevelId = idx >= 3 ? LEVELS[idx - 3].id : null;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner} style={{ marginBottom: 0 }}>
        <span className={s.goalBadge}>Big picture</span>
        <div className={s.goalBody}>
          <b>How databases keep readers fast without freezing writers (MVCC) — and how the 4 isolation levels trade bug safety vs speed.</b>
        </div>
      </div>

      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="MVCC and Isolation level step">
          {MVCC_STEPS.map((item, i) => (
            <button key={item.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className={s.openStage}>
        {showMvcc ? (
          <svg className={s.svg} viewBox="0 0 760 220" role="img" aria-label="MVCC row versions diagram showing Reader T1 reading v1 while Writer T2 appends v2 with zero blocking">
            <defs>
              <path id="mv-r" d="M 196 72 L 326 72" />
              <path id="mv-w" d="M 196 156 L 326 156" />
            </defs>
            <use href="#mv-r" stroke="#2f4f9a" strokeWidth="2.8" className={s.wireFlow} />
            {idx >= 1 && <use href="#mv-w" stroke="#3d6b26" strokeWidth="2.8" className={s.wireFlow} />}
            <circle r="6" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#mv-r" /></animateMotion></circle>
            {idx >= 1 && <circle r="6" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.6s" begin="-0.5s" repeatCount="indefinite"><mpath href="#mv-w" /></animateMotion></circle>}

            <SvgCard3D x={20} y={40} w={176} h={64} topFill="#dfebf9" lipFill="#a9c2e6" icon="snapshot" iconSize={34} title="Reader (T1)" titleColor="#1e3568" titleSize={12.5} sub="snapshot @ start" subColor="#2f4f9a" subSize={9.6} />
            <SvgCard3D x={20} y={124} w={176} h={64} topFill="#fee6cc" lipFill="#e4ae7c" icon="buyer" iconSize={34} title="Writer (T2)" titleColor="#7a3b0e" titleSize={12.5} sub={idx >= 1 ? "writes new row" : "idle"} subColor="#9a4f17" subSize={9.6} />

            {/* Version v1 */}
            <SvgCard3D x={326} y={38} w={218} h={68} topFill="#dfebf9" lipFill="#a9c2e6" icon="snapshot" iconSize={34} title="Row v1 · ₹10" titleColor="#1e3568" titleSize={13} sub="created by tx #10" subColor="#2f4f9a" subSize={9.6} extra="kept for Reader T1 ✓" />
            {/* Version v2 */}
            <SvgCard3D
              x={326}
              y={122}
              w={218}
              h={68}
              topFill={idx >= 1 ? "#cfe5b8" : "#f2efe9"}
              lipFill={idx >= 1 ? "#9ac27b" : "#d8d1c6"}
              dashed={idx === 0}
              dim={idx === 0}
              icon="ledger"
              iconSize={34}
              title={idx >= 1 ? "Row v2 · ₹20" : "Row v2 (none yet)"}
              titleColor={idx >= 1 ? "#244019" : "#8b8176"}
              titleSize={13}
              sub={idx === 2 ? "COMMITTED ✓" : idx === 1 ? "new copy (no overwrite!)" : "waiting for T2"}
              subColor={idx >= 1 ? "#3d6b26" : "#8b8176"}
              subSize={9.6}
            />

            <rect x="572" y="64" width="168" height="92" rx="14" fill="#f5fbf0" stroke="#3d6b26" strokeWidth="2" />
            <text x="656" y="96" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">MVCC Result</text>
            <text x="656" y="116" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#3d6b26">
              {idx === 0 ? "T1 sees v1 (₹10)" : idx === 1 ? "v1 untouched!" : "0 waits! Both win ✓"}
            </text>
            <text x="656" y="136" textAnchor="middle" fontSize="9.2" fill="#4f473f">old versions cleaned later</text>

            {/* Dynamic SVG anchor */}
            <rect data-point-now="" x={idx === 1 ? "435" : "544"} y={idx === 1 ? "194" : "72"} width="2" height="2" fill="transparent" />
          </svg>
        ) : (
          <div style={{ overflowX: "auto" }} data-point-now="">
            <table className={s.matrixTable} aria-label="Isolation levels versus concurrency bugs">
              <thead>
                <tr>
                  <th>Isolation level</th>
                  <th>Dirty read</th>
                  <th>Row shift</th>
                  <th>Phantom</th>
                  <th>Lost update</th>
                  <th>Write skew</th>
                </tr>
              </thead>
              <tbody>
                {LEVELS.map((lv) => (
                  <tr key={lv.id} className={s.matrixRow} data-active={activeLevelId === lv.id}>
                    <td>{lv.name}</td>
                    <td><span className={lv.dirty ? s.badgeOk : s.badgeBad}>{lv.dirty ? "BLOCKED ✓" : "SURVIVES"}</span></td>
                    <td><span className={lv.nonrep ? s.badgeOk : s.badgeBad}>{lv.nonrep ? "BLOCKED ✓" : "SURVIVES"}</span></td>
                    <td><span className={lv.phantom ? s.badgeOk : s.badgeBad}>{lv.phantom ? "BLOCKED ✓" : "SURVIVES"}</span></td>
                    <td><span className={lv.lost ? s.badgeOk : s.badgeBad}>{lv.lost ? "BLOCKED ✓" : "SURVIVES"}</span></td>
                    <td><span className={lv.skew ? s.badgeOk : s.badgeBad}>{lv.skew ? "BLOCKED ✓" : "SURVIVES"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div style={{ marginTop: 8, padding: "7px 11px", borderRadius: 10, background: "#f7f5f0", border: "1.4px solid #e2d6c6", fontSize: 12, fontWeight: 600 }}>
          {st.note}
        </div>
      </div>

      <div className={s.detailCard}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{showMvcc ? "MVCC (Multi-Version Concurrency) — Rule of thumb" : "Isolation Levels — Rule of thumb"}</span>
          <span className={s.detailPill} data-tone="mvcc">{showMvcc ? "Readers Never Block" : "Pay Only For Safety Needed"}</span>
        </div>
        <div className={s.pointerGrid}>
          <div className={s.pointerItem}><small>Everyday Analogy</small><span>{showMvcc ? "Google Docs version history — readers see v1 while editors save v2." : "4 door-lock strengths: open latch → locked room → vault."}</span></div>
          <div className={s.pointerItem}><small>Default in Postgres</small><span>Read Committed (stops Dirty Reads only — watch Lost Updates!).</span></div>
          <div className={s.pointerItem}><small>Default in MySQL</small><span>Repeatable Read (MySQL&apos;s default engine keeps one snapshot per transaction).</span></div>
          <div className={s.pointerItem}><small>Garbage Cleanup</small><span>Old MVCC rows are cleaned by VACUUM (background cleanup) once no reader needs them.</span></div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 4. STEP 5: BESPOKE 3D CHOOSE SCENE FOR ACID ---------- */

const ACID_CHOOSE = [
  {
    id: "ticket",
    num: "Case 1",
    icon: "vault" as const,
    title: "Last ticket sold twice",
    bestFit: "Atomic UPDATE",
    plainWhy: "Instead of reading stock=1 in app code and writing 0 later, let Postgres check & subtract in ONE atomic line: UPDATE seats SET qty = qty - 1 WHERE qty > 0!",
    switchWhen: "If you need multi-row checks first, use SELECT … FOR UPDATE or a version column (check row version before saving).",
    chain: ["T1 & T2 click Buy", "1 Atomic SQL", "T1 gets ticket · T2 sold out ✓"],
  },
  {
    id: "report",
    num: "Case 2",
    icon: "snapshot" as const,
    title: "Report while writes run",
    bestFit: "MVCC Snapshot",
    plainWhy: "Finance wants a consistent end-of-day sum without pausing checkout. REPEATABLE READ gives the report a frozen photo (v1) while live orders keep writing v2!",
    switchWhen: "If reports take minutes, send them to a read replica (read-only DB copy) so primary stays fast.",
    chain: ["Report starts", "Reads frozen v1", "Live orders write v2 ✓"],
  },
  {
    id: "doctor",
    num: "Case 3",
    icon: "ledger" as const,
    title: "≥ 1 doctor on call",
    bestFit: "SERIALIZABLE / Lock",
    plainWhy: "Alice updates her row; Bob updates his row — no row overlaps! Only SERIALIZABLE (or locking the shift row FOR UPDATE) catches Write Skew so 0 doctors never happens.",
    switchWhen: "Always add retry logic in app code when SERIALIZABLE aborts one competing TX.",
    chain: ["Alice & Bob leave", "DB detects skew", "1 succeeds · 1 retries ✓"],
  },
  {
    id: "saga",
    num: "Case 4",
    icon: "wal" as const,
    title: "Money across 2 services",
    bestFit: "Saga + Outbox",
    plainWhy: "Orders DB and Payments DB are separate computers. Blocking both with 2PC (two-phase commit locks) hurts uptime — instead commit Step 1, write an Outbox ('to-send' table in same TX), and undo if Step 2 fails!",
    switchWhen: "If both tables actually live in ONE Postgres DB, keep it simple: 1 local transaction!",
    chain: ["Orders DB commits", "Outbox → Event", "Undo step if Payment fails ✓"],
  },
] as const;

export function AcidChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ACID_CHOOSE.length - 1);
  const ch = ACID_CHOOSE[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner} style={{ marginBottom: 0 }}>
        <span className={s.goalBadge}>End goal</span>
        <div className={s.goalBody}>
          <b>Don&apos;t default to the slowest safety lock — match each real-world bug to the cheapest safe fix!</b>
        </div>
      </div>

      <div className={s.chooseGrid} role="group" aria-label="Choose a transaction scenario">
        {ACID_CHOOSE.map((c, i) => (
          <button
            key={c.id}
            type="button"
            className={s.chooseCard}
            data-active={idx === i}
            data-point-now={idx === i ? "" : undefined}
            data-point-under={idx === i ? "" : undefined}
            onClick={() => pick(i)}
          >
            <div className={s.chooseTop}>
              <Icon3D name={c.icon} size={28} medallion />
              <span className={s.chooseNum}>{c.num}</span>
            </div>
            <div className={s.chooseTitle}>{c.title}</div>
            <div className={s.chooseFit}>→ {c.bestFit}</div>
          </button>
        ))}
      </div>

      <div className={s.openStage}>
        <div className={s.journeyStrip}>
          <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#8b8176", marginRight: 2 }}>Winner:</span>
          {ch.chain.map((step, si) => (
            <span key={step} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span className={s.journeyChip} data-state={si === ch.chain.length - 1 ? "active" : "done"}>{step}</span>
              {si < ch.chain.length - 1 && <span className={s.journeyArrow} aria-hidden>→</span>}
            </span>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 760 166" role="img" aria-label={`Winning architecture diagram for ${ch.title}`}>
          <defs>
            <path id="ac-ch-1" d="M 192 84 L 284 84" />
            <path id="ac-ch-2" d="M 476 84 L 552 84" />
          </defs>
          <use href="#ac-ch-1" stroke="#3d6b26" strokeWidth="2.8" className={s.wireFlow} />
          <use href="#ac-ch-2" stroke="#3d6b26" strokeWidth="2.8" className={s.wireFlow} />
          <circle r="6" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#ac-ch-1" /></animateMotion></circle>
          <circle r="6" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.6s" begin="-0.6s" repeatCount="indefinite"><mpath href="#ac-ch-2" /></animateMotion></circle>

          {ch.id === "ticket" && (
            <>
              <SvgCard3D x={18} y={48} w={174} h={72} topFill="#fee6cc" lipFill="#e4ae7c" icon="buyer" iconSize={34} title="T1 & T2 Buy" titleColor="#7a3b0e" titleSize={12.2} sub="same instant!" />
              <SvgCard3D x={284} y={42} w={192} h={84} topFill="#fff3d6" lipFill="#e4be6c" icon="vault" iconSize={38} title="Atomic UPDATE" titleColor="#6b4910" titleSize={12.2} sub="WHERE qty > 0" extra="1 row lock" />
              <SvgCard3D x={552} y={48} w={190} h={72} topFill="#e2f2d7" lipFill="#aacf94" icon="ledger" iconSize={34} title="T1 Wins · 0 Left" titleColor="#244019" titleSize={12} sub="T2 gets Sold Out ✓" subColor="#3d6b26" />
            </>
          )}
          {ch.id === "report" && (
            <>
              <SvgCard3D x={18} y={48} w={174} h={72} topFill="#dfebf9" lipFill="#a9c2e6" icon="snapshot" iconSize={34} title="Report TX" titleColor="#1e3568" titleSize={12.2} sub="REPEATABLE READ" />
              <SvgCard3D x={284} y={42} w={192} h={84} topFill="#dfebf9" lipFill="#a9c2e6" icon="snapshot" iconSize={38} title="MVCC Photo (v1)" titleColor="#1e3568" titleSize={12.2} sub="frozen view" extra="writes go to v2" />
              <SvgCard3D x={552} y={48} w={190} h={72} topFill="#e2f2d7" lipFill="#aacf94" icon="ledger" iconSize={34} title="Exact Sum ✓" titleColor="#244019" titleSize={12.2} sub="0 blocking!" subColor="#3d6b26" />
            </>
          )}
          {ch.id === "doctor" && (
            <>
              <SvgCard3D x={18} y={48} w={174} h={72} topFill="#fee6cc" lipFill="#e4ae7c" icon="buyer" iconSize={34} title="Alice & Bob" titleColor="#7a3b0e" titleSize={12.2} sub="different rows!" />
              <SvgCard3D x={284} y={42} w={192} h={84} topFill="#f2eaf9" lipFill="#c3afe4" icon="vault" iconSize={38} title="SERIALIZABLE" titleColor="#5b3b96" titleSize={12.2} sub="catches Write Skew" extra="or lock shift row" />
              <SvgCard3D x={552} y={48} w={190} h={72} topFill="#e2f2d7" lipFill="#aacf94" icon="ledger" iconSize={34} title="1 Stays On Call" titleColor="#244019" titleSize={12} sub="Rule Protected ✓" subColor="#3d6b26" />
            </>
          )}
          {ch.id === "saga" && (
            <>
              <SvgCard3D x={18} y={48} w={174} h={72} topFill="#e2f2d7" lipFill="#aacf94" icon="ledger" iconSize={34} title="Orders DB" titleColor="#244019" titleSize={12.2} sub="commit local TX" />
              <SvgCard3D x={284} y={42} w={192} h={84} topFill="#f2eaf9" lipFill="#c3afe4" icon="wal" iconSize={38} title="Outbox + Event" titleColor="#5b3b96" titleSize={12.2} sub="reliable delivery" extra="no blocking 2PC" />
              <SvgCard3D x={552} y={48} w={190} h={72} topFill="#fff3d6" lipFill="#e4be6c" icon="vault" iconSize={34} title="Undo if Failed" titleColor="#6b4910" titleSize={12} sub="Saga compensation ✓" subColor="#3d6b26" />
            </>
          )}
        </svg>

        <div className={s.chooseVerdict}>
          <div className={s.verdictBox} data-tone="good"><small>Why pick {ch.bestFit}?</small>{ch.plainWhy}</div>
          <div className={s.verdictBox} data-tone="warn"><small>When to switch later</small>{ch.switchWhen}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 5. STEP 6: INTERACTIVE INTERVIEW WHITEBOARD (1-to-1 synced + dynamic anchors) ---------- */

type AcidWbMode = "full" | "crash" | "double" | "skew" | "saga";

const ACID_WB_MODES: { id: AcidWbMode; label: string; tone?: "bad" | "warn"; say: string }[] = [
  {
    id: "full",
    label: "Full flow",
    say: "Start on the left: “T1/T2 send BEGIN…COMMIT (①). DB enforces rules & checks locks (②), MVCC keeps snapshots so readers never wait (③), and WAL is saved to disk first before replying OK (④).”",
  },
  {
    id: "crash",
    label: "Q1 · Crash safe",
    tone: "warn",
    say: "Point at WAL Disk Log: “Before saying COMMIT OK, the DB writes changes to the WAL disk log (saved to disk first). After a power cut, WAL replays finished transfers and the Undo log erases half-done ones!”",
  },
  {
    id: "double",
    label: "Q2 · Double-spend",
    tone: "bad",
    say: "Point at T1 & T2 → Accounts DB: “Postgres defaults to Read Committed — it stops Dirty Reads, NOT double-spend! Fix flash sales 3 ways: atomic UPDATE … WHERE qty > 0, SELECT … FOR UPDATE, or a version column.”",
  },
  {
    id: "skew",
    label: "Q3 · Write skew",
    tone: "bad",
    say: "Point at Accounts DB → MVCC: “Two users edit different rows so no row lock collides! Even Repeatable Read misses Write Skew — use SERIALIZABLE and retry error 40001 in app code (or lock a shared parent row).”",
  },
  {
    id: "saga",
    label: "Q4 · Cross-service",
    tone: "warn",
    say: "Point at Saga + Outbox: “Across two separate databases, skip slow 2PC locks. Commit local TX + write an Outbox ('to-send' row in same TX), publish the event, and run a Saga undo step if step 2 fails!”",
  },
];

const ACID_FOLLOWUPS: { mode: AcidWbMode; tag: string; q: string; a: string }[] = [
  {
    mode: "crash",
    tag: "Q1 · Crash safe",
    q: "How does a database stay safe if power cuts right after COMMIT?",
    a: "Before replying OK, the DB saves changes to the WAL disk log first (Durability). On restart, it replays committed entries and uses the Undo log to erase unfinished transactions (Atomicity).",
  },
  {
    mode: "double",
    tag: "Q2 · Double-spend",
    q: "How do you stop two buyers from grabbing the last flash-sale item?",
    a: "Default Read Committed won't stop it! Pick the cheapest of 3 fixes: (1) Atomic UPDATE … WHERE qty > 0, (2) SELECT … FOR UPDATE row lock, or (3) Optimistic version column check.",
  },
  {
    mode: "skew",
    tag: "Q3 · Write skew",
    q: "Two doctors both go off-call on separate rows — how do you stop Write Skew?",
    a: "Even Repeatable Read misses Write Skew because no row overlaps! Use SERIALIZABLE isolation and catch/retry error 40001 in app code (or lock a shared shift row FOR UPDATE).",
  },
  {
    mode: "saga",
    tag: "Q4 · Cross-service",
    q: "How do you keep Orders DB and Payments DB consistent without 2PC?",
    a: "Don't lock both DBs together with slow 2PC. Commit Orders + an Outbox ('to-send' row in same TX) locally, publish the event to Payments, and run a compensating undo step (Saga) if payment fails.",
  },
];

const ACID_PITCH =
  "A transaction wraps multiple database steps into one all-or-nothing promise called ACID: Atomicity rolls everything back on a crash, Consistency enforces rules like balance >= 0, Isolation prevents overlapping users from colliding, and Durability saves changes to a Write-Ahead Log (WAL) on disk first before replying OK. Under the hood, databases use MVCC—keeping old row versions (v1) alongside new ones (v2)—so readers never block writers. In interviews I always point out that Postgres defaults to Read Committed, which still allows double-spend and Write Skew—so for flash sales or wallets I use an atomic conditional UPDATE, FOR UPDATE, or version column, for Write Skew I use SERIALIZABLE with 40001 retries, and across two separate services I use a Saga with an Outbox ('to-send' row in same TX) instead of slow two-phase locks.";

export function AcidInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const modeIdx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ACID_WB_MODES.length - 1);
  const mode: AcidWbMode = ACID_WB_MODES[modeIdx].id;
  const meta = ACID_WB_MODES[modeIdx];

  const selectMode = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const isFull = mode === "full";
  const isCrash = mode === "crash";
  const isDouble = mode === "double";
  const isSkew = mode === "skew";
  const isSaga = mode === "saga";

  return (
    <div className={s.wrap}>
      <div className={s.openStage}>
        <div className={s.wbHeader}>
          <span className={s.wbLabel}>
            Interview Whiteboard — click a question to spotlight it
          </span>
          <div className={s.wbTabs} role="group" aria-label="Spotlight ACID interview question">
            {ACID_WB_MODES.map((m, mi) => (
              <button key={m.id} type="button" className={s.wbTab} data-tone={m.tone} aria-pressed={mode === m.id} onClick={() => selectMode(mi)}>
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <svg className={s.svg} viewBox="0 0 760 320" role="img" aria-label="Interactive ACID interview whiteboard linking Clients T1 and T2, Accounts DB, MVCC Versions, WAL Disk Log, and Saga/Outbox">
          <defs>
            <path id="awb-c-db" d="M 164 148 L 284 148" />
            <path id="awb-db-mv" d="M 404 114 C 446 72, 488 64, 536 62" />
            <path id="awb-db-wal" d="M 404 182 C 446 226, 488 238, 536 240" />
            <path id="awb-db-saga" d="M 432 148 L 536 148" />
          </defs>
          <path d="M 48 152 L 380 20 L 712 152 L 380 296 Z" fill="rgba(247,245,240,0.6)" stroke="#e6dfd3" strokeWidth="1.2" strokeDasharray="4 6" />

          <use href="#awb-c-db" stroke={isDouble ? "#a8402f" : "#d07b3a"} strokeWidth={isDouble ? 3.2 : 2.5} opacity={isFull || isDouble ? 1 : 0.3} className={isFull || isDouble ? s.wireFlow : undefined} />
          <use href="#awb-db-mv" fill="none" stroke={isSkew ? "#a8402f" : "#2f4f9a"} strokeWidth={isSkew ? 3.2 : 2.3} opacity={isFull || isSkew ? 1 : 0.25} className={isFull || isSkew ? s.wireFlow : undefined} />
          <use href="#awb-db-wal" fill="none" stroke="#5b3b96" strokeWidth={isCrash ? 3.2 : isFull ? 2.5 : 2} opacity={isFull || isCrash ? 1 : 0.25} className={isFull || isCrash ? s.wireFlow : undefined} />
          <use href="#awb-db-saga" stroke={isSaga ? "#3d6b26" : "#cdbfab"} strokeWidth={isSaga ? 3.2 : 2} opacity={isFull || isSaga ? 1 : 0.28} className={isSaga ? s.wireFlow : undefined} strokeDasharray={isSaga ? undefined : "4 5"} />

          {(isFull || isDouble) && <circle r="6" fill={isDouble ? "#e87a6a" : "#f2b27e"} stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#awb-c-db" /></animateMotion></circle>}
          {(isFull || isSkew) && <circle r="5.8" fill={isSkew ? "#e87a6a" : "#5c86d6"} stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.7s" begin="-0.5s" repeatCount="indefinite"><mpath href="#awb-db-mv" /></animateMotion></circle>}
          {(isFull || isCrash) && <circle r="5.8" fill="#d3c3f0" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.6s" begin="-0.7s" repeatCount="indefinite"><mpath href="#awb-db-wal" /></animateMotion></circle>}
          {isSaga && <circle r="6.2" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.5s" repeatCount="indefinite"><mpath href="#awb-db-saga" /></animateMotion></circle>}

          <SvgCard3D x={20} y={114} w={144} h={68} topFill="#fee6cc" lipFill="#e4ae7c" icon="buyer" iconSize={32} title="T1 & T2" titleColor="#7a3b0e" titleSize={12} sub={isDouble ? "flash-sale race!" : "BEGIN…COMMIT"} subColor={isDouble ? "#a8402f" : "#9a4f17"} subSize={9} dim={isCrash || isSkew || isSaga} />
          <SvgCard3D x={284} y={110} w={148} h={76} topFill={isDouble || isSkew ? "#fce0dc" : "#e2f2d7"} lipFill={isDouble || isSkew ? "#e49e93" : "#aacf94"} stroke={isDouble || isSkew ? "#a8402f" : "#2a2622"} icon="ledger" iconSize={34} title="Accounts DB" titleColor={isDouble || isSkew ? "#7c271b" : "#244019"} titleSize={12} sub={isSkew ? "split-row clash!" : isDouble ? "PG Read Commit!" : "ACID rules + locks"} subColor={isDouble || isSkew ? "#a8402f" : "#3d6b26"} subSize={8.8} />
          <SvgCard3D x={536} y={26} w={196} h={66} topFill="#dfebf9" lipFill="#a9c2e6" icon="snapshot" iconSize={32} title="MVCC Versions" titleColor="#1e3568" titleSize={11.8} sub={isSkew ? "snapshot misses skew!" : "v1 (read) · v2 (write)"} subColor={isSkew ? "#a8402f" : "#2f4f9a"} subSize={9.2} dim={isCrash || isDouble || isSaga} />
          <SvgCard3D x={536} y={116} w={196} h={66} topFill={isSaga ? "#cfe5b8" : "#fff3d6"} lipFill={isSaga ? "#9ac27b" : "#e4be6c"} stroke={isSaga ? "#3d6b26" : "#2a2622"} icon="vault" iconSize={32} title="Saga + Outbox" titleColor={isSaga ? "#244019" : "#6b4910"} titleSize={11.8} sub={isSaga ? "'to-send' row in same TX ✓" : "across 2 services"} subColor={isSaga ? "#3d6b26" : "#8f6216"} subSize={8.8} dim={isCrash || isDouble || isSkew} />
          <SvgCard3D x={536} y={208} w={196} h={66} topFill={isCrash ? "#e6d8fb" : "#f2eaf9"} lipFill={isCrash ? "#b596e6" : "#c3afe4"} stroke={isCrash ? "#5b3b96" : "#2a2622"} icon="wal" iconSize={32} title="WAL Disk Log" titleColor="#5b3b96" titleSize={11.8} sub="saved to disk first ✓" subColor="#5b3b96" subSize={9.2} dim={isDouble || isSkew || isSaga} />

          {/* Numbered badges on Full flow */}
          {isFull && (
            <>
              <g transform="translate(222, 134)"><circle r="11" fill="#fee6cc" stroke="#2a2622" strokeWidth="1.6" /><text y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7a3b0e">1</text></g>
              <g transform="translate(358, 96)"><circle r="11" fill="#cfe5b8" stroke="#2a2622" strokeWidth="1.6" /><text y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">2</text></g>
              <g transform="translate(476, 68)"><circle r="11" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.6" /><text y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">3</text></g>
              <g transform="translate(476, 232)"><circle r="11" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.6" /><text y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#5b3b96">4</text></g>
            </>
          )}
          {isDouble && (
            <g transform="translate(358, 224)"><rect x="-148" y="-11" width="296" height="22" rx="11" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.6" /><text y="3.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#7c271b">Fix: Atomic UPDATE · FOR UPDATE · Version col</text></g>
          )}
          {isSkew && (
            <g transform="translate(358, 224)"><rect x="-148" y="-11" width="296" height="22" rx="11" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.6" /><text y="3.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#7c271b">Fix: SERIALIZABLE + retry 40001 (or lock row)</text></g>
          )}
          {isCrash && (
            <g transform="translate(358, 224)"><rect x="-130" y="-11" width="260" height="22" rx="11" fill="#f2eaf9" stroke="#5b3b96" strokeWidth="1.6" /><text y="3.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#5b3b96">WAL replays committed · Undo erases half-done</text></g>
          )}

          {/* 5 UNIQUE dynamic anchors (dx = 0) moving to the exact explained component on every tab */}
          {isFull && <rect data-point-now="" x="634" y="24" width="2" height="2" fill="transparent" />}
          {isCrash && <rect data-point-now="" x="734" y="241" width="2" height="2" fill="transparent" />}
          {isDouble && <rect data-point-now="" x="92" y="190" width="2" height="2" fill="transparent" />}
          {isSkew && <rect data-point-now="" x="358" y="106" width="2" height="2" fill="transparent" />}
          {isSaga && <rect data-point-now="" x="734" y="149" width="2" height="2" fill="transparent" />}
        </svg>

        <div className={s.wbSayBar} data-tone={meta.tone}>
          <b>Say while pointing:</b> {meta.say}
        </div>
      </div>

      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase", color: "#6f665c", marginTop: 2 }}>
        Tap any interview question to see the answer &amp; highlight it on the whiteboard
      </div>
      <div className={s.qaGrid}>
        {ACID_FOLLOWUPS.map((f, i) => {
          const isActive = mode === f.mode;
          const isRevealed = isActive || i + 1 <= modeIdx;
          return (
            <button key={f.q} type="button" className={s.qaCard} data-active={isActive} onClick={() => selectMode(i + 1)}>
              <span className={s.qaTag}>{f.tag}</span>
              <span className={s.qaQ}>{f.q}</span>
              {isRevealed ? <span className={s.qaA}>{f.a}</span> : <span className={s.qaHint}>Tap to reveal &amp; spotlight diagram</span>}
            </button>
          );
        })}
      </div>

      <div className={s.intPitch}>
        <div className={s.intPitchHead}>
          <span className={s.intPitchLabel}>Say this out loud in 30 seconds (fresher-friendly)</span>
          <button
            type="button"
            className={s.copyBtn}
            onClick={() => {
              try {
                navigator.clipboard?.writeText(ACID_PITCH);
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              } catch {
                // ignore
              }
            }}
          >
            {copied ? "Copied!" : "Copy answer"}
          </button>
        </div>
        <p className={s.intPitchText}>“{ACID_PITCH}”</p>
        <div className={s.kwRow}>
          {["all-or-nothing (A)", "WAL saved to disk (D)", "MVCC snapshots", "atomic UPDATE / FOR UPDATE", "SERIALIZABLE + 40001", "Saga + Outbox"].map((kw) => (
            <span key={kw} className={s.kwPill}>{kw}</span>
          ))}
        </div>
      </div>

      <div className={s.storyGrid}>
        <div className={s.storyCard} data-step="1"><span className={s.storyBadge}>Step 1 · Promise</span><b>Explain A-C-I-D</b><span>All-or-nothing, valid rules, no user collisions, saved safely on disk.</span></div>
        <div className={s.storyCard} data-step="2"><span className={s.storyBadge}>Step 2 · Reality</span><b>MVCC &amp; PG default</b><span>Readers read v1 while writers add v2. Default Read Committed still misses Lost Updates!</span></div>
        <div className={s.storyCard} data-step="3"><span className={s.storyBadge}>Step 3 · Pick the fix</span><b>Cheapest safe tool</b><span>Atomic UPDATE for counters, FOR UPDATE for invariants, Saga across 2 services.</span></div>
      </div>

      <div className={s.signalGrid}>
        <div className={`${s.signalBox} ${s.signalGood}`}>
          <h4>Say this (easy wins)</h4>
          <ul>
            <li>“Postgres defaults to Read Committed — it stops Dirty Reads, NOT Lost Updates.”</li>
            <li>“MVCC keeps row v1 for readers and v2 for writers so reads don't block writes.”</li>
            <li>“Across two separate DBs, use Saga + Outbox instead of slow two-phase locks.”</li>
          </ul>
        </div>
        <div className={`${s.signalBox} ${s.signalBad}`}>
          <h4>Avoid this (common traps)</h4>
          <ul>
            <li>Saying “just wrap it in BEGIN…COMMIT” without checking isolation level!</li>
            <li>Assuming Serializable is free (it adds aborts and requires app retries).</li>
            <li>Proposing distributed 2PC locks between microservices for ordinary orders.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
