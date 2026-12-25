"use client";

/*
 * Bespoke white-stage visual scenes for B-Trees vs LSM-Trees (storage-engines-lsm-trees):
 *   1. LsmPillarsScene   (Step 1, moments: 2) — B-Tree vs LSM-Tree side-by-side + dynamic At a glance 4-pointer card + mini SVG
 *   2. LsmBtreeScene     (Step 2, moments: 7) — Balanced 3-level page tree, read path, in-place write, page split, WAL safety, B-Tree DBs
 *   3. LsmEngineScene    (Step 3, moments: 8) — WAL + MemTable, sequential flush, SSTable levels, compaction, Bloom read, tombstone, LSM DBs
 *   4. LsmTradeoffsScene (Step 4, moments: 4) — 2x2 Next-synced spotlight grid (Write/Read/Space Amplification + Real DB Matrix)
 *   5. LsmChooseScene    (Step 5, moments: 4) — 4 real-world workloads + animated winning storage engine lane
 *   6. LsmInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch + Q&A cards
 */

import { useState } from "react";
import s from "./LsmScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO STORAGE ENGINES OVERVIEW: B-TREE vs LSM-TREE (moments: 2)
 * ========================================================================== */

const LSM_PILLARS = [
  {
    id: "client" as const,
    title: "1 · B-Tree",
    icon: "/icons/lsm/btree-pages.jpg",
    badge: "1 of 2",
    meta: "Update-in-place balanced tree of fixed 4–16 KB (Kilobyte) pages — built for predictable fast reads",
    heading: "B-Tree (Balanced Tree) — At a glance",
    tag: "Read-First · In-Place Pages",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A printed encyclopedia with fixed numbered pages: finding a word takes 3 page flips, but squeezing a new paragraph onto a full page forces splitting it.",
      },
      {
        label: "How reads work",
        text: "Follow 3–4 pointers from Root → Internal → Leaf page in O(log N) steps — every key lives in one exact spot.",
      },
      {
        label: "How writes work",
        text: "Log to WAL (Write-Ahead Log), then overwrite the matching 4–16 KB (Kilobyte) disk page in place (random disk I/O — Input/Output).",
      },
      {
        label: "Real DB (Database) engines",
        text: "PostgreSQL, MySQL InnoDB, Oracle, SQL Server, SQLite, and MongoDB WiredTiger default to B-Trees.",
      },
    ],
    pro: "Predictable low-latency point lookups, fast range scans, and simple row-level locks for OLTP (Online Transaction Processing).",
    con: "Heavy random writes trigger scattered disk I/O (Input/Output) and expensive page splits across the tree.",
  },
  {
    id: "db" as const,
    title: "2 · LSM-Tree",
    icon: "/icons/lsm/lsm-layers.jpg",
    badge: "2 of 2",
    meta: "Append-only RAM (Random Access Memory) buffer flushed sequentially into sorted immutable disk layers",
    heading: "LSM-Tree (Log-Structured Merge-Tree) — At a glance",
    tag: "Write-First · Append & Compact",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Jotting incoming orders onto a fast notepad (MemTable), stapling full sheets into neat sorted binders (SSTables), and merging old binders at night.",
      },
      {
        label: "How writes work",
        text: "Append sequentially to WAL (Write-Ahead Log) + insert into sorted RAM (Random Access Memory) MemTable — zero random disk seeks!",
      },
      {
        label: "How reads work",
        text: "Check MemTable first, then L0 → L1 → L2 SSTables (Sorted String Tables) using Bloom Filters to skip files that lack the key.",
      },
      {
        label: "Real DB (Database) engines",
        text: "RocksDB, Apache Cassandra, ScyllaDB, Apache HBase, Pebble (CockroachDB), and LevelDB run LSM-Trees.",
      },
    ],
    pro: "Turns random writes into sequential disk appends — absorbs 10x higher write throughput and compresses disk pages tightly.",
    con: "Background compaction competes for CPU and SSD (Solid-State Drive) I/O (Input/Output), and uncached reads may check multiple files.",
  },
] as const;

export function LsmPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LSM_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = LSM_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Compare the two dominant disk storage engines: B-Tree (Balanced Tree) in-place pages for fast predictable reads vs LSM-Tree (Log-Structured Merge-Tree) sequential append layers for massive write throughput.
        </span>
      </div>

      <div className={s.grid2}>
        {LSM_PILLARS.map((t, i) => {
          const active = idx === i;
          return (
            <button
              key={t.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{t.title}</b>
                <span className={s.shapeBadge} data-tone={t.id}>{t.badge}</span>
              </div>
              <img src={t.icon} alt={t.title} className={s.clayIcon} />
              <span className={s.shapeMeta}>{t.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={current.heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{current.heading}</span>
          <span className={s.detailPill} data-tone={current.id}>{current.tag}</span>
        </div>

        {/* High-level animated visual overview synced to the selected storage engine */}
        <div className={s.miniOverviewBox}>
          {idx === 0 ? (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="High-level B-Tree flow from Root page through Internal page to an in-place Leaf page update on disk"
            >
              {/* Wires */}
              <path d="M 150 59 L 216 59" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 356 59 L 424 34" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 356 59 L 424 84" stroke="#cdbfab" strokeWidth="1.6" strokeDasharray="4 3" fill="none" />

              {/* Animated dots BEFORE boxes */}
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1" className={s.motionDot}>
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 150 59 L 216 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1" className={s.motionDot}>
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 356 59 L 424 34" />
              </circle>

              {/* Root Page */}
              <rect x="16" y="24" width="134" height="70" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="53" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Root Page</text>
              <text x="83" y="71" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Keys: [100 | 500]</text>

              {/* Internal Page */}
              <rect x="216" y="24" width="140" height="70" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="286" y="53" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">Internal Page</text>
              <text x="286" y="71" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Branch: 100..499</text>

              {/* Active Leaf Page (In-place update) */}
              <rect x="424" y="10" width="240" height="46" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="438" y="29" fontSize="10.8" fontWeight="800" fill="#244019">Leaf Page #42 · Update In Place ✓</text>
              <text x="438" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Overwrite 16 KB page directly on disk</text>

              {/* Sibling Leaf Page */}
              <rect x="424" y="64" width="240" height="44" rx="11" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.4" />
              <text x="438" y="83" fontSize="10.4" fontWeight="800" fill="#5b534a">Leaf Page #43 · Sibling Range</text>
              <text x="438" y="98" fontSize="9" fontWeight="600" fill="#6f665c">Linked list pointer for fast range scans</text>
            </svg>
          ) : (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="High-level LSM-Tree flow from RAM MemTable sequential flush into immutable SSTable L0, L1, and L2 layers"
            >
              {/* Wires */}
              <path d="M 150 59 L 210 59" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 358 59 L 424 32" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 358 59 L 424 86" stroke="#b7852b" strokeWidth="2.0" strokeDasharray="5 4" fill="none" />

              {/* Animated dots BEFORE boxes */}
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1" className={s.motionDot}>
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 150 59 L 210 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1" className={s.motionDot}>
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 358 59 L 424 32" />
              </circle>
              <circle r="3.6" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1" className={s.motionDot}>
                <animateMotion dur="2.1s" repeatCount="indefinite" begin="-1.3s" path="M 358 59 L 424 86" />
              </circle>

              {/* Write + WAL */}
              <rect x="16" y="24" width="134" height="70" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="83" y="53" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">RAM MemTable</text>
              <text x="83" y="71" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">+ Sequential WAL</text>

              {/* Sequential Flush */}
              <rect x="210" y="24" width="148" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="284" y="53" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Sequential Flush</text>
              <text x="284" y="71" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Zero random seeks ✓</text>

              {/* L0 SSTables */}
              <rect x="424" y="10" width="240" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="438" y="29" fontSize="10.6" fontWeight="800" fill="#1e3568">SSTable L0 · Immutable Files</text>
              <text x="438" y="44" fontSize="9" fontWeight="700" fill="#4f473f">Sorted key-value runs written once</text>

              {/* L1 / L2 Compaction */}
              <rect x="424" y="64" width="240" height="44" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="438" y="83" fontSize="10.6" fontWeight="800" fill="#6b4910">SSTable L1 → L2 · Compacted</text>
              <text x="438" y="98" fontSize="9" fontWeight="700" fill="#5b534a">Background merge drops stale versions</text>
            </svg>
          )}
        </div>

        <div className={s.pointerGrid}>
          {current.pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Big win:</b> {current.pro}</div>
          <div className={s.conBox}><b>⚠ Watch out:</b> {current.con}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. STEP 2 — B-TREE ENGINE IN ACTION (moments: 7)
 * ========================================================================== */

const BTREE_STEPS = [
  {
    pill: "1 · What",
    state: "Balanced page tree",
    tone: "info" as const,
    note: "A B-Tree (Balanced Tree) stores keys in sorted, fixed-size 4–16 KB (Kilobyte) disk pages arranged in 3–4 shallow levels (Root → Internal → Leaf). Every leaf sits at the exact same depth, so lookups never degrade into slow scans.",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "2 · Why & Where",
    state: "Reads & OLTP apps",
    tone: "ok" as const,
    note: "B-Trees power 90%+ of relational OLTP (Online Transaction Processing) databases: Banking ledgers, User profiles, E-commerce orders, and Inventory tables where fast point lookups, range queries, and strict row locks matter most.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · Read Path",
    state: "3–4 page hops",
    tone: "info" as const,
    note: "Reading key 245 starts at the Root page (cached in RAM — Random Access Memory), jumps to Internal page [100..499], and lands directly on Leaf page #42. Even a 1-billion-row table takes only ~4 page hops!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · In-Place Write",
    state: "Random disk I/O",
    tone: "warn" as const,
    note: "Updating key 245 overwrites its exact 16 KB (Kilobyte) Leaf page on disk in place. Even if you change 20 bytes, the OS (Operating System) flushes the whole 16 KB page — causing scattered random disk I/O (Input/Output) under heavy writes.",
    anchor: { x: 430, y: 256 },
  },
  {
    pill: "5 · Page Split",
    state: "Leaf full → split 2",
    tone: "bad" as const,
    note: "When Leaf page #42 is 100% full and a new key arrives, the B-Tree splits it into two half-full pages (#42A and #42B) and promotes a divider key up to the Internal parent — rewriting 3 pages at once!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "6 · WAL Safety",
    state: "Crash recovery log",
    tone: "db" as const,
    note: "What if power dies halfway through a 3-page split? Before touching any tree page, the DB (Database) appends the change to a sequential WAL (Write-Ahead Log). On reboot, replaying the WAL restores a clean, uncorrupted tree.",
    anchor: { x: 145, y: 18 },
  },
  {
    pill: "7 · B-Tree DBs",
    state: "6 real engines",
    tone: "ok" as const,
    note: "Production B-Tree (and B+Tree) databases include PostgreSQL, MySQL InnoDB, Oracle Database, Microsoft SQL Server, SQLite, and MongoDB WiredTiger — the battle-tested standard for read-heavy and transactional workloads.",
    anchor: { x: 340, y: 18 },
  },
] as const;

export function LsmBtreeScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BTREE_STEPS.length - 1);
  const step = BTREE_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx === 0
      ? "B-Tree Anatomy: Fixed-Size 16 KB Pages"
      : idx === 1
        ? "Why & Where Teams Pick a B-Tree"
        : idx === 2
          ? "B-Tree Read Path: Root → Internal → Leaf"
          : idx === 3
            ? "In-Place Write: Random 16 KB Disk Overwrite"
            : idx === 4
              ? "Page Split: Full Leaf Overflows Upward"
              : idx === 5
                ? "WAL (Write-Ahead Log) Protects Partial Splits"
                : "Real-World B-Tree Databases";

  const stageBadgeTone =
    idx === 0 || idx === 2
      ? "client"
      : idx === 1 || idx === 6
        ? "server"
        : idx === 3
          ? "warn"
          : idx === 4
            ? "bad"
            : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Trace how a B-Tree (Balanced Tree) finds any key in 3–4 page hops, overwrites 16 KB (Kilobyte) pages in place, splits full leaves, and uses a WAL (Write-Ahead Log) to survive sudden power loss.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{step.state}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 7 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 268"
              role="img"
              aria-label="B-Tree storage engine steps showing 3-level balanced pages, read path, in-place write, leaf page split, WAL safety, and real databases"
            >
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS A B-TREE? */}
              {idx === 0 && (
                <>
                  {/* Tree edges BEFORE boxes */}
                  <path d="M 340 72 L 175 112" stroke="#1e3568" strokeWidth="2.1" fill="none" />
                  <path d="M 340 72 L 505 112" stroke="#1e3568" strokeWidth="2.1" fill="none" />
                  <path d="M 175 158 L 96 196" stroke="#6b4910" strokeWidth="1.9" fill="none" />
                  <path d="M 175 158 L 254 196" stroke="#6b4910" strokeWidth="1.9" fill="none" />
                  <path d="M 505 158 L 426 196" stroke="#6b4910" strokeWidth="1.9" fill="none" />
                  <path d="M 505 158 L 584 196" stroke="#6b4910" strokeWidth="1.9" fill="none" />
                  {/* Linked leaf arrows */}
                  <path d="M 164 222 L 186 222 M 322 222 L 358 222 M 494 222 L 516 222" stroke="#244019" strokeWidth="1.8" strokeDasharray="3 2" fill="none" />

                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1" className={s.motionDot}>
                    <animateMotion dur="2s" repeatCount="indefinite" begin="-0.3s" path="M 340 72 L 175 112 L 254 196" />
                  </circle>

                  {/* Root Page */}
                  <rect x="220" y="16" width="240" height="56" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="340" y="38" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Level 0 · Root Page (16 KB)</text>
                  <text x="340" y="57" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">Keys: [ 100 | 300 | 500 ]</text>

                  {/* Internal Pages */}
                  <rect x="65" y="112" width="220" height="46" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="175" y="131" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Level 1 · Internal [1..299]</text>
                  <text x="175" y="147" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">Pointers to child leaf pages</text>

                  <rect x="395" y="112" width="220" height="46" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="505" y="131" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Level 1 · Internal [300..999]</text>
                  <text x="505" y="147" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">Pointers to child leaf pages</text>

                  {/* 4 Leaf Pages */}
                  {[
                    { x: 28, title: "Leaf #1", keys: "10..99" },
                    { x: 186, title: "Leaf #2", keys: "100..299" },
                    { x: 358, title: "Leaf #3", keys: "300..499" },
                    { x: 516, title: "Leaf #4", keys: "500..999" },
                  ].map((leaf) => (
                    <g key={leaf.title}>
                      <rect x={leaf.x} y="196" width="136" height="54" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                      <text x={leaf.x + 68} y="218" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">{leaf.title}</text>
                      <text x={leaf.x + 68} y="236" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">{leaf.keys}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  <path d="M 226 94 L 284 94" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 226 94 L 284 94" />
                  </circle>
                  <text x="255" y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Best for →</text>

                  {/* Left: Clay Icon Card */}
                  <rect x="20" y="18" width="206" height="150" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <image href="/icons/lsm/btree-pages.jpg" x="91" y="28" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="123" y="110" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">B-Tree Strength</text>
                  <text x="123" y="128" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">1 exact location per key</text>
                  <rect x="42" y="138" width="162" height="22" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="123" y="153" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">Fast point + range reads ✓</text>

                  {/* Right: 4 Real Workloads */}
                  <rect x="284" y="18" width="376" height="150" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="472" y="42" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#2a2622">
                    Where B-Trees Shine in Production
                  </text>

                  <rect x="302" y="56" width="164" height="44" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="384" y="74" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Order Lookups</text>
                  <text x="384" y="90" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">SELECT * WHERE id = 42</text>

                  <rect x="478" y="56" width="164" height="44" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="560" y="74" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">Bank Balances</text>
                  <text x="560" y="90" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Strict row locks &amp; ACID</text>

                  <rect x="302" y="110" width="164" height="44" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="384" y="128" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">Date Range Scans</text>
                  <text x="384" y="144" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Linked leaf pages fly</text>

                  <rect x="478" y="110" width="164" height="44" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="560" y="128" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">User Auth &amp; SaaS</text>
                  <text x="560" y="144" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">80% reads / 20% writes</text>

                  {/* Bottom rule strip */}
                  <rect x="20" y="184" width="640" height="68" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="210" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#2a2622">
                    Why do 1,000,000,000 rows only need 4 levels?
                  </text>
                  <text x="340" y="232" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#1e3568">
                    High branching factor (~500 keys per 16 KB page): 500 × 500 × 500 = 125M+ keys in just 3–4 hops!
                  </text>
                </>
              )}

              {/* STEP 3: READ PATH */}
              {idx === 2 && (
                <>
                  {/* Active path wire painted BEFORE nodes */}
                  <path d="M 140 50 L 236 50" stroke="#1e3568" strokeWidth="2.6" fill="none" />
                  <path d="M 340 78 L 220 120" stroke="#1e3568" strokeWidth="2.8" fill="none" />
                  <path d="M 340 78 L 510 120" stroke="#d6cfc4" strokeWidth="1.6" strokeDasharray="4 4" fill="none" />
                  <path d="M 220 168 L 306 198" stroke="#244019" strokeWidth="2.8" fill="none" />
                  <path d="M 220 168 L 116 198" stroke="#d6cfc4" strokeWidth="1.6" strokeDasharray="4 4" fill="none" />

                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.3s" path="M 140 50 L 236 50 L 340 78 L 220 120 L 220 168 L 306 198" />
                  </circle>

                  {/* Query badge */}
                  <rect x="20" y="26" width="120" height="48" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="80" y="47" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#4f3285">GET key=245</text>
                  <text x="80" y="63" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">~1–2 ms read</text>

                  {/* Root */}
                  <rect x="236" y="18" width="208" height="60" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="2.2" />
                  <text x="340" y="42" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">1 · Root Page (in RAM)</text>
                  <text x="340" y="61" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">245 &lt; 300 → Go Left</text>

                  {/* Active Internal */}
                  <rect x="108" y="120" width="224" height="48" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="2.2" />
                  <text x="220" y="140" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">2 · Internal [100 | 200 | 300]</text>
                  <text x="220" y="156" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">200 ≤ 245 &lt; 300 → Leaf #42</text>

                  {/* Dimmed Internal */}
                  <rect x="412" y="120" width="196" height="48" rx="12" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.4" opacity="0.55" />
                  <text x="510" y="148" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6f665c">Internal [300..999] (skip)</text>

                  {/* Dimmed Leaf */}
                  <rect x="34" y="198" width="164" height="52" rx="11" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.4" opacity="0.55" />
                  <text x="116" y="228" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#6f665c">Leaf #41 [100..199]</text>

                  {/* Winning Leaf */}
                  <rect x="218" y="198" width="248" height="52" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2.3" />
                  <text x="342" y="220" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">3 · Leaf #42 · FOUND key=245 ✓</text>
                  <text x="342" y="238" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Value returned in 1 disk I/O (upper levels cached)</text>
                </>
              )}

              {/* STEP 4: IN-PLACE WRITE */}
              {idx === 3 && (
                <>
                  {/* Random seek path */}
                  <path d="M 164 114 L 284 72" stroke="#b7852b" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                  <path d="M 164 114 L 284 188" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />

                  <circle r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 164 114 L 284 72" />
                  </circle>
                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 164 114 L 284 188" />
                  </circle>

                  {/* Write request */}
                  <rect x="20" y="64" width="144" height="100" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="92" y="96" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">UPDATE key=245</text>
                  <text x="92" y="114" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Only 20 bytes</text>
                  <text x="92" y="130" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">changed!</text>
                  <rect x="34" y="138" width="116" height="18" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.1" />
                  <text x="92" y="150" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#a8402f">Random Disk Seek</text>

                  {/* Disk Block 1 */}
                  <rect x="284" y="26" width="374" height="86" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="471" y="50" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Disk Sector #884 · Leaf Page #42 (16 KB)</text>
                  <text x="471" y="70" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2a2622">Read 16 KB → Modify 20 B → Rewrite full 16 KB in place</text>
                  <rect x="366" y="80" width="210" height="22" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="471" y="95" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">Write Amplification: 16 KB for 20 B!</text>

                  {/* Disk Block 2 */}
                  <rect x="284" y="142" width="374" height="92" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="471" y="168" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Disk Sector #9120 · Leaf Page #901 (16 KB)</text>
                  <text x="471" y="188" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Next write hits a totally different random disk offset</text>
                  <rect x="346" y="200" width="250" height="22" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="471" y="215" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">Random I/O bottlenecks heavy write streams</text>
                </>
              )}

              {/* STEP 5: PAGE SPLIT */}
              {idx === 4 && (
                <>
                  {/* Split wires BEFORE boxes */}
                  <path d="M 340 76 L 194 148" stroke="#a8402f" strokeWidth="2.2" fill="none" />
                  <path d="M 340 76 L 486 148" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 340 156 L 340 76" stroke="#b7852b" strokeWidth="2.4" strokeDasharray="5 3" fill="none" />

                  <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 340 156 L 340 76" />
                  </circle>

                  {/* Parent Page */}
                  <rect x="190" y="18" width="300" height="58" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="340" y="41" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Parent Internal Page (Updated!)</text>
                  <text x="340" y="60" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2a2622">Promotes divider key [ 250 ] ↑</text>

                  {/* Left Half Split */}
                  <rect x="44" y="148" width="264" height="68" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="176" y="172" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Leaf #42A (Left Half · 50%)</text>
                  <text x="176" y="191" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2a2622">Keys: [ 200, 215, 230, 245 ]</text>
                  <text x="176" y="206" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">Half empty space left on disk</text>

                  {/* Right Half Split */}
                  <rect x="372" y="148" width="264" height="68" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="504" y="172" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Leaf #42B (New Page · 50%)</text>
                  <text x="504" y="191" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2a2622">Keys: [ 250, 260, 275, 290 ]</text>
                  <text x="504" y="206" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Allocated fresh 16 KB page</text>

                  {/* Center badge */}
                  <rect x="266" y="96" width="148" height="32" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="340" y="116" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">1 Insert → 3 Page Writes!</text>

                  {/* Bottom note */}
                  <rect x="132" y="228" width="416" height="26" rx="11" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.3" />
                  <text x="340" y="245" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#5b534a">
                    Random UUID (Universally Unique Identifier) keys trigger constant splits &amp; fragmentation
                  </text>
                </>
              )}

              {/* STEP 6: WAL SAFETY */}
              {idx === 5 && (
                <>
                  {/* Wires BEFORE boxes */}
                  <path d="M 186 116 L 266 72" stroke="#4f3285" strokeWidth="2.6" fill="none" />
                  <path d="M 186 116 L 266 176" stroke="#244019" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 456 72 L 516 116" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 456 176 L 516 116" stroke="#244019" strokeWidth="2.2" fill="none" />

                  <circle r="4.4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 186 116 L 266 72" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="2.0s" repeatCount="indefinite" begin="-1.0s" path="M 186 116 L 266 176" />
                  </circle>

                  {/* Incoming Tx */}
                  <rect x="20" y="74" width="166" height="84" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="103" y="106" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Commit Write</text>
                  <text x="103" y="125" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Must survive crash</text>
                  <text x="103" y="142" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Step 1 first →</text>

                  {/* Step 1: WAL */}
                  <rect x="266" y="24" width="190" height="88" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2.1" />
                  <text x="361" y="48" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">1 · Append WAL First</text>
                  <text x="361" y="67" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Sequential append + fsync</text>
                  <rect x="286" y="78" width="150" height="22" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="361" y="93" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Durable on disk ✓</text>

                  {/* Step 2: B-Tree Pages */}
                  <rect x="266" y="136" width="190" height="86" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="361" y="160" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">2 · Update B-Tree Pages</text>
                  <text x="361" y="179" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Modified in Buffer Pool RAM</text>
                  <text x="361" y="198" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">Flushed to disk later</text>

                  {/* Recovery Box */}
                  <rect x="516" y="62" width="146" height="108" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="589" y="92" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Power Cut? ⚡</text>
                  <text x="589" y="112" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">Replay WAL log</text>
                  <text x="589" y="128" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">on restart</text>
                  <rect x="532" y="138" width="114" height="22" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="589" y="153" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Zero corruption ✓</text>
                </>
              )}

              {/* STEP 7: REAL B-TREE DATABASES */}
              {idx === 6 && (
                <>
                  <rect x="20" y="18" width="640" height="236" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="44" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#1e3568">
                    Production Databases Powered by B-Trees / B+Trees
                  </text>
                  {[
                    { name: "PostgreSQL", note: "8 KB pages · WAL · MVCC tuples", fill: "#dfebf9", stroke: "#1e3568", x: 38, y: 62 },
                    { name: "MySQL InnoDB", note: "16 KB clustered B+Tree · Redo log", fill: "#e2f2d7", stroke: "#244019", x: 242, y: 62 },
                    { name: "Oracle Database", note: "8 KB B-Tree indexes · Undo/Redo", fill: "#fff3d6", stroke: "#b7852b", x: 446, y: 62 },
                    { name: "SQL Server", note: "8 KB pages · Clustered indexes", fill: "#f2eaf9", stroke: "#4f3285", x: 38, y: 152 },
                    { name: "SQLite", note: "4 KB embedded single-file B-Tree", fill: "#fde9ef", stroke: "#7b2541", x: 242, y: 152 },
                    { name: "MongoDB WiredTiger", note: "B-Tree default (prefix-compressed)", fill: "#dfebf9", stroke: "#1e3568", x: 446, y: 152 },
                  ].map((db) => (
                    <g key={db.name}>
                      <rect x={db.x} y={db.y} width="194" height="74" rx="12" fill={db.fill} stroke={db.stroke} strokeWidth="1.6" />
                      <text x={db.x + 97} y={db.y + 30} textAnchor="middle" fontSize="11.2" fontWeight="800" fill={db.stroke}>{db.name}</text>
                      <text x={db.x + 97} y={db.y + 52} textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">{db.note}</text>
                    </g>
                  ))}
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="B-Tree steps">
                {BTREE_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Root / Read path</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Internal / Write amp</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Leaf page</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />WAL safety</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {BTREE_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. STEP 3 — LSM-TREE ENGINE IN ACTION (moments: 8)
 * ========================================================================== */

const LSM_STEPS = [
  {
    pill: "1 · What",
    state: "Append + Merge layers",
    tone: "db" as const,
    note: "An LSM-Tree (Log-Structured Merge-Tree) never overwrites disk pages in place. Every write goes sequentially to RAM (Random Access Memory) + WAL (Write-Ahead Log), flushes into immutable sorted SSTables (Sorted String Tables), and merges in the background.",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "2 · Why & Where",
    state: "Write-heavy firehoses",
    tone: "ok" as const,
    note: "Random disk seeks choke at high write rates. LSM-Trees turn random writes into sequential appends — ideal for IoT (Internet of Things) telemetry, time-series metrics, chat history, clickstreams, and distributed key-value stores.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · MemTable",
    state: "WAL + RAM Red-Black",
    tone: "info" as const,
    note: "A new write (key=sensor_7, val=98) appends sequentially to the on-disk WAL (Write-Ahead Log) for crash safety, then inserts into the sorted in-memory MemTable (Red-Black Tree or SkipList) in microseconds.",
    anchor: { x: 260, y: 18 },
  },
  {
    pill: "4 · Flush",
    state: "Immutable SSTable L0",
    tone: "ok" as const,
    note: "Once the MemTable hits ~64 MB (Megabyte), it freezes and flushes in one fast sequential disk write into a brand-new immutable L0 SSTable (Sorted String Table) — while a fresh MemTable immediately accepts new writes.",
    anchor: { x: 440, y: 18 },
  },
  {
    pill: "5 · Compaction",
    state: "Merge L0 → L1 → L2",
    tone: "warn" as const,
    note: "As L0 SSTables pile up, background Compaction performs a sorted merge-sort into L1 and L2, discarding older duplicate keys so disk space stays compact and reads inspect far fewer files.",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "6 · Bloom",
    state: "Skip missing files",
    tone: "db" as const,
    note: "A read checks the MemTable first, then L0 → L1 → L2 SSTables. Each SSTable keeps a tiny in-RAM Bloom Filter (probabilistic bit array): if it says NO, the key is 100% absent — skipping unnecessary disk reads!",
    anchor: { x: 240, y: 18 },
  },
  {
    pill: "7 · Delete",
    state: "Append delete marker",
    tone: "bad" as const,
    note: "Because SSTables are immutable, DELETE cannot erase an old file. Instead, LSM writes a Tombstone marker (key=sensor_7 → TOMBSTONE) into the MemTable. Old values are only reclaimed later during Compaction!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "8 · DBs",
    state: "6 real engines",
    tone: "ok" as const,
    note: "Production LSM-Tree engines include RocksDB (Meta, TiKV, MyRocks), Apache Cassandra, ScyllaDB, Apache HBase, Pebble (CockroachDB), and LevelDB — powering planet-scale write-intensive workloads.",
    anchor: { x: 340, y: 18 },
  },
] as const;

export function LsmEngineScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LSM_STEPS.length - 1);
  const step = LSM_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx === 0
      ? "LSM-Tree Architecture: RAM Buffer + Sorted Disk Layers"
      : idx === 1
        ? "Why & Where Teams Pick an LSM-Tree"
        : idx === 2
          ? "Write Path: Sequential WAL + Sorted RAM MemTable"
          : idx === 3
            ? "Sequential Flush: MemTable → Immutable SSTable L0"
            : idx === 4
              ? "Background Compaction: Merge & Deduplicate Layers"
              : idx === 5
                ? "Read Path + Bloom Filter: Skip Non-Matching SSTables"
                : idx === 6
                  ? "Deletes Use Tombstones Until Compaction Purges Them"
                  : "Real-World LSM-Tree Databases";

  const stageBadgeTone =
    idx === 0 || idx === 5
      ? "db"
      : idx === 1 || idx === 3 || idx === 7
        ? "server"
        : idx === 2
          ? "client"
          : idx === 4
            ? "warn"
            : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Follow every write through an LSM-Tree (Log-Structured Merge-Tree): sequential WAL (Write-Ahead Log) + MemTable in RAM (Random Access Memory), flush to immutable SSTables (Sorted String Tables), background compaction, Bloom Filter fast skips, and tombstone deletes.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{step.state}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 8 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 268"
              role="img"
              aria-label="LSM-Tree storage engine steps showing MemTable, WAL, sequential flush to SSTable layers, compaction, Bloom Filter read path, tombstones, and real databases"
            >
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS AN LSM-TREE? */}
              {idx === 0 && (
                <>
                  <path d="M 190 92 L 260 92" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <path d="M 420 92 L 480 54" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 420 92 L 480 132" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 420 92 L 480 206" stroke="#b7852b" strokeWidth="2.1" strokeDasharray="5 3" fill="none" />

                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 190 92 L 260 92" />
                  </circle>
                  <circle r="4.0" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 420 92 L 480 54" />
                  </circle>

                  {/* Incoming Writes + WAL */}
                  <rect x="20" y="34" width="170" height="116" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <image href="/icons/lsm/lsm-layers.jpg" x="75" y="42" width="58" height="58" style={{ mixBlendMode: "multiply" }} />
                  <text x="105" y="116" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Writes + WAL</text>
                  <text x="105" y="134" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Append-only stream</text>

                  {/* MemTable */}
                  <rect x="260" y="34" width="160" height="116" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="340" y="64" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">RAM MemTable</text>
                  <text x="340" y="84" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Sorted in memory</text>
                  <rect x="278" y="100" width="124" height="34" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="340" y="115" textAnchor="middle" fontSize="8.9" fontWeight="800" fill="#244019">Full (64 MB)?</text>
                  <text x="340" y="128" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Flush sequentially →</text>

                  {/* SSTable Levels */}
                  <rect x="480" y="22" width="180" height="60" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="570" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Level 0 · SSTables</text>
                  <text x="570" y="65" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Fresh flushes (may overlap)</text>

                  <rect x="480" y="100" width="180" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="570" y="125" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Level 1 · 10x Bigger</text>
                  <text x="570" y="143" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">Sorted, non-overlapping</text>

                  <rect x="480" y="178" width="180" height="60" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
                  <text x="570" y="203" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7b2541">Level 2 · 100x Bigger</text>
                  <text x="570" y="221" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">Cold compacted archive</text>

                  {/* Bottom summary pill */}
                  <rect x="20" y="178" width="400" height="60" rx="13" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="220" y="202" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">Core Idea: Never Edit Old Disk Files!</text>
                  <text x="220" y="221" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f3285">Write new sorted files sequentially · compact old ones in background</text>
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  <path d="M 226 94 L 284 94" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 226 94 L 284 94" />
                  </circle>
                  <text x="255" y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">Excels at →</text>

                  <rect x="20" y="18" width="206" height="150" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <image href="/icons/lsm/lsm-layers.jpg" x="91" y="28" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="123" y="110" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">LSM-Tree Power</text>
                  <text x="123" y="128" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Sequential disk appends</text>
                  <rect x="42" y="138" width="162" height="22" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="123" y="153" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">10x write throughput ✓</text>

                  <rect x="284" y="18" width="376" height="150" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="472" y="42" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#2a2622">
                    Where LSM-Trees Shine in Production
                  </text>

                  <rect x="302" y="56" width="164" height="44" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="384" y="74" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">IoT Sensor Firehose</text>
                  <text x="384" y="90" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">500k writes/sec nonstop</text>

                  <rect x="478" y="56" width="164" height="44" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="560" y="74" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">Time-Series Logs</text>
                  <text x="560" y="90" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Metrics, traces &amp; events</text>

                  <rect x="302" y="110" width="164" height="44" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="384" y="128" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">Chat &amp; Messaging</text>
                  <text x="384" y="144" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Discord / Cassandra scale</text>

                  <rect x="478" y="110" width="164" height="44" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="560" y="128" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">High Compression</text>
                  <text x="560" y="144" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">No 50%-empty split pages</text>

                  <rect x="20" y="184" width="640" height="68" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="210" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#2a2622">
                    Why are sequential appends so much faster than random writes?
                  </text>
                  <text x="340" y="232" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#244019">
                    Both HDDs (Hard Disk Drives) and SSDs (Solid-State Drives) stream contiguous blocks with minimal erase/seek overhead!
                  </text>
                </>
              )}

              {/* STEP 3: MEMTABLE + WAL */}
              {idx === 2 && (
                <>
                  <path d="M 184 128 L 266 72" stroke="#4f3285" strokeWidth="2.5" fill="none" />
                  <path d="M 184 128 L 266 184" stroke="#244019" strokeWidth="2.5" fill="none" />

                  <circle r="4.4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 184 128 L 266 72" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 184 128 L 266 184" />
                  </circle>

                  {/* Incoming Write */}
                  <rect x="20" y="76" width="164" height="104" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="102" y="106" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">PUT sensor_7</text>
                  <text x="102" y="125" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">temp = 98°</text>
                  <rect x="38" y="140" width="128" height="22" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="102" y="155" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Ack in ~0.2 ms ✓</text>

                  {/* Top: WAL on Disk */}
                  <rect x="266" y="24" width="394" height="92" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <text x="463" y="48" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">1 · Append to On-Disk WAL (Write-Ahead Log)</text>
                  <rect x="288" y="60" width="350" height="28" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="463" y="78" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                    [ sensor_4=71 ] → [ sensor_2=85 ] → [ sensor_7=98 ] +
                  </text>
                  <text x="463" y="104" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f3285">
                    Pure sequential tail append — protects RAM buffer if server crashes
                  </text>

                  {/* Bottom: MemTable in RAM */}
                  <rect x="266" y="138" width="394" height="104" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="463" y="162" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">2 · Insert into RAM MemTable (Sorted Tree)</text>
                  <rect x="288" y="174" width="106" height="32" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="341" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">sensor_2 = 85</text>
                  <rect x="410" y="174" width="106" height="32" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="463" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">sensor_4 = 71</text>
                  <rect x="532" y="174" width="106" height="32" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="585" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">sensor_7 = 98 ★</text>
                  <text x="463" y="226" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#244019">
                    Always kept sorted in RAM (Red-Black Tree / SkipList) for instant range order
                  </text>
                </>
              )}

              {/* STEP 4: FLUSH TO SSTABLE */}
              {idx === 3 && (
                <>
                  <path d="M 244 106 L 352 106" stroke="#244019" strokeWidth="2.8" fill="none" />
                  <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 244 106 L 352 106" />
                  </circle>
                  <text x="298" y="92" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Sequential</text>
                  <text x="298" y="124" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Flush →</text>

                  {/* Frozen MemTable */}
                  <rect x="20" y="30" width="224" height="152" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="132" y="56" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Frozen MemTable (64 MB)</text>
                  <text x="132" y="75" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Already sorted in RAM!</text>
                  <rect x="38" y="88" width="188" height="24" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="132" y="104" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">sensor_2=85 · sensor_4=71</text>
                  <rect x="38" y="118" width="188" height="24" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="132" y="134" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">sensor_7=98 · sensor_9=64</text>
                  <text x="132" y="164" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">New MemTable opens immediately</text>

                  {/* New SSTable L0 */}
                  <rect x="352" y="30" width="308" height="152" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="2" />
                  <text x="506" y="56" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Immutable SSTable #014 (Level 0)</text>
                  <rect x="372" y="70" width="268" height="32" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="506" y="90" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">Data Blocks: Sorted Key-Value Pairs</text>
                  <rect x="372" y="108" width="130" height="30" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="437" y="127" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">Sparse Index</text>
                  <rect x="510" y="108" width="130" height="30" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="575" y="127" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">Bloom Filter</text>
                  <text x="506" y="164" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Written once · Never modified again ✓</text>

                  {/* Bottom WAL cleanup note */}
                  <rect x="20" y="198" width="640" height="48" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="340" y="219" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                    Once SSTable #014 is safely synced to disk, the old WAL segment can be deleted!
                  </text>
                  <text x="340" y="236" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                    Zero random disk seeks during the entire write + flush lifecycle
                  </text>
                </>
              )}

              {/* STEP 5: COMPACTION */}
              {idx === 4 && (
                <>
                  <path d="M 196 66 L 288 122" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 196 178 L 288 122" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 412 122 L 474 122" stroke="#244019" strokeWidth="2.6" fill="none" />

                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 196 66 L 288 122 L 474 122" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 196 178 L 288 122 L 474 122" />
                  </circle>

                  {/* L0 File A (newer) */}
                  <rect x="20" y="22" width="176" height="88" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="108" y="45" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">L0 · SSTable #14 (New)</text>
                  <text x="108" y="66" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">key_A = 99 (latest)</text>
                  <text x="108" y="84" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">key_C = 40</text>
                  <text x="108" y="100" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Overlaps with #13</text>

                  {/* L0 File B (older) */}
                  <rect x="20" y="134" width="176" height="88" rx="13" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.7" />
                  <text x="108" y="157" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#5b534a">L0 · SSTable #13 (Old)</text>
                  <text x="108" y="178" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#a8402f">key_A = 12 (stale ✕)</text>
                  <text x="108" y="196" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">key_B = 55</text>
                  <text x="108" y="212" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6f665c">Old duplicate wastes space</text>

                  {/* Merge Sort Engine */}
                  <rect x="288" y="76" width="124" height="92" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="350" y="108" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Compaction</text>
                  <text x="350" y="126" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">K-way Merge</text>
                  <text x="350" y="144" textAnchor="middle" fontSize="8.9" fontWeight="800" fill="#a8402f">Drop key_A=12</text>

                  {/* Compacted L1 Output */}
                  <rect x="474" y="42" width="186" height="160" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="567" y="68" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">L1 · Compacted SSTable</text>
                  <rect x="492" y="82" width="150" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="567" y="98" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">key_A = 99 ✓</text>
                  <rect x="492" y="112" width="150" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="567" y="128" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">key_B = 55 ✓</text>
                  <rect x="492" y="142" width="150" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="567" y="158" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">key_C = 40 ✓</text>
                  <text x="567" y="188" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">1 clean sorted file · Old deleted</text>

                  {/* Bottom trade-off note */}
                  <rect x="90" y="232" width="500" height="24" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="248" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                    Trade-off: Background compaction rewrites data multiple times (Write Amplification)
                  </text>
                </>
              )}

              {/* STEP 6: BLOOM FILTER READ */}
              {idx === 5 && (
                <>
                  <path d="M 152 126 L 204 126" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <path d="M 326 126 L 408 54" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 4" fill="none" />
                  <path d="M 326 126 L 408 126" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 4" fill="none" />
                  <path d="M 326 126 L 408 198" stroke="#244019" strokeWidth="2.8" fill="none" />

                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 152 126 L 204 126 L 326 126 L 408 198" />
                  </circle>

                  {/* Read Query */}
                  <rect x="18" y="84" width="134" height="84" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="85" y="114" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">GET key_Z</text>
                  <text x="85" y="133" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Not in MemTable</text>
                  <text x="85" y="150" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Check SSTables →</text>

                  {/* Bloom Filter Sieve Card with clay icon */}
                  <rect x="204" y="42" width="122" height="168" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <image href="/icons/lsm/bloom-sieve.jpg" x="233" y="52" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="265" y="132" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Bloom Filter</text>
                  <text x="265" y="149" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">In-RAM bit array</text>
                  <rect x="216" y="162" width="98" height="36" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="265" y="177" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#a8402f">NO = 100% absent</text>
                  <text x="265" y="191" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#244019">YES = maybe here</text>

                  {/* L0 Skipped */}
                  <rect x="408" y="24" width="252" height="56" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" opacity="0.82" />
                  <text x="424" y="47" fontSize="10.6" fontWeight="800" fill="#7c271b">SSTable L0 · Bloom says NO ✕</text>
                  <text x="424" y="65" fontSize="9" fontWeight="700" fill="#a8402f">Skipped! 0 disk I/O wasted</text>

                  {/* L1 Skipped */}
                  <rect x="408" y="96" width="252" height="56" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" opacity="0.82" />
                  <text x="424" y="119" fontSize="10.6" fontWeight="800" fill="#7c271b">SSTable L1 · Bloom says NO ✕</text>
                  <text x="424" y="137" fontSize="9" fontWeight="700" fill="#a8402f">Skipped! 0 disk I/O wasted</text>

                  {/* L2 Hit */}
                  <rect x="408" y="168" width="252" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2.2" />
                  <text x="424" y="192" fontSize="10.8" fontWeight="800" fill="#244019">SSTable L2 · Bloom says YES ✓</text>
                  <text x="424" y="212" fontSize="9.2" fontWeight="700" fill="#2a2622">Read disk once → Found key_Z!</text>
                </>
              )}

              {/* STEP 7: TOMBSTONE DELETE */}
              {idx === 6 && (
                <>
                  <path d="M 162 110 L 216 110" stroke="#a8402f" strokeWidth="2.4" fill="none" />
                  <path d="M 426 110 L 486 110" stroke="#244019" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />

                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 162 110 L 216 110" />
                  </circle>

                  {/* Delete Command */}
                  <rect x="18" y="64" width="144" height="92" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="90" y="96" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">DELETE key_A</text>
                  <text x="90" y="116" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">Cannot edit old</text>
                  <text x="90" y="132" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">immutable files!</text>

                  {/* MemTable Tombstone + Old L2 */}
                  <rect x="216" y="24" width="210" height="82" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="321" y="48" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">1 · Append Tombstone</text>
                  <rect x="234" y="60" width="174" height="32" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="321" y="80" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#7c271b">key_A → 🪦 TOMBSTONE</text>

                  <rect x="216" y="122" width="210" height="78" rx="13" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.6" />
                  <text x="321" y="146" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#5b534a">Old L2 SSTable (Untouched)</text>
                  <text x="321" y="166" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#6f665c">Still holds key_A = 99</text>
                  <text x="321" y="184" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#a8402f">Hidden by newer tombstone</text>

                  {/* Later Compaction Purge */}
                  <rect x="486" y="44" width="174" height="132" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="573" y="72" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">2 · Compaction</text>
                  <text x="573" y="92" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Meets old key_A=99</text>
                  <text x="573" y="110" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">and drops BOTH!</text>
                  <rect x="504" y="128" width="138" height="28" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="573" y="146" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Disk space freed ✓</text>

                  {/* Bottom Warning */}
                  <rect x="38" y="218" width="604" height="32" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="340" y="238" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7c271b">
                    Watch out: Mass deletes create millions of tombstones that slow down range scans until compacted!
                  </text>
                </>
              )}

              {/* STEP 8: REAL LSM DATABASES */}
              {idx === 7 && (
                <>
                  <rect x="20" y="18" width="640" height="236" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="44" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#4f3285">
                    Production Databases Powered by LSM-Trees
                  </text>
                  {[
                    { name: "RocksDB", note: "Meta · TiKV · MyRocks · Kafka Streams", fill: "#f2eaf9", stroke: "#4f3285", x: 38, y: 62 },
                    { name: "Apache Cassandra", note: "Size-tiered & Leveled compaction", fill: "#e2f2d7", stroke: "#244019", x: 242, y: 62 },
                    { name: "ScyllaDB", note: "C++ shard-per-core LSM engine", fill: "#dfebf9", stroke: "#1e3568", x: 446, y: 62 },
                    { name: "Pebble (CockroachDB)", note: "Go LSM engine built for SQL scale", fill: "#fff3d6", stroke: "#b7852b", x: 38, y: 152 },
                    { name: "Apache HBase", note: "Wide-column LSM on HDFS", fill: "#fde9ef", stroke: "#7b2541", x: 242, y: 152 },
                    { name: "LevelDB", note: "Google's original embedded LSM", fill: "#dfebf9", stroke: "#1e3568", x: 446, y: 152 },
                  ].map((db) => (
                    <g key={db.name}>
                      <rect x={db.x} y={db.y} width="194" height="74" rx="12" fill={db.fill} stroke={db.stroke} strokeWidth="1.6" />
                      <text x={db.x + 97} y={db.y + 30} textAnchor="middle" fontSize="11.2" fontWeight="800" fill={db.stroke}>{db.name}</text>
                      <text x={db.x + 97} y={db.y + 52} textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">{db.note}</text>
                    </g>
                  ))}
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="LSM-Tree steps">
                {LSM_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />MemTable / Hit</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />SSTable layers</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />WAL / Bloom Filter</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Tombstone / Skip</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {LSM_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. STEP 4 — RUM CONJECTURE & REAL DB MATRIX (moments: 4, 2x2 spotlight)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Write Amplification",
    state: "Bytes written to disk",
    tone: "warn" as const,
    note: "Write Amplification = disk bytes written ÷ logical user bytes. B-Trees rewrite whole 16 KB (Kilobyte) pages + WAL (Write-Ahead Log) for tiny edits; LSM-Trees batch writes sequentially, then pay compaction rewrites across L0 → L1 → L2.",
    anchor: { x: 174, y: 12 },
  },
  {
    pill: "2/4 · Read Amplification",
    state: "Disk lookups per read",
    tone: "info" as const,
    note: "Read Amplification = disk reads per lookup. B-Trees win with 1 leaf lookup (upper pages cached in RAM — Random Access Memory). LSM-Trees may check MemTable + L0 + L1 + L2, relying on Bloom Filters and block caches to stay fast.",
    anchor: { x: 506, y: 12 },
  },
  {
    pill: "3/4 · Space Amplification",
    state: "Disk footprint overhead",
    tone: "db" as const,
    note: "Space Amplification = total disk size ÷ live dataset size. B-Tree page splits leave pages ~30–50% empty (fragmentation). Leveled LSM-Trees pack SSTables tightly with block compression, saving 2x–3x SSD (Solid-State Drive) space!",
    anchor: { x: 174, y: 274 },
  },
  {
    pill: "4/4 · Real DB Matrix",
    state: "Pick by workload",
    tone: "ok" as const,
    note: "No engine wins all three (RUM Conjecture: Read, Update, Memory/Space overhead). Pick B-Trees (Postgres, InnoDB) for OLTP reads & updates; pick LSM-Trees (RocksDB, Cassandra, ScyllaDB) for massive write ingestion and tight storage.",
    anchor: { x: 506, y: 274 },
  },
] as const;

export function LsmTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TRADEOFF_STEPS.length - 1);
  const step = TRADEOFF_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the 3 storage amplification trade-offs — Write Amplification, Read Amplification, and Space Amplification — and see how real production databases balance them.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>The 3 Amplifications &amp; Real DB Matrix</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "warn" : idx === 1 ? "client" : idx === 2 ? "db" : "server"}>
              {step.state}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 4 steps
            </button>
          </div>
        </div>

        {/* 1-line sub-step strip at top */}
        <div className={s.subStepStrip} role="group" aria-label="Storage trade-off spotlight">
          {TRADEOFF_STEPS.map((st, i) => (
            <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
              {st.pill}
            </button>
          ))}
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 286"
              role="img"
              aria-label="2 by 2 spotlight grid comparing Write Amplification, Read Amplification, Space Amplification, and Real DB Matrix"
            >
              {/* Zero-overlap PanelLink anchor: TOP center rim for cards 0 & 1, BOTTOM center rim for cards 2 & 3 */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* CARD 0 (Top-Left): 1/4 · Write Amplification */}
              <g
                opacity={idx === 0 ? 1 : 0.36}
                style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                onClick={() => pick(0)}
              >
                <rect x="16" y="12" width="316" height="122" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth={idx === 0 ? "2.6" : "1.6"} />
                <text x="32" y="36" fontSize="11.4" fontWeight="800" fill="#6b4910">1/4 · Write Amplification</text>
                <rect x="236" y="21" width="84" height="20" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                <text x="278" y="34" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">LSM Wins ✓</text>

                <rect x="30" y="48" width="288" height="34" rx="9" fill="#fff" stroke="#e2c179" strokeWidth="1.2" />
                <text x="42" y="64" fontSize="9.4" fontWeight="800" fill="#a8402f">B-Tree: Random 16 KB page + WAL + splits</text>
                <text x="42" y="76" fontSize="8.5" fontWeight="700" fill="#5b534a">High random I/O overhead on small updates</text>

                <rect x="30" y="88" width="288" height="34" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                <text x="42" y="104" fontSize="9.4" fontWeight="800" fill="#244019">LSM-Tree: Sequential WAL + MemTable batch</text>
                <text x="42" y="116" fontSize="8.5" fontWeight="700" fill="#4f473f">Rewrites happen later in sequential compaction</text>
              </g>

              {/* CARD 1 (Top-Right): 2/4 · Read Amplification */}
              <g
                opacity={idx === 1 ? 1 : 0.36}
                style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                onClick={() => pick(1)}
              >
                <rect x="348" y="12" width="316" height="122" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth={idx === 1 ? "2.6" : "1.6"} />
                <text x="364" y="36" fontSize="11.4" fontWeight="800" fill="#1e3568">2/4 · Read Amplification</text>
                <rect x="560" y="21" width="92" height="20" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                <text x="606" y="34" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#1e3568">B-Tree Wins ✓</text>

                <rect x="362" y="48" width="288" height="34" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                <text x="374" y="64" fontSize="9.4" fontWeight="800" fill="#244019">B-Tree: 1 exact leaf page (3–4 tree hops)</text>
                <text x="374" y="76" fontSize="8.5" fontWeight="700" fill="#4f473f">Consistent low p99 latency &amp; fast range scans</text>

                <rect x="362" y="88" width="288" height="34" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                <text x="374" y="104" fontSize="9.4" fontWeight="800" fill="#4f3285">LSM-Tree: Check MemTable + L0 + L1 + L2</text>
                <text x="374" y="116" fontSize="8.5" fontWeight="700" fill="#5b534a">Bloom Filters skip missing SSTables in RAM</text>
              </g>

              {/* CARD 2 (Bottom-Left): 3/4 · Space Amplification */}
              <g
                opacity={idx === 2 ? 1 : 0.36}
                style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                onClick={() => pick(2)}
              >
                <rect x="16" y="152" width="316" height="122" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth={idx === 2 ? "2.6" : "1.6"} />
                <text x="32" y="176" fontSize="11.4" fontWeight="800" fill="#4f3285">3/4 · Space Amplification</text>
                <rect x="236" y="161" width="84" height="20" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                <text x="278" y="174" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">LSM Wins ✓</text>

                <rect x="30" y="188" width="288" height="34" rx="9" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                <text x="42" y="204" fontSize="9.4" fontWeight="800" fill="#a8402f">B-Tree: Splits leave pages 30–50% empty</text>
                <text x="42" y="216" fontSize="8.5" fontWeight="700" fill="#5b534a">Fragmentation requires VACUUM / OPTIMIZE</text>

                <rect x="30" y="228" width="288" height="34" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                <text x="42" y="244" fontSize="9.4" fontWeight="800" fill="#244019">LSM-Tree: Tightly packed + block compression</text>
                <text x="42" y="256" fontSize="8.5" fontWeight="700" fill="#4f473f">Leveled compaction caps space overhead ~1.1x</text>
              </g>

              {/* CARD 3 (Bottom-Right): 4/4 · Real DB Matrix */}
              <g
                opacity={idx === 3 ? 1 : 0.36}
                style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                onClick={() => pick(3)}
              >
                <rect x="348" y="152" width="316" height="122" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth={idx === 3 ? "2.6" : "1.6"} />
                <text x="364" y="176" fontSize="11.4" fontWeight="800" fill="#244019">4/4 · Real DB Matrix</text>
                <rect x="562" y="161" width="90" height="20" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                <text x="607" y="174" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">Quick Map</text>

                {[
                  { db: "PostgreSQL / InnoDB", eng: "B-Tree", fit: "OLTP & reads", y: 186, bg: "#dfebf9", fg: "#1e3568" },
                  { db: "RocksDB / Pebble", eng: "LSM (Level)", fit: "Low space · fast", y: 214, bg: "#f2eaf9", fg: "#4f3285" },
                  { db: "Cassandra / ScyllaDB", eng: "LSM (Tiered)", fit: "Max ingest / IoT", y: 242, bg: "#fff3d6", fg: "#6b4910" },
                ].map((row) => (
                  <g key={row.db}>
                    <rect x="362" y={row.y} width="288" height="23" rx="7" fill={row.bg} stroke={row.fg} strokeWidth="1.1" />
                    <text x="370" y={row.y + 15} fontSize="8.6" fontWeight="800" fill="#2a2622">{row.db}</text>
                    <text x="488" y={row.y + 15} fontSize="8.2" fontWeight="800" fill={row.fg}>{row.eng}</text>
                    <text x="642" y={row.y + 15} textAnchor="end" fontSize="8.1" fontWeight="700" fill="#4f473f">{row.fit}</text>
                  </g>
                ))}
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Write Amp</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Read Amp</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Space Amp</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Real DB Matrix</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {TRADEOFF_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. STEP 5 — CHOOSE THE RIGHT STORAGE ENGINE (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "orders",
    title: "1 · Order Lookups",
    signal: "E-commerce order history, point lookups by ID, and strict ACID updates",
    winner: "btree" as const,
    winnerTone: "client" as const,
    winnerLabel: "B-Tree",
    winnerTools: "PostgreSQL · MySQL InnoDB",
    why: "Order lookups are 85% reads with frequent in-place status updates (pending → shipped). A B-Tree (Balanced Tree) finds each order in 3–4 page hops with predictable p99 latency and clean row-level locks.",
    switchLater: "If append-only audit logs or click events outgrow the primary DB (Database), offload just those streams to an LSM-Tree store.",
    btreeNote: "Winner! Predictable ~1 ms lookups + clean row locks ✓",
    lsmNote: "Overkill: multi-level reads & compaction jitter hurt p99",
    hybridNote: "Only needed once analytics/events exceed primary IOPS",
  },
  {
    id: "iot",
    title: "2 · IoT Sensor Stream",
    signal: "500,000 temperature pings/sec from smart meters — write-dominated firehose",
    winner: "lsm" as const,
    winnerTone: "db" as const,
    winnerLabel: "LSM-Tree",
    winnerTools: "Cassandra · ScyllaDB · RocksDB",
    why: "An IoT (Internet of Things) stream writes nonstop with random device IDs. An LSM-Tree (Log-Structured Merge-Tree) absorbs writes sequentially into RAM (Random Access Memory) + WAL (Write-Ahead Log) at 10x B-Tree speed.",
    switchLater: "Watch compaction CPU spikes and tune TTL (Time-To-Live) window compaction so expired sensor files drop cleanly without tombstones.",
    btreeNote: "Chokes: random leaf writes + constant page splits!",
    lsmNote: "Winner! Sequential appends hit 500k/s ✓",
    hybridNote: "Pair with a B-Tree only for small device metadata",
  },
  {
    id: "logs",
    title: "3 · Time-Series Logs",
    signal: "App metrics, traces, and audit logs — append-only, compressed, rarely updated",
    winner: "lsm" as const,
    winnerTone: "db" as const,
    winnerLabel: "LSM-Tree",
    winnerTools: "RocksDB · HBase · Time-Window LSM",
    why: "Time-series logs are written once and read in time windows. LSM-Tree SSTables (Sorted String Tables) pack tightly with 3x block compression and zero B-Tree page-split empty space.",
    switchLater: "Drop whole old time-window SSTables instead of running row-by-row DELETEs so you never trigger a tombstone storm.",
    btreeNote: "Wastes 2x–3x SSD space on fragmented pages",
    lsmNote: "Winner! High ingest + tight compression per GB ✓",
    hybridNote: "Archive cold SSTables directly to object storage",
  },
  {
    id: "oltp",
    title: "4 · Mixed OLTP App",
    signal: "Banking + Activity Feed: strict account balances AND high-volume event stream",
    winner: "hybrid" as const,
    winnerTone: "server" as const,
    winnerLabel: "Hybrid",
    winnerTools: "Postgres (B-Tree) + RocksDB / Cassandra (LSM)",
    why: "Real production apps split workloads by access pattern: keep user accounts and checkout in a B-Tree (PostgreSQL / InnoDB) and route high-volume activity feeds, chats, and telemetry to an LSM-Tree.",
    switchLater: "Start with a single B-Tree DB until write IOPS (Input/Output Operations Per Second) saturate SSDs — then peel off append-only tables to LSM.",
    btreeNote: "Great for accounts, but heavy feeds bloat its WAL & pages",
    lsmNote: "Great for feeds, but lacks rich relational joins for checkout",
    hybridNote: "Winner! B-Tree for core OLTP + LSM for write firehoses ✓",
  },
] as const;

export function LsmChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "btree",
      label: "B-Tree Engine (Read-First OLTP)",
      icon: "/icons/lsm/btree-pages.jpg",
      y: 18,
      note: c.btreeNote,
      path: "M 164 91 L 256 91 L 256 44 L 326 44",
      isWin: c.winner === "btree",
    },
    {
      key: "lsm",
      label: "LSM-Tree Engine (Write-First Layers)",
      icon: "/icons/lsm/lsm-layers.jpg",
      y: 74,
      note: c.lsmNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "lsm",
    },
    {
      key: "hybrid",
      label: "Hybrid Split (B-Tree Core + LSM Stream)",
      icon: "/icons/lsm/bloom-sieve.jpg",
      y: 130,
      note: c.hybridNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "hybrid",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world system design workloads to a B-Tree (Balanced Tree), LSM-Tree (Log-Structured Merge-Tree), or Hybrid storage architecture in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {CHOOSE_CASES.map((item, i) => {
          const active = idx === i;
          return (
            <button
              key={item.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{item.title}</b>
                <span className={s.shapeBadge} data-tone={item.winnerTone}>{item.winnerLabel}</span>
              </div>
              <span className={s.shapeMeta}>{item.signal}</span>
            </button>
          );
        })}
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{c.title} → {c.winnerLabel}</span>
            <span className={s.stageBadge} data-tone={c.winnerTone}>{c.winnerTools}</span>
          </div>
        </div>

        <svg
          className={s.svg}
          viewBox="0 0 680 194"
          role="img"
          aria-label={`Comparing B-Tree, LSM-Tree, and Hybrid storage engines for ${c.title}`}
        >
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pick →</text>

          {/* Connecting wires */}
          {lanes.map((lane) => (
            <path
              key={lane.key}
              d={lane.path}
              stroke={lane.isWin ? "#244019" : "#d6cfc4"}
              strokeWidth={lane.isWin ? "2.6" : "1.5"}
              strokeDasharray={lane.isWin ? undefined : "4 4"}
              fill="none"
            />
          ))}

          {/* Animated packet on winning wire */}
          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="326"
                y={lane.y}
                width="338"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image href={lane.icon} x="336" y={lane.y + 6} width="36" height="36" style={{ mixBlendMode: "multiply" }} />
              <text x="382" y={lane.y + 21} fontSize="11.2" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="382" y={lane.y + 37} fontSize="9.4" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="598" y={lane.y + 13} width="56" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="626" y={lane.y + 27} textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick this?</b> {c.why}</div>
          <div className={s.conBox}><b>⚠ When to switch later:</b> {c.switchLater}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. STEP 6 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Storage Engine Hub: B-Trees (Balanced Trees) update fixed 16 KB (Kilobyte) pages in place for predictable O(log N) reads, while LSM-Trees (Log-Structured Merge-Trees) turn random writes into sequential RAM (Random Access Memory) + SSTable (Sorted String Table) appends for 10x write throughput.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Fast Writes",
    say: "Point at Branch 1 (B-Tree vs LSM Writes): LSM-Trees beat B-Trees on write throughput because they never do random disk seeks or page splits — every write appends sequentially to a WAL (Write-Ahead Log) and inserts into a sorted RAM MemTable, then flushes in large sequential batches.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Bloom Filter",
    say: "Point at Branch 2 (LSM Reads & Bloom): Without help, reading a missing key in an LSM-Tree would scan every SSTable (Sorted String Table) from L0 to L2. Each SSTable carries an in-RAM Bloom Filter: NO guarantees the key is absent, skipping disk I/O (Input/Output) completely.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Compaction",
    say: "Point at Branch 3 (Compaction & Space): Background compaction merge-sorts overlapping SSTables into deeper levels, dropping stale duplicates and freeing space — but heavy compaction steals CPU and SSD (Solid-State Drive) I/O bandwidth, causing tail-latency spikes if unthrottled.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Tombstone Trap",
    say: "Point at Branch 3 wire (Tombstone Trap): Because SSTables are immutable, DELETE appends a Tombstone marker. Mass deletes (like queue tables) pile up millions of tombstones that range scans must wade through — use TTL (Time-To-Live) time-window drops instead!",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Why are LSM-Tree writes so much faster than B-Trees?",
    a: "LSM-Trees convert random disk overwrites and page splits into sequential WAL (Write-Ahead Log) appends + in-RAM MemTable inserts.",
  },
  {
    tab: 2,
    q: "Q2 · How do LSM-Trees keep reads fast across many SSTables?",
    a: "Each SSTable (Sorted String Table) has an in-RAM Bloom Filter (100% accurate on NO) plus a sparse index and block cache to skip non-matching files.",
  },
  {
    tab: 3,
    q: "Q3 · What is the hidden cost of LSM compaction?",
    a: "Background merge-sorting creates Write Amplification and competes with live user queries for CPU and SSD (Solid-State Drive) bandwidth.",
  },
  {
    tab: 4,
    q: "Q4 · Why can mass DELETEs break LSM-Tree range queries?",
    a: "Deletes write immutable Tombstone markers; until compaction purges them, range scans must read and skip millions of dead keys.",
  },
] as const;

const PITCH_30S =
  "A B-Tree (Balanced Tree) stores sorted data in fixed 4–16 KB (Kilobyte) disk pages and updates them in place, protected by a WAL (Write-Ahead Log). That gives predictable 3–4 hop reads and clean row locks for OLTP (Online Transaction Processing) databases like PostgreSQL and MySQL InnoDB, but heavy random writes cause scattered disk I/O (Input/Output) and page splits. An LSM-Tree (Log-Structured Merge-Tree) flips the trade-off: writes append sequentially to a WAL and a sorted RAM (Random Access Memory) MemTable, then flush into immutable SSTables (Sorted String Tables) across L0 → L1 → L2. Background compaction merges duplicates and compresses disk space, while in-RAM Bloom Filters keep reads fast by skipping missing files. In production, I pick B-Trees for read-heavy OLTP and LSM-Trees like RocksDB or Cassandra for write-heavy IoT (Internet of Things) and time-series streams — watching out for compaction I/O spikes and tombstone buildup.";

const MEMORY_PILLS = [
  "B-Tree = In-Place Pages (Fast Reads)",
  "LSM-Tree = Sequential Append (Fast Writes)",
  "WAL Protects Both Engines on Crash",
  "Bloom Filter: NO = 100% Skip Disk",
  "Compaction Trades CPU/IO for Clean Space",
  "Tombstones Slow Range Scans Until Compacted",
];

export function LsmInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), INTERVIEW_TABS.length - 1);
  const tab = INTERVIEW_TABS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const copyPitch = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(PITCH_30S)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        })
        .catch(() => {});
    }
  };

  const showBtree = idx === 0 || idx === 1;
  const showBloom = idx === 0 || idx === 2;
  const showCompaction = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one clean 3-branch storage whiteboard in your interview: connect Storage Engine Hub to B-Tree vs LSM Writes, LSM Reads &amp; Bloom Filters, and Compaction &amp; Tombstones.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button key={t.label} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
              {t.label}
            </button>
          ))}
        </div>

        <svg
          className={s.svg}
          viewBox="0 0 680 264"
          role="img"
          aria-label="Interview whiteboard connecting Storage Engine Hub to B-Tree vs LSM Writes, Bloom Filter Reads, and Compaction with Tombstones"
        >
          {/* Dynamic outer-rim PanelLink anchor moving per active tab */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Storage Engine Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/lsm/btree-pages.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Storage Engine</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">B-Tree vs LSM-Tree</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showBtree ? "#1e3568" : "#d6cfc4"} strokeWidth={showBtree ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showBloom ? "#4f3285" : "#d6cfc4"} strokeWidth={showBloom ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#a8402f" : showCompaction ? "#b7852b" : "#d6cfc4"}
            strokeWidth={showCompaction ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showBtree && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showBloom && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showCompaction && idx !== 4 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Tombstone Trap pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="196" y="202" width="152" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="272" y="217" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">
                🪦 Tombstone Scan Trap
              </text>
            </g>
          )}

          {/* Branch 1: B-Tree vs LSM Writes */}
          <g opacity={showBtree ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/lsm/btree-pages.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#1e3568">1 · Write Paths &amp; WAL</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">In-place 16 KB vs MemTable Append</text>
          </g>

          {/* Branch 2: Bloom Filter & Reads */}
          <g opacity={showBloom ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 2 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/lsm/bloom-sieve.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#4f3285">2 · Reads &amp; Bloom Filter</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">3–4 Hops vs Bloom NO = 0 Disk I/O</text>
          </g>

          {/* Branch 3: Compaction & Tombstones */}
          <g opacity={showCompaction ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 3 || idx === 4 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/lsm/lsm-layers.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#6b4910">3 · Compaction &amp; Deletes</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">L0→L2 Merge · Tombstones · RUM</text>
          </g>
        </svg>

        <div className={s.sayBar}>
          <span className={s.sayTag}>Say while pointing:</span>
          <span>{tab.say}</span>
        </div>
      </div>

      {/* Clickable Q&A cards */}
      <div className={s.qaGrid}>
        {QA_CARDS.map((card) => (
          <button
            key={card.q}
            type="button"
            className={s.qaCard}
            data-active={idx === card.tab}
            onClick={() => pick(card.tab)}
          >
            <b>{card.q}</b>
            <span>{card.a}</span>
          </button>
        ))}
      </div>

      {/* Speakable 30-second pitch */}
      <div className={s.pitchCard}>
        <div className={s.pitchHead}>
          <b>30-second interview answer</b>
          <button type="button" className={s.copyBtn} data-copied={copied} onClick={copyPitch}>
            {copied ? "Copied ✓" : "Copy answer"}
          </button>
        </div>
        <p className={s.pitchText}>{PITCH_30S}</p>
      </div>

      {/* 6 memory pills */}
      <div className={s.memoryRow}>
        {MEMORY_PILLS.map((m) => (
          <span key={m} className={s.memoryPill}>{m}</span>
        ))}
      </div>

      {/* 3-step story */}
      <div className={s.storyStrip}>
        <div className={s.storyStepBox}>
          <small>Step 1 · Read vs Write Ratio</small>
          <span>Ask: is this workload read-heavy OLTP or a write-heavy append stream?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Explain Amplifications</small>
          <span>Contrast B-Tree random writes &amp; splits vs LSM compaction &amp; Bloom reads.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Call Out Pitfalls</small>
          <span>Mention WAL crash safety, compaction I/O throttling, and tombstone traps.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I pick B-Trees (PostgreSQL, InnoDB) when predictable point/range reads and row locks dominate, and LSM-Trees (RocksDB, Cassandra) when high sequential write ingest and tight disk compression dominate — tuning Bloom Filters and compaction to protect tail latency.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;LSM-Trees are always faster than B-Trees because they keep everything in RAM, and DELETE removes rows immediately from disk.&rdquo;
        </div>
      </div>
    </div>
  );
}
