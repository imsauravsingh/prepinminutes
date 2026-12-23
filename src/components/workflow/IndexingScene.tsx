"use client";

/*
 * Bespoke white-stage interactive visual scenes for Database Indexing & Query Optimization:
 *   1. IndexingCausesScene    — Step 1 (moments: 3): 3 core pillars (Indexing, Query Opt, Pooling) + dynamic "At a glance" card
 *   2. IndexingBtreeScene     — Step 2 (moments: 5): Animated B-tree vs Full Scan SVG + See all 5 steps
 *   3. IndexingPagingScene    — Step 3 (moments: 4): Embedded white PrepDB flying rows + Offset vs Keyset strip
 *   4. IndexingNplus1Scene    — Step 4 (moments: 4): 51 round trips (N+1) vs 2 trips (Batched) + query traps
 *   5. IndexingPoolScene      — Step 5 (moments: 4): Connection Pool doorway + top-left metrics + 4 presets
 *   6. IndexingInterviewScene — Step 6 (moments: 5): Clean 3-branch Interview Whiteboard + Q&A + 30s pitch + Say/Avoid
 *
 * Uses 5 bespoke pastel clay icons in public/icons/indexing/ via mix-blend-mode: multiply.
 */
import { useMemo, useState } from "react";
import { PrepDB } from "@/components/database/PrepDB";
import type { DatabaseLesson } from "@/components/database/types";
import { firstIds, type Reveal } from "@/components/lessons/reveal";
import s from "./IndexingScene.module.css";

type IndexingIcon = "scan" | "btree" | "explain" | "batch" | "pool";

const ICON_SRC: Record<IndexingIcon, string> = {
  scan: "/icons/indexing/slow-scan.jpg",
  btree: "/icons/indexing/btree-index.jpg",
  explain: "/icons/indexing/explain-plan.jpg",
  batch: "/icons/indexing/n-plus-one-batch.jpg",
  pool: "/icons/indexing/connection-pool.jpg",
};

function ClayIcon({ name, size = 34 }: { name: IndexingIcon; size?: number }) {
  return (
    <img
      src={ICON_SRC[name]}
      alt=""
      aria-hidden
      width={size}
      height={size}
      className={s.icon3d}
      style={{ width: size, height: size }}
    />
  );
}

/* ==========================================================================
 * 1. STEP 1 — 3 CORE PILLARS BEHIND FAST DATABASES (moments: 3)
 * ========================================================================== */

interface CauseItem {
  num: string;
  title: string;
  meta: string;
  icon: IndexingIcon;
  badge: string;
  what: string;
  analogy: string;
  spot: string;
  fix: string;
  win: string;
  watch: string;
}

const CAUSES: CauseItem[] = [
  {
    num: "1 of 3",
    title: "1 · Database Indexing",
    meta: "Jump straight to rows in 3 hops instead of scanning millions",
    icon: "btree",
    badge: "B-tree · 3 hops",
    what: "Without an index, Postgres reads all 1,000,000 rows one by one. A sorted B-tree jumps straight to the exact rows in 3 hops.",
    analogy: "Checking the alphabetical index at the back of a 1,000-page textbook instead of flipping every single page for one word.",
    spot: "EXPLAIN ANALYZE prints Seq Scan on orders with a huge Rows Removed by Filter number.",
    fix: "Add a composite B-tree matching WHERE order (user_id, created_at) and add INCLUDE columns for index-only reads.",
    win: "Latency drops from ~3,800 ms down to ~4 ms on a 1M-row table.",
    watch: "Every INSERT or UPDATE also updates every index — never blindly index every column.",
  },
  {
    num: "2 of 3",
    title: "2 · Query Optimization",
    meta: "Stop 51-trip loops, check EXPLAIN plans, replace slow OFFSET",
    icon: "batch",
    badge: "EXPLAIN · Batch · Keyset",
    what: "Even indexed tables crawl when code fires 51 tiny queries in a loop (N+1), counts past OFFSET 50,000, or hides columns inside functions.",
    analogy: "Driving to the grocery store 50 separate times to buy one apple per trip instead of bringing a single shopping list.",
    spot: "Each SQL query looks fast (2 ms), yet the page takes 600+ ms — or EXPLAIN still picks Seq Scan despite an existing index.",
    fix: "Batch N+1 loops with WHERE id IN (...) or JOIN, switch deep pages to Keyset cursors, and avoid LOWER(col) or LIKE '%x'.",
    win: "Cuts 51 network round trips down to 2 and keeps Page 5,000 as fast as Page 1.",
    watch: "ORMs quietly hide N+1 loops behind innocent-looking lazy getters like order.customer.name.",
  },
  {
    num: "3 of 3",
    title: "3 · Connection Pooling",
    meta: "Share finite DB lanes so traffic spikes never crash Postgres",
    icon: "pool",
    badge: "Pool math · PgBouncer",
    what: "Every Postgres connection costs RAM and CPU. Uncapped app pools or slow queries hog every open lane and trigger sudden 503 timeouts.",
    analogy: "All 10 bank tellers are stuck counting pennies for one slow customer while 80 quick people time out outside the door.",
    spot: "App logs throw Connection timeout after 5000ms during traffic spikes even when database CPU is not maxed out.",
    fix: "Keep pods × pool_size under DB max_connections, keep per-app pools small (10–20), and put PgBouncer in front at scale.",
    win: "400 app clients smoothly share 40 fast DB lanes with zero traffic-spike crashes.",
    watch: "Raising pool size from 10 to 200 per server usually crashes Postgres with memory exhaustion.",
  },
];

export function IndexingCausesScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CAUSES.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const active = CAUSES[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <div className={s.goalLeft}>
          <span className={s.goalBadge}>End goal</span>
          <p className={s.goalText}>
            Your Orders page takes 4 seconds — master the 3 core pillars that bring it down to 18 ms before touching code!
          </p>
        </div>
      </div>

      <div className={s.grid3} role="tablist" aria-label="3 core database performance pillars">
        {CAUSES.map((item, i) => {
          const isActive = idx === i;
          return (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={s.causeCard}
              data-active={isActive ? "true" : undefined}
              data-point-now={isActive ? "" : undefined}
              data-point-under={isActive ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.causeHead}>
                <span className={s.causeNum}>{item.num}</span>
                <ClayIcon name={item.icon} size={36} />
              </div>
              <b>{item.title}</b>
              <span className={s.causeMeta}>{item.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={`${active.title} at a glance`}>
        <div className={s.detailHead}>
          <div className={s.detailTitle}>
            <ClayIcon name={active.icon} size={30} />
            <b>{active.title} — At a glance</b>
          </div>
          <span className={s.detailTag}>{active.badge}</span>
        </div>

        <div className={s.pointerGrid}>
          <div className={s.pointerBox}>
            <span className={s.pointerLabel}>What it solves</span>
            <span className={s.pointerVal}>{active.what}</span>
          </div>
          <div className={s.pointerBox}>
            <span className={s.pointerLabel}>Everyday analogy</span>
            <span className={s.pointerVal}>{active.analogy}</span>
          </div>
          <div className={s.pointerBox}>
            <span className={s.pointerLabel}>How to spot it</span>
            <span className={s.pointerVal}>{active.spot}</span>
          </div>
          <div className={s.pointerBox}>
            <span className={s.pointerLabel}>First fix</span>
            <span className={s.pointerVal}>{active.fix}</span>
          </div>
        </div>

        <div className={s.calloutRow}>
          <div className={s.winBox}>✓ Big win: {active.win}</div>
          <div className={s.watchBox}>⚠ Watch out: {active.watch}</div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
 * 2. STEP 2 — ANIMATED B-TREE DIAGRAM (Full Scan vs B-Tree, moments: 5)
 * ========================================================================== */

interface BtreeStep {
  label: string;
  tag: string;
  tone?: "bad" | "warn" | "good";
  note: string;
  sql: string;
  anchor: { x: number; y: number };
}

const BTREE_STEPS: BtreeStep[] = [
  {
    label: "1 · Full table scan",
    tag: "1,000,000 checks",
    tone: "bad",
    note: "Without an index, Postgres checks every single row from #1 to #1,000,000 just to find order #742.",
    sql: "SELECT * FROM orders WHERE id = 742;  -- Seq Scan (1,000,000 rows read)",
    anchor: { x: 430, y: 274 },
  },
  {
    label: "2 · B-tree 3-hop jump",
    tag: "3 hops!",
    tone: "good",
    note: "The B-tree splits sorted keys into branches: Root [501..1000] → Branch [701..800] → Leaf #742 → exact table row.",
    sql: "CREATE INDEX idx_orders_id ON orders (id);  -- Index Scan (3 hops)",
    anchor: { x: 540, y: 132 },
  },
  {
    label: "3 · Composite (a, b) order",
    tag: "Left-to-right rule",
    tone: "good",
    note: "A composite index on (user_id, created_at) sorts by user_id first, then date inside each user — fast for both together!",
    sql: "CREATE INDEX idx_user_date ON orders (user_id, created_at DESC);",
    anchor: { x: 356, y: 184 },
  },
  {
    label: "4 · Covering INCLUDE",
    tag: "Index-Only Scan",
    tone: "good",
    note: "Adding INCLUDE (total) stores the price right inside the leaf page so Postgres answers without even opening the main table!",
    sql: "CREATE INDEX idx_cover ON orders (user_id) INCLUDE (total);",
    anchor: { x: 498, y: 204 },
  },
  {
    label: "5 · Write cost trade-off",
    tag: "Faster reads, slower writes",
    tone: "warn",
    note: "Every INSERT or UPDATE must also update every index on that table. Too many unused indexes slow down writes and waste RAM.",
    sql: "INSERT INTO orders VALUES (...);  -- updates Table + Index 1 + Index 2 + Index 3",
    anchor: { x: 186, y: 66 },
  },
];

export function IndexingBtreeScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [viewMode, setViewMode] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BTREE_STEPS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const jumpTo = (i: number) => {
    setViewMode("step");
    pick(i);
  };
  const st = BTREE_STEPS[idx];

  const isScan = idx === 0;
  const isBtree = idx === 1;
  const isComposite = idx === 2;
  const isCovering = idx === 3;
  const isWriteCost = idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.openStage}>
        <div className={s.goalBanner}>
          <div className={s.goalLeft}>
            <span className={s.goalBadge}>End goal</span>
            <p className={s.goalText}>
              Pillar 1 · Indexing: See how a B-tree cuts 1,000,000 row checks down to 3 quick hops — and when an index helps or hurts.
            </p>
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
          <div className={s.storyBoard} role="region" aria-label="All 5 B-tree steps">
            {BTREE_STEPS.map((item, i) => (
              <div
                key={item.label}
                className={s.storyItem}
                data-active={idx === i ? "true" : undefined}
                data-tone={item.tone === "bad" ? "bad" : undefined}
              >
                <span className={s.storyNum}>{i + 1}</span>
                <div className={s.storyContent}>
                  <div className={s.storyHead}>
                    <b>{item.label}</b>
                    <span className={s.storyTag}>{item.tag}</span>
                  </div>
                  <p className={s.storyDesc}>{item.note}</p>
                  <pre className={s.storySql}>{item.sql}</pre>
                </div>
                <button type="button" className={s.storyJump} onClick={() => jumpTo(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className={s.svgWrap}>
            <svg viewBox="0 0 640 310" className={s.svg} role="img" aria-label="B-tree index lookup versus full table scan">
              <defs>
                <path id="bt-scan-path" d="M 102 68 L 102 262 L 548 262" />
                <path id="bt-hop-path" d="M 162 56 L 238 56 L 348 56 L 444 128 L 468 206 L 468 248" />
                <path id="bt-cover-path" d="M 162 56 L 348 56 L 444 128 L 468 206" />
                <path id="bt-write-path" d="M 162 56 L 348 56" />
                <path id="bt-write-tbl" d="M 102 82 L 102 262 L 220 262" />
              </defs>

              {/* Connecting lines (drawn before moving dots and pills) */}
              <g stroke="#cfc5b7" strokeWidth="2" fill="none" strokeDasharray="5 4">
                <line x1="162" y1="56" x2="238" y2="56" />
                <line x1="300" y1="78" x2="225" y2="112" />
                <line x1="382" y1="78" x2="444" y2="112" />
                <line x1="225" y1="152" x2="180" y2="186" />
                <line x1="444" y1="152" x2="360" y2="186" />
                <line x1="468" y1="152" x2="490" y2="186" />
                <line x1="490" y1="226" x2="490" y2="248" />
              </g>

              {/* Active highlighted path */}
              {isScan && (
                <path
                  d="M 102 80 L 102 262 L 548 262"
                  fill="none"
                  stroke="#a8402f"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
              )}
              {(isBtree || isComposite) && (
                <path
                  d="M 162 56 L 348 56 L 444 128 L 468 206 L 468 248"
                  fill="none"
                  stroke="#2e7d32"
                  strokeWidth="3"
                />
              )}
              {isCovering && (
                <path
                  d="M 162 56 L 348 56 L 444 128 L 468 206"
                  fill="none"
                  stroke="#2e7d32"
                  strokeWidth="3"
                />
              )}
              {isWriteCost && (
                <>
                  <path d="M 162 56 L 348 56" fill="none" stroke="#c97a16" strokeWidth="3" />
                  <path d="M 102 82 L 102 262 L 220 262" fill="none" stroke="#c97a16" strokeWidth="3" />
                </>
              )}

              {/* Animated packet dots painted BEFORE node cards & status pills */}
              {isScan && (
                <>
                  <circle r="5.5" fill="#e87a6a" stroke="#2a2622" strokeWidth="1.5">
                    <animateMotion dur="2.6s" repeatCount="indefinite" begin="-0.3s">
                      <mpath href="#bt-scan-path" />
                    </animateMotion>
                  </circle>
                  <circle r="5.5" fill="#e87a6a" stroke="#2a2622" strokeWidth="1.5">
                    <animateMotion dur="2.6s" repeatCount="indefinite" begin="-1.6s">
                      <mpath href="#bt-scan-path" />
                    </animateMotion>
                  </circle>
                </>
              )}
              {(isBtree || isComposite) && (
                <circle r="5.5" fill="#76c070" stroke="#2a2622" strokeWidth="1.5">
                  <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.4s">
                    <mpath href="#bt-hop-path" />
                  </animateMotion>
                </circle>
              )}
              {isCovering && (
                <circle r="5.5" fill="#76c070" stroke="#2a2622" strokeWidth="1.5">
                  <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.3s">
                    <mpath href="#bt-cover-path" />
                  </animateMotion>
                </circle>
              )}
              {isWriteCost && (
                <>
                  <circle r="5.5" fill="#f2b27e" stroke="#2a2622" strokeWidth="1.5">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s">
                      <mpath href="#bt-write-path" />
                    </animateMotion>
                  </circle>
                  <circle r="5.5" fill="#f2b27e" stroke="#2a2622" strokeWidth="1.5">
                    <animateMotion dur="2.0s" repeatCount="indefinite" begin="-0.9s">
                      <mpath href="#bt-write-tbl" />
                    </animateMotion>
                  </circle>
                </>
              )}

              {/* Query Box */}
              <g>
                <rect x="24" y="28" width="142" height="54" rx="12" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
                <image href={ICON_SRC.explain} x="30" y="37" width="32" height="32" className={s.svgIcon3d} />
                <text x="68" y="49" fontSize="11.5" fontWeight="800" fill="#2a2622">
                  {isWriteCost ? "INSERT row" : "SQL Query"}
                </text>
                <text x="68" y="65" fontSize="9.8" fontWeight="700" fill="#3a4c63">
                  {isComposite ? "user=9, date DESC" : isCovering ? "SELECT total" : isWriteCost ? "writes table + 3 idx" : "WHERE id = 742"}
                </text>
              </g>

              {/* B-Tree Root */}
              <g opacity={isScan ? 0.38 : 1}>
                <rect x="238" y="28" width="210" height="50" rx="11" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2" />
                <text x="250" y="47" fontSize="10.5" fontWeight="800" fill="#3d2459">
                  ROOT PAGE (Hop 1)
                </text>
                <rect x="250" y="53" width="88" height="18" rx="5" fill="#fff" stroke="#2a2622" strokeWidth="1.2" />
                <text x="294" y="65" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">
                  1 .. 500
                </text>
                <rect
                  x="346"
                  y="53"
                  width="92"
                  height="18"
                  rx="5"
                  fill={isScan ? "#fff" : "#e2f2d7"}
                  stroke="#2a2622"
                  strokeWidth="1.2"
                />
                <text x="392" y="65" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#214017">
                  501 .. 1000
                </text>
              </g>

              {/* Left Branch (dimmed) */}
              <g opacity={isScan ? 0.35 : 0.45}>
                <rect x="148" y="112" width="146" height="40" rx="10" fill="#fff" stroke="#b9afa2" strokeWidth="1.5" />
                <text x="221" y="129" textAnchor="middle" fontSize="10" fontWeight="800" fill="#5c534a">
                  Branch [1..500]
                </text>
                <text x="221" y="143" textAnchor="middle" fontSize="9" fontWeight="600" fill="#7a7066">
                  skipped completely
                </text>
              </g>

              {/* Right Active Branch */}
              <g opacity={isScan ? 0.38 : 1}>
                <rect
                  x="344"
                  y="112"
                  width="196"
                  height="40"
                  rx="10"
                  fill={isWriteCost ? "#fff3d6" : "#e2f2d7"}
                  stroke="#2a2622"
                  strokeWidth="2"
                />
                <text x="442" y="129" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#2a2622">
                  {isComposite ? "Branch (user=9, dates)" : "Branch [701..800] (Hop 2)"}
                </text>
                <text x="442" y="143" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#3a4a35">
                  {isWriteCost ? "must rebalance split keys" : "narrows 1M rows → 100"}
                </text>
              </g>

              {/* Leaf Nodes */}
              <g opacity={isScan ? 0.35 : 0.45}>
                <rect x="294" y="186" width="112" height="38" rx="9" fill="#fff" stroke="#b9afa2" strokeWidth="1.5" />
                <text x="350" y="203" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5c534a">
                  Leaf 701..740
                </text>
                <text x="350" y="216" textAnchor="middle" fontSize="8.8" fill="#7a7066">
                  skipped
                </text>
              </g>

              <g opacity={isScan ? 0.38 : 1}>
                <rect
                  x="418"
                  y="186"
                  width="184"
                  height="40"
                  rx="10"
                  fill={isCovering ? "#dfebf9" : "#e2f2d7"}
                  stroke="#2a2622"
                  strokeWidth="2"
                />
                <text x="510" y="203" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                  {isCovering ? "Leaf #742 + total=$48" : "Leaf #742 → row ptr (Hop 3)"}
                </text>
                <text x="510" y="217" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">
                  {isCovering ? "Done here! Table untouched" : "points directly to disk page"}
                </text>
              </g>

              {/* Table Heap Row Bar at bottom */}
              <g>
                <rect
                  x="64"
                  y="248"
                  width="540"
                  height="44"
                  rx="11"
                  fill={isScan ? "#fce0dc" : isCovering ? "#f8f4ee" : "#fff3d6"}
                  stroke={isScan ? "#a8402f" : "#2a2622"}
                  strokeWidth="2"
                  strokeDasharray={isCovering ? "5 4" : undefined}
                />
                <text x="80" y="267" fontSize="11" fontWeight="800" fill={isScan ? "#a8402f" : "#2a2622"}>
                  orders table (1,000,000 rows on disk)
                </text>
                <text x="80" y="282" fontSize="9.5" fontWeight="700" fill="#5c534a">
                  {isScan
                    ? "Row #1 → #2 → #3 → ... → #742 → ... → #1,000,000 (every page scanned!)"
                    : isCovering
                    ? "0 table reads! Covering index already carried the total column."
                    : "Jumps straight to Row #742 — ignores the other 999,999 rows."}
                </text>
                <rect
                  x="452"
                  y="256"
                  width="138"
                  height="28"
                  rx="8"
                  fill={isScan ? "#a8402f" : "#2a2622"}
                />
                <text x="521" y="274" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#fff">
                  {isScan ? "1,000,000 checks" : isWriteCost ? "4x write work" : "3 hops · ~4 ms"}
                </text>
              </g>

              {/* Dynamic PanelLink anchor (2x2 invisible rect, 6px clear of labels) */}
              <rect x={st.anchor.x} y={st.anchor.y} width="2" height="2" fill="none" data-point-now="" />
            </svg>
          </div>
        )}
      </div>

      {viewMode === "step" && (
        <>
          <div className={s.footerBar}>
            <div className={s.pillGroup} role="group" aria-label="B-tree step selector">
              {BTREE_STEPS.map((item, i) => (
                <button
                  key={item.label}
                  type="button"
                  className={s.footerPill}
                  data-tone={item.tone}
                  aria-pressed={idx === i}
                  onClick={() => pick(i)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className={s.footerNote}>{st.note}</div>
          </div>

          <div className={s.dotLegend} aria-hidden>
            <span>
              <i className={s.legDot} style={{ background: "#e87a6a" }} />
              Full table scan
            </span>
            <span>
              <i className={s.legDot} style={{ background: "#76c070" }} />
              B-tree 3-hop jump
            </span>
            <span>
              <i className={s.legDot} style={{ background: "#f2b27e" }} />
              Write index update
            </span>
          </div>
        </>
      )}
    </div>
  );
}

/* ==========================================================================
 * 3. STEP 3 — WHITE PREPDB FLYING ROWS + OFFSET VS KEYSET (moments: 4)
 * ========================================================================== */

interface PagingCue {
  label: string;
  who: string;
  tag: string;
  tone: "ok" | "warn" | "bad";
  watch: string;
  why: string;
  sql: string;
  useResultPoint?: boolean;
}

const PAGING_CUES: PagingCue[] = [
  {
    label: "1 · Raw orders scan",
    who: "Read source",
    tag: "Unordered table",
    tone: "ok",
    watch: "Watch the stored orders rows: rows sit in insertion order, NOT sorted by newest or price.",
    why: "Without an index or sort, Postgres has no idea which rows belong on Page 1.",
    sql: "SELECT id, label, total FROM orders;",
  },
  {
    label: "2 · ORDER BY sort",
    who: "Sort working rows",
    tag: "ORDER BY DESC",
    tone: "warn",
    watch: "Watch the working rows fly into ranked order while the stored orders table never moves.",
    why: "Sorting millions of rows in memory on every page click burns CPU unless an index already matches ORDER BY.",
    sql: "SELECT id, label, total FROM orders ORDER BY total DESC, id ASC;",
  },
  {
    label: "3 · LIMIT / OFFSET (slow!)",
    who: "OFFSET throw-away",
    tag: "Gets slower on deep pages",
    tone: "bad",
    watch: "Notice OFFSET still counts and throws away every skipped row before handing you the page!",
    why: "Page 1 is fast, but OFFSET 50,000 forces Postgres to walk 50,020 rows just to return 20.",
    sql: "SELECT id, label, total FROM orders ORDER BY id DESC LIMIT 20 OFFSET 50000;",
    useResultPoint: true,
  },
  {
    label: "4 · Keyset WHERE id < last",
    who: "Keyset cursor",
    tag: "3-hop jump · constant time",
    tone: "ok",
    watch: "Instead of counting 50,000 skipped rows, remember the last seen id and jump straight past it!",
    why: "Page 1 and Page 5,000 both take ~3 ms because B-tree seeks straight to id < last_id.",
    sql: "SELECT id, label, total FROM orders WHERE id < 8421 ORDER BY id DESC LIMIT 20;",
    useResultPoint: true,
  },
];

export function IndexingPagingScene({
  at,
  orderPageDb,
  onPick,
}: {
  at: number;
  orderPageDb: DatabaseLesson;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [viewMode, setViewMode] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PAGING_CUES.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const jumpTo = (i: number) => {
    setViewMode("step");
    pick(i);
  };

  const totalDbFrames = useMemo(() => {
    const pageFrames = orderPageDb.page ? 3 : 0;
    const scenarioFrames = (orderPageDb.scenarios ?? []).reduce((sum, sc) => sum + sc.frames.length, 0);
    return Math.max(1, pageFrames + scenarioFrames);
  }, [orderPageDb]);

  const clampedFrame = Math.min(idx, totalDbFrames - 1);
  const cue = PAGING_CUES[idx];
  const tableName = orderPageDb.page?.table ?? orderPageDb.scenarios?.[0]?.frames[0]?.tables[0]?.name ?? "orders";
  const pointTable = cue.useResultPoint ? "result" : tableName;

  const control: Reveal = {
    opened: firstIds(clampedFrame + 1),
    setOpened: (ids) => pick(Math.min(PAGING_CUES.length - 1, Math.max(0, ids.length - 1))),
  };

  return (
    <div className={s.wrap}>
      <div className={s.openStage}>
        <div className={s.goalBanner}>
          <div className={s.goalLeft}>
            <span className={s.goalBadge}>Big picture</span>
            <p className={s.goalText}>
              Pillar 2 · Query Optimization: Watch how rows sort and slice into pages — and why OFFSET slows down while Keyset stays instant!
            </p>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "step"} onClick={() => setViewMode("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "all"} onClick={() => setViewMode("all")}>
              See all 4 steps
            </button>
          </div>
        </div>

        {viewMode === "all" ? (
          <div className={s.storyBoard} role="region" aria-label="All 4 pagination steps">
            {PAGING_CUES.map((item, i) => (
              <div
                key={item.label}
                className={s.storyItem}
                data-active={idx === i ? "true" : undefined}
                data-tone={item.tone === "bad" ? "bad" : undefined}
              >
                <span className={s.storyNum}>{i + 1}</span>
                <div className={s.storyContent}>
                  <div className={s.storyHead}>
                    <b>{item.label}</b>
                    <span className={s.storyTag}>{item.tag}</span>
                  </div>
                  <p className={s.storyDesc}>
                    {item.watch} ({item.why})
                  </p>
                  <pre className={s.storySql}>{item.sql}</pre>
                </div>
                <button type="button" className={s.storyJump} onClick={() => jumpTo(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className={s.spotBar} data-tone={cue.tone} role="note" aria-live="polite">
              <span className={s.spotBadge}>Look here first</span>
              <div className={s.spotBody}>
                <b>{cue.watch}</b>
                <span>Why it matters: {cue.why}</span>
              </div>
            </div>

            <PrepDB
              spec={orderPageDb}
              paused
              speed={1}
              control={control}
              appearance="white"
              hideControls
              sqlWho={cue.who}
              sqlTag={cue.tag}
              sqlTone={cue.tone}
              pointTable={pointTable}
              fitAll
              zoom={1.12}
            />

            <div className={s.compareStrip} aria-label="Offset versus Keyset pagination">
              <div className={s.compareCard} data-active={idx === 2 ? "true" : undefined} data-tone="bad">
                <div className={s.compareHead}>
                  <b>OFFSET pagination</b>
                  <span className={s.comparePill} data-tone="bad">
                    O(N) throw-away
                  </span>
                </div>
                <div className={s.compareCode}>ORDER BY id DESC LIMIT 20 OFFSET 50000</div>
                <p className={s.compareNote}>
                  Reads and discards 50,000 rows every single time. Also duplicates or skips rows when new orders arrive!
                </p>
              </div>

              <div className={s.compareCard} data-active={idx === 3 ? "true" : undefined} data-tone="good">
                <div className={s.compareHead}>
                  <b>Keyset (cursor) pagination</b>
                  <span className={s.comparePill} data-tone="good">
                    O(log N) · 3 hops!
                  </span>
                </div>
                <div className={s.compareCode}>WHERE id &lt; 8421 ORDER BY id DESC LIMIT 20</div>
                <p className={s.compareNote}>
                  B-tree jumps straight to id 8420 and grabs 20 rows. Page 5,000 is just as fast as Page 1!
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {viewMode === "step" && (
        <div className={s.footerBar}>
          <div className={s.pillGroup} role="group" aria-label="Pagination step selector">
            {PAGING_CUES.map((item, i) => (
              <button
                key={item.label}
                type="button"
                className={s.footerPill}
                data-tone={item.tone === "bad" ? "bad" : item.tone === "warn" ? "warn" : undefined}
                aria-pressed={idx === i}
                onClick={() => pick(i)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className={s.footerNote}>{cue.why}</div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
 * 4. STEP 4 — N+1 LOOP (51 TRIPS) VS BATCHED (2 TRIPS) & TRAPS (moments: 4)
 * ========================================================================== */

interface Nplus1Step {
  label: string;
  tag: string;
  tone?: "bad" | "good" | "warn";
  note: string;
  sql: string;
  anchor: { x: number; y: number };
}

const NPLUS1_STEPS: Nplus1Step[] = [
  {
    label: "1 · N+1 trap (51 trips)",
    tag: "51 network round trips",
    tone: "bad",
    note: "1 query loads 50 orders, then a for-loop fires 50 separate customer queries. Each is fast (2 ms), yet 51 trips stall the page!",
    sql: "SELECT * FROM orders LIMIT 50;  -- 1 trip\n-- loop 50 times: SELECT name FROM users WHERE id = ?;  -- +50 trips!",
    anchor: { x: 318, y: 122 },
  },
  {
    label: "2 · Batched fix (2 trips!)",
    tag: "2 round trips total",
    tone: "good",
    note: "Collect all 50 user IDs in memory and send ONE WHERE id IN (...) query — or use a single SQL JOIN.",
    sql: "SELECT * FROM orders LIMIT 50;  -- trip 1\nSELECT id, name FROM users WHERE id IN (101, 102, ... 150);  -- trip 2!",
    anchor: { x: 470, y: 204 },
  },
  {
    label: "3 · LIKE '%abc' & LOWER() traps",
    tag: "Index silently skipped",
    tone: "warn",
    note: "A B-tree sorts by the start of the text. Wrapping email in LOWER(email) or starting LIKE with % hides the sort order.",
    sql: "BAD:  WHERE LOWER(email) = 'a@b.com'  |  WHERE name LIKE '%shoe'\nGOOD: Functional index on LOWER(email) |  LIKE 'shoe%' (prefix only)",
    anchor: { x: 208, y: 214 },
  },
  {
    label: "4 · Wrong column order (b without a)",
    tag: "Leftmost prefix rule",
    tone: "warn",
    note: "An index on (user_id, created_at) groups dates inside each user. Filtering by created_at alone forces a full scan!",
    sql: "INDEX (user_id, created_at)\nOK: WHERE user_id = 9 AND created_at > ...  |  MISS: WHERE created_at > ...",
    anchor: { x: 518, y: 110 },
  },
];

export function IndexingNplus1Scene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [viewMode, setViewMode] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), NPLUS1_STEPS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const jumpTo = (i: number) => {
    setViewMode("step");
    pick(i);
  };
  const st = NPLUS1_STEPS[idx];

  const isLoop = idx === 0;
  const isBatch = idx === 1;
  const isFuncTrap = idx === 2;
  const isOrderTrap = idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.openStage}>
        <div className={s.goalBanner}>
          <div className={s.goalLeft}>
            <span className={s.goalBadge}>End goal</span>
            <p className={s.goalText}>
              Pillar 2 · Query Optimization: Stop death by 50 tiny database trips — and catch the 2 sneaky SQL habits that break a working index.
            </p>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "step"} onClick={() => setViewMode("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "all"} onClick={() => setViewMode("all")}>
              See all 4 steps
            </button>
          </div>
        </div>

        {viewMode === "all" ? (
          <div className={s.storyBoard} role="region" aria-label="All 4 N+1 and query trap steps">
            {NPLUS1_STEPS.map((item, i) => (
              <div
                key={item.label}
                className={s.storyItem}
                data-active={idx === i ? "true" : undefined}
                data-tone={item.tone === "bad" ? "bad" : undefined}
              >
                <span className={s.storyNum}>{i + 1}</span>
                <div className={s.storyContent}>
                  <div className={s.storyHead}>
                    <b>{item.label}</b>
                    <span className={s.storyTag}>{item.tag}</span>
                  </div>
                  <p className={s.storyDesc}>{item.note}</p>
                  <pre className={s.storySql}>{item.sql}</pre>
                </div>
                <button type="button" className={s.storyJump} onClick={() => jumpTo(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className={s.svgWrap}>
            <svg viewBox="0 0 640 280" className={s.svg} role="img" aria-label="N+1 query storm versus batched queries and SQL traps">
              <defs>
                <path id="np-lane-1" d="M 156 82 L 484 82" />
                <path id="np-lane-2" d="M 156 108 L 484 108" />
                <path id="np-lane-3" d="M 156 134 L 484 134" />
                <path id="np-lane-4" d="M 156 160 L 484 160" />
                <path id="np-batch-1" d="M 156 188 L 484 188" />
                <path id="np-batch-2" d="M 156 220 L 484 220" />
              </defs>

              {/* Top lane: N+1 51 trips */}
              <g opacity={isBatch ? 0.35 : 1}>
                <rect x="20" y="34" width="600" height="114" rx="13" fill={isLoop ? "#fff6f5" : "#faf7f2"} stroke={isLoop ? "#a8402f" : "#dfd5c8"} strokeWidth="1.6" />
                <text x="34" y="54" fontSize="11" fontWeight="800" fill={isLoop ? "#a8402f" : "#5c534a"}>
                  {isOrderTrap ? "WRONG ORDER · Index is (user_id, created_at)" : "N+1 LOOP · 1 orders query + 50 user queries"}
                </text>

                {/* Wires */}
                <line x1="156" y1="82" x2="484" y2="82" stroke={isLoop ? "#a8402f" : "#c7bdb0"} strokeWidth="2" strokeDasharray="4 4" />
                <line x1="156" y1="108" x2="484" y2="108" stroke={isLoop ? "#a8402f" : "#c7bdb0"} strokeWidth="2" strokeDasharray="4 4" />
                <line x1="156" y1="134" x2="484" y2="134" stroke={isLoop ? "#a8402f" : "#c7bdb0"} strokeWidth="2" strokeDasharray="4 4" />
              </g>

              {/* Bottom lane: Batched 2 trips / Trap Fix */}
              <g opacity={isLoop ? 0.35 : 1}>
                <rect x="20" y="160" width="600" height="98" rx="13" fill={isBatch ? "#f4fbf0" : isFuncTrap ? "#fffaf0" : "#faf7f2"} stroke={isBatch ? "#2a2622" : "#dfd5c8"} strokeWidth="1.6" />
                <text x="34" y="180" fontSize="11" fontWeight="800" fill={isBatch ? "#214017" : "#5c534a"}>
                  {isFuncTrap
                    ? "FUNCTION / WILDCARD TRAP · B-tree order hidden!"
                    : "BATCHED FIX · 1 orders query + 1 WHERE id IN (...)"}
                </text>
                <line x1="156" y1="204" x2="484" y2="204" stroke={isBatch ? "#2e7d32" : "#c7bdb0"} strokeWidth="2.5" />
                <line x1="156" y1="232" x2="484" y2="232" stroke={isBatch ? "#2e7d32" : "#c7bdb0"} strokeWidth="2.5" />
              </g>

              {/* Animated packet dots painted BEFORE boxes & status pills */}
              {(isLoop || isOrderTrap) && (
                <>
                  <circle r="4.8" fill="#e87a6a" stroke="#2a2622" strokeWidth="1.3">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s">
                      <mpath href="#np-lane-1" />
                    </animateMotion>
                  </circle>
                  <circle r="4.8" fill="#e87a6a" stroke="#2a2622" strokeWidth="1.3">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s">
                      <mpath href="#np-lane-2" />
                    </animateMotion>
                  </circle>
                  <circle r="4.8" fill="#e87a6a" stroke="#2a2622" strokeWidth="1.3">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-1.1s">
                      <mpath href="#np-lane-3" />
                    </animateMotion>
                  </circle>
                </>
              )}
              {(isBatch || isFuncTrap) && (
                <>
                  <circle r="5.5" fill={isFuncTrap ? "#f2b27e" : "#76c070"} stroke="#2a2622" strokeWidth="1.5">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.3s">
                      <mpath href="#np-batch-1" />
                    </animateMotion>
                  </circle>
                  <circle r="5.5" fill={isFuncTrap ? "#f2b27e" : "#76c070"} stroke="#2a2622" strokeWidth="1.5">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s">
                      <mpath href="#np-batch-2" />
                    </animateMotion>
                  </circle>
                </>
              )}

              {/* Left App Box */}
              <rect x="34" y="68" width="124" height="168" rx="12" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
              <image href={ICON_SRC.batch} x="76" y="84" width="40" height="40" className={s.svgIcon3d} />
              <text x="96" y="142" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">
                Orders API
              </text>
              <text x="96" y="158" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#3a4c63">
                {isLoop ? "for (o of 50)" : isBatch ? "collect 50 IDs" : isFuncTrap ? "LOWER(email)" : "created_at > ?"}
              </text>
              <rect x="46" y="176" width="100" height="24" rx="7" fill="#fff" stroke="#2a2622" strokeWidth="1.3" />
              <text x="96" y="192" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={isBatch ? "#214017" : "#a8402f"}>
                {isLoop ? "51 trips · 620ms" : isBatch ? "2 trips · 18ms" : isFuncTrap ? "Seq Scan!" : "Index miss!"}
              </text>

              {/* Center Status Pills (painted AFTER dots!) */}
              <g opacity={isBatch ? 0.35 : 1}>
                <rect x="218" y="70" width="204" height="22" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                <text x="320" y="85" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">
                  {isOrderTrap ? "Skips 1st col (user_id) → full scan" : "user #1 · user #2 · ... · user #50"}
                </text>
                <rect x="234" y="98" width="172" height="20" rx="10" fill="#fff" stroke="#2a2622" strokeWidth="1.2" />
                <text x="320" y="112" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                  {isOrderTrap ? "Fix: index (created_at, user_id)" : "50 tiny round trips pile up!"}
                </text>
              </g>

              <g opacity={isLoop ? 0.35 : 1}>
                <rect x="210" y="192" width="220" height="24" rx="12" fill={isFuncTrap ? "#fff3d6" : "#e2f2d7"} stroke="#2a2622" strokeWidth="1.5" />
                <text x="320" y="208" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                  {isFuncTrap ? "LIKE '%shoe' cannot jump in B-tree" : "WHERE id IN (101, 102, ... 150)"}
                </text>
                <rect x="236" y="222" width="168" height="20" rx="10" fill="#fff" stroke="#2a2622" strokeWidth="1.2" />
                <text x="320" y="236" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">
                  {isFuncTrap ? "Fix: prefix LIKE 'shoe%' or trigram" : "All 50 rows returned in 1 hop!"}
                </text>
              </g>

              {/* Right Postgres DB Box */}
              <rect x="484" y="68" width="122" height="168" rx="12" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2" />
              <image href={ICON_SRC.btree} x="525" y="84" width="40" height="40" className={s.svgIcon3d} />
              <text x="545" y="142" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#3d2459">
                Postgres DB
              </text>
              <text x="545" y="158" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5c4a72">
                {isBatch ? "1 bulk index lookup" : isLoop ? "51 lock/parse cycles" : "falls back to scan"}
              </text>
              <rect x="498" y="176" width="94" height="24" rx="7" fill={isBatch ? "#e2f2d7" : "#fce0dc"} stroke="#2a2622" strokeWidth="1.3" />
              <text x="545" y="192" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={isBatch ? "#214017" : "#a8402f"}>
                {isBatch ? "10x faster!" : "CPU + latency"}
              </text>

              {/* Dynamic PanelLink anchor */}
              <rect x={st.anchor.x} y={st.anchor.y} width="2" height="2" fill="none" data-point-now="" />
            </svg>
          </div>
        )}
      </div>

      {viewMode === "step" && (
        <>
          <div className={s.footerBar}>
            <div className={s.pillGroup} role="group" aria-label="N+1 and SQL traps selector">
              {NPLUS1_STEPS.map((item, i) => (
                <button
                  key={item.label}
                  type="button"
                  className={s.footerPill}
                  data-tone={item.tone}
                  aria-pressed={idx === i}
                  onClick={() => pick(i)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className={s.footerNote}>{st.note}</div>
          </div>

          <div className={s.dotLegend} aria-hidden>
            <span>
              <i className={s.legDot} style={{ background: "#e87a6a" }} />
              N+1 loop storm
            </span>
            <span>
              <i className={s.legDot} style={{ background: "#76c070" }} />
              Batched IN / JOIN
            </span>
            <span>
              <i className={s.legDot} style={{ background: "#f2b27e" }} />
              Index-breaking SQL trap
            </span>
          </div>
        </>
      )}
    </div>
  );
}

/* ==========================================================================
 * 5. STEP 5 — CONNECTION POOL DOORWAY + TOP-LEFT METRICS (moments: 4)
 * ========================================================================== */

interface PoolPreset {
  label: string;
  tone: "good" | "warn" | "bad";
  apps: string;
  poolPerApp: string;
  dbLanes: string;
  avgWait: string;
  laneFill: string;
  queueText: string;
  dbStatus: string;
  note: string;
  anchor: { x: number; y: number };
}

const POOL_PRESETS: PoolPreset[] = [
  {
    label: "1 · Healthy (10 ms)",
    tone: "good",
    apps: "4 servers",
    poolPerApp: "10 conns",
    dbLanes: "40 / 100",
    avgWait: "10 ms",
    laneFill: "#e2f2d7",
    queueText: "0 waiting · smooth flow",
    dbStatus: "CPU 28% · healthy",
    note: "Fast 5 ms indexed queries enter a lane, grab rows, and free the lane immediately for the next user.",
    anchor: { x: 320, y: 112 },
  },
  {
    label: "2 · Slow query jams pool!",
    tone: "bad",
    apps: "4 servers",
    poolPerApp: "10 conns",
    dbLanes: "40 / 40 FULL",
    avgWait: "4,200 ms",
    laneFill: "#fce0dc",
    queueText: "68 requests stuck at door!",
    dbStatus: "Lanes blocked by 3 s scans",
    note: "One unindexed 3-second query holds all 40 lanes hostage — even fast login queries time out waiting in line!",
    anchor: { x: 186, y: 158 },
  },
  {
    label: "3 · Huge pool crashes DB",
    tone: "bad",
    apps: "10 servers",
    poolPerApp: "50 conns",
    dbLanes: "500 conns!",
    avgWait: "OOM / 503",
    laneFill: "#fce0dc",
    queueText: "Too many open lanes!",
    dbStatus: "CPU 100% · RAM thrash",
    note: "Setting pool = 50 on 10 app servers opens 500 Postgres processes (~10 MB each + lock contention), crashing the database.",
    anchor: { x: 526, y: 146 },
  },
  {
    label: "4 · PgBouncer multiplexing",
    tone: "good",
    apps: "20 servers",
    poolPerApp: "20 → Bouncer",
    dbLanes: "40 shared",
    avgWait: "14 ms",
    laneFill: "#dfebf9",
    queueText: "400 clients share 40 lanes",
    dbStatus: "CPU 35% · rock solid",
    note: "PgBouncer sits in front of Postgres in transaction pooling mode: 400 app connections share just 40 fast DB lanes.",
    anchor: { x: 344, y: 204 },
  },
];

export function IndexingPoolScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), POOL_PRESETS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const p = POOL_PRESETS[idx];

  const isJam = idx === 1;
  const isCrash = idx === 2;
  const isBouncer = idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.openStage}>
        <div className={s.goalBanner}>
          <div className={s.goalLeft}>
            <span className={s.goalBadge}>End goal</span>
            <p className={s.goalText}>
              Pillar 3 · Connection Pooling: See why database connections are a finite doorway — and how pool math prevents sudden traffic-spike outages.
            </p>
          </div>
        </div>

        {/* Compact top-left headerMetrics inside openStage */}
        <div className={s.headerMetrics} role="status" aria-label="Connection pool metrics">
          <div className={s.metricChip}>
            <span className={s.metricLabel}>App servers</span>
            <span className={s.metricVal}>{p.apps}</span>
          </div>
          <div className={s.metricChip}>
            <span className={s.metricLabel}>Pool / app</span>
            <span className={s.metricVal}>{p.poolPerApp}</span>
          </div>
          <div className={s.metricChip} data-tone={p.tone}>
            <span className={s.metricLabel}>DB lanes</span>
            <span className={s.metricVal}>{p.dbLanes}</span>
          </div>
          <div className={s.metricChip} data-tone={p.tone}>
            <span className={s.metricLabel}>Avg wait</span>
            <span className={s.metricVal}>{p.avgWait}</span>
          </div>
        </div>

        <div className={s.svgWrap}>
          <svg viewBox="0 0 640 245" className={s.svg} role="img" aria-label="Connection pool doorway and database lanes">
            <defs>
              <path id="pl-lane-a" d="M 136 86 L 244 86 L 470 86" />
              <path id="pl-lane-b" d="M 136 124 L 244 124 L 470 124" />
              <path id="pl-lane-c" d="M 136 162 L 244 162 L 470 162" />
            </defs>

            {/* Connecting tracks */}
            <line x1="136" y1="86" x2="470" y2="86" stroke={isJam || isCrash ? "#c95b49" : "#b9afa2"} strokeWidth="2.2" strokeDasharray="5 4" />
            <line x1="136" y1="124" x2="470" y2="124" stroke={isJam || isCrash ? "#c95b49" : "#b9afa2"} strokeWidth="2.2" strokeDasharray="5 4" />
            <line x1="136" y1="162" x2="470" y2="162" stroke={isJam || isCrash ? "#c95b49" : "#b9afa2"} strokeWidth="2.2" strokeDasharray="5 4" />

            {/* Animated request dots painted BEFORE pills/boxes */}
            <circle r="5.2" fill={isJam || isCrash ? "#e87a6a" : "#76c070"} stroke="#2a2622" strokeWidth="1.4">
              <animateMotion dur={isJam ? "4.6s" : "1.8s"} repeatCount="indefinite" begin="-0.3s">
                <mpath href="#pl-lane-a" />
              </animateMotion>
            </circle>
            <circle r="5.2" fill={isJam || isCrash ? "#e87a6a" : "#76c070"} stroke="#2a2622" strokeWidth="1.4">
              <animateMotion dur={isJam ? "4.6s" : "1.8s"} repeatCount="indefinite" begin="-1.1s">
                <mpath href="#pl-lane-b" />
              </animateMotion>
            </circle>
            <circle r="5.2" fill={isJam || isCrash ? "#e87a6a" : "#76c070"} stroke="#2a2622" strokeWidth="1.4">
              <animateMotion dur={isJam ? "4.6s" : "1.8s"} repeatCount="indefinite" begin="-1.9s">
                <mpath href="#pl-lane-c" />
              </animateMotion>
            </circle>

            {/* Incoming App Requests */}
            <rect x="20" y="48" width="122" height="152" rx="13" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="81" y="72" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">
              App Servers
            </text>
            <text x="81" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#3a4c63">
              {p.apps}
            </text>
            <rect x="32" y="106" width="98" height="40" rx="8" fill="#fff" stroke="#2a2622" strokeWidth="1.3" />
            <text x="81" y="123" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={isJam || isCrash ? "#a8402f" : "#214017"}>
              {isJam ? "68 queued!" : isCrash ? "500 open!" : isBouncer ? "400 clients" : "steady traffic"}
            </text>
            <text x="81" y="138" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5c534a">
              {isJam ? "waiting 4.2 s" : isCrash ? "50 × 10 pods" : isBouncer ? "tiny wait" : "10 ms avg"}
            </text>
            <text x="81" y="182" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1f3c63">
              Pool: {p.poolPerApp}
            </text>

            {/* Connection Pool Doorway / PgBouncer */}
            <rect
              x="212"
              y="34"
              width="210"
              height="178"
              rx="14"
              fill={p.laneFill}
              stroke={isJam || isCrash ? "#a8402f" : "#2a2622"}
              strokeWidth="2"
            />
            <image href={ICON_SRC.pool} x="224" y="44" width="32" height="32" className={s.svgIcon3d} />
            <text x="262" y="58" fontSize="11.2" fontWeight="800" fill="#2a2622">
              {isBouncer ? "PgBouncer Pooler" : "Connection Pool"}
            </text>
            <text x="262" y="72" fontSize="9.2" fontWeight="700" fill="#4f473f">
              {isBouncer ? "Transaction multiplexing" : "Finite doorway lanes"}
            </text>

            {/* 3 visual lane pills inside pool */}
            <rect x="228" y="84" width="178" height="24" rx="8" fill="#fff" stroke="#2a2622" strokeWidth="1.3" />
            <text x="317" y="100" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={isJam || isCrash ? "#a8402f" : "#214017"}>
              {isJam ? "Lane 1: BLOCKED (3 s scan)" : isCrash ? "Lane 1..200: thrashing" : "Lane 1: 5 ms query → free"}
            </text>

            <rect x="228" y="116" width="178" height="24" rx="8" fill="#fff" stroke="#2a2622" strokeWidth="1.3" />
            <text x="317" y="132" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={isJam || isCrash ? "#a8402f" : "#214017"}>
              {isJam ? "Lane 2: BLOCKED (3 s scan)" : isCrash ? "Lane 201..400: lock wait" : "Lane 2: 4 ms query → free"}
            </text>

            <rect x="228" y="148" width="178" height="24" rx="8" fill="#fff" stroke="#2a2622" strokeWidth="1.3" />
            <text x="317" y="164" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={isJam || isCrash ? "#a8402f" : "#214017"}>
              {isJam ? "Lane 3: BLOCKED (3 s scan)" : isCrash ? "Lane 401..500: OOM risk" : isBouncer ? "Reused across 400 clients" : "Lane 3: idle & ready"}
            </text>

            <rect x="236" y="180" width="162" height="22" rx="11" fill="#2a2622" />
            <text x="317" y="195" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#fff">
              {p.queueText}
            </text>

            {/* Postgres DB Server */}
            <rect
              x="472"
              y="48"
              width="148"
              height="152"
              rx="13"
              fill={isCrash ? "#fce0dc" : "#f2eaf9"}
              stroke={isCrash ? "#a8402f" : "#2a2622"}
              strokeWidth="2"
            />
            <image href={ICON_SRC.btree} x="526" y="60" width="38" height="38" className={s.svgIcon3d} />
            <text x="546" y="114" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={isCrash ? "#a8402f" : "#3d2459"}>
              Postgres DB
            </text>
            <text x="546" y="130" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">
              {p.dbLanes}
            </text>
            <rect x="484" y="144" width="124" height="28" rx="8" fill="#fff" stroke={isCrash ? "#a8402f" : "#2a2622"} strokeWidth="1.3" />
            <text x="546" y="162" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={isJam || isCrash ? "#a8402f" : "#214017"}>
              {p.dbStatus}
            </text>

            {/* Dynamic PanelLink anchor */}
            <rect x={p.anchor.x} y={p.anchor.y} width="2" height="2" fill="none" data-point-now="" />
          </svg>
        </div>
      </div>

      <div className={s.footerBar}>
        <div className={s.pillGroup} role="group" aria-label="Connection pool preset">
          {POOL_PRESETS.map((item, i) => (
            <button
              key={item.label}
              type="button"
              className={s.footerPill}
              data-tone={item.tone}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className={s.footerNote}>{p.note}</div>
      </div>

      <div className={s.dotLegend} aria-hidden>
        <span>
          <i className={s.legDot} style={{ background: "#76c070" }} />
          Fast request cycling lanes
        </span>
        <span>
          <i className={s.legDot} style={{ background: "#e87a6a" }} />
          Blocked / queued request
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
 * 6. STEP 6 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

interface WhiteboardMode {
  tab: string;
  question: string;
  shortAnswer: string;
  sayPointing: string;
  anchor: { x: number; y: number };
}

const WHITEBOARD_MODES: WhiteboardMode[] = [
  {
    tab: "Full flow",
    question: "Walk through fixing a 4-second Orders API end to end",
    shortAnswer: "Attack the 3 pillars in order: Database Indexing (B-tree), Query Optimization (EXPLAIN, Batch N+1, Keyset), and Connection Pooling (PgBouncer).",
    sayPointing: "I fix a 4-second Orders API using 3 pillars: B-tree indexing for 3-hop lookups, query optimization (EXPLAIN, batching, Keyset), and capped connection pooling with PgBouncer.",
    anchor: { x: 102, y: 56 },
  },
  {
    tab: "Q1 · Indexing",
    question: "We added an index — why is Postgres still slow, and why not index every column?",
    shortAnswer: "Check leftmost (a, b) order, functions like LOWER(email), or leading LIKE '%x'. Only index hot paths because every INSERT/UPDATE must update every index.",
    sayPointing: "Point at Pillar 1 (Database Indexing): match composite (a, b) order left-to-right, use INCLUDE for index-only reads, and skip unused indexes to avoid write overhead.",
    anchor: { x: 438, y: 12 },
  },
  {
    tab: "Q2 · Query Opt",
    question: "Each SQL query takes 2 ms, so why is the Orders page still taking 600+ ms?",
    shortAnswer: "Classic N+1 loop: 1 orders query plus 50 per-row user queries in code. Confirm with EXPLAIN/logs, then batch into one WHERE id IN (...) or SQL JOIN.",
    sayPointing: "Point at Pillar 2 (Query Optimization): always run EXPLAIN ANALYZE first, then collapse 51 tiny N+1 round trips into 2 batched trips with IN or JOIN.",
    anchor: { x: 438, y: 88 },
  },
  {
    tab: "Q3 · Keyset",
    question: "Page 1 loads in 15 ms, so why does Page 500 take 3 seconds?",
    shortAnswer: "OFFSET 10,000 still scans and throws away 10,000 rows. Switch to Keyset cursor pagination (WHERE id < last_id LIMIT 20) for constant 3-hop speed.",
    sayPointing: "Point at Pillar 2 (Keyset): OFFSET discards skipped rows linearly; Keyset jumps straight past the last seen cursor in 3 hops so Page 5,000 matches Page 1.",
    anchor: { x: 614, y: 127 },
  },
  {
    tab: "Q4 · Pool math",
    question: "Traffic doubled and requests time out — should we raise pool size to 200?",
    shortAnswer: "No! 10 pods × 200 = 2,000 connections will crash Postgres. Fix slow queries first, keep pods × pool ≤ max_connections, and multiplex with PgBouncer.",
    sayPointing: "Point at Pillar 3 (Connection Pooling): raising pools crashes Postgres via RAM and lock contention — cap DB lanes and put PgBouncer in transaction pooling mode.",
    anchor: { x: 438, y: 166 },
  },
];

const PITCH_TEXT =
  "When an Orders API slows to 4 seconds, I diagnose across 3 pillars instead of guessing. First, under Database Indexing, I check EXPLAIN ANALYZE to replace full scans with a composite B-tree (a, b) or covering INCLUDE index without over-indexing write-heavy tables. Second, under Query Optimization, I eliminate N+1 loops with batched IN or JOIN queries and swap deep OFFSET for Keyset cursors. Third, under Connection Pooling, I enforce pods × pool ≤ DB max_connections and add PgBouncer so traffic spikes never starve Postgres.";

const MEMORY_PILLS = [
  "1 · B-tree = 3 hops",
  "Leftmost (a, b) + INCLUDE",
  "2 · EXPLAIN ANALYZE first",
  "Batch N+1 → 2 trips",
  "Keyset > OFFSET",
  "3 · pods × pool ≤ max",
];

export function IndexingInterviewScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), WHITEBOARD_MODES.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const mode = WHITEBOARD_MODES[idx];

  const showIndexing = idx === 0 || idx === 1;
  const showQueryOpt = idx === 0 || idx === 2 || idx === 3;
  const showPool = idx === 0 || idx === 4;

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(PITCH_TEXT).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={s.wrap}>
      <div className={s.openStage}>
        <div className={s.goalBanner}>
          <div className={s.goalLeft}>
            <span className={s.goalBadge}>Interview whiteboard</span>
            <p className={s.goalText}>
              Point to one clean 3-pillar drawing during interviews — click any follow-up tab to spotlight that exact pillar.
            </p>
          </div>
        </div>

        {/* Single-line 5 synced whiteboard tabs */}
        <div className={s.pillGroup} role="tablist" aria-label="Interview whiteboard focus">
          {WHITEBOARD_MODES.map((m, i) => (
            <button
              key={m.tab}
              type="button"
              role="tab"
              aria-selected={idx === i}
              aria-pressed={idx === i}
              className={s.footerPill}
              onClick={() => pick(i)}
            >
              {m.tab}
            </button>
          ))}
        </div>

        {/* Clean 3-branch side-by-side Interview Whiteboard SVG */}
        <div className={s.svgWrap}>
          <svg
            viewBox="0 0 640 256"
            className={s.svg}
            role="img"
            aria-label="Interview whiteboard mapping a slow Orders API to Database Indexing, Query Optimization, and Connection Pooling"
          >
            {/* Dynamic PanelLink anchor (5 UNIQUE coordinates, cleared from all borders & text) */}
            <rect x={mode.anchor.x} y={mode.anchor.y} width="2" height="2" fill="none" data-point-now="" />

            {/* 3 stepped connector wires */}
            <path
              d="M 180 101 L 228 101 L 228 49 L 276 49"
              stroke={showIndexing ? "#1e3568" : "#d6cfc4"}
              strokeWidth={showIndexing ? "2.4" : "1.5"}
              fill="none"
            />
            <path
              d="M 180 127 L 276 127"
              stroke={showQueryOpt ? "#6b4910" : "#d6cfc4"}
              strokeWidth={showQueryOpt ? "2.4" : "1.5"}
              fill="none"
            />
            <path
              d="M 180 153 L 228 153 L 228 205 L 276 205"
              stroke={showPool ? "#244019" : "#d6cfc4"}
              strokeWidth={showPool ? "2.4" : "1.5"}
              fill="none"
            />

            {/* Animated dots painted BEFORE boxes & labels (negative begin) */}
            {showIndexing && (
              <circle r="4.3" fill="#2f4f9a" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 180 101 L 228 101 L 228 49 L 276 49" />
              </circle>
            )}
            {showQueryOpt && (
              <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 180 127 L 276 127" />
              </circle>
            )}
            {showPool && (
              <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 180 153 L 228 153 L 228 205 L 276 205" />
              </circle>
            )}

            {/* Left Hub: Slow Orders API */}
            <rect x="24" y="72" width="156" height="110" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
            <image href={ICON_SRC.scan} x="76" y="80" width="52" height="52" className={s.svgIcon3d} />
            <text x="102" y="150" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">
              Slow Orders API
            </text>
            <text x="102" y="167" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#3a4c63">
              4 s → 18 ms
            </text>

            {/* Right Top: Pillar 1 · Database Indexing */}
            <g opacity={showIndexing ? 1 : 0.34}>
              <rect
                x="276"
                y="20"
                width="324"
                height="58"
                rx="13"
                fill="#dfebf9"
                stroke={idx === 1 ? "#1e3568" : "#2a2622"}
                strokeWidth={idx === 1 ? "2.3" : "1.6"}
              />
              <image href={ICON_SRC.btree} x="286" y="29" width="40" height="40" className={s.svgIcon3d} />
              <text x="336" y="45" fontSize="12" fontWeight="800" fill="#1e3568">
                1 · Database Indexing
              </text>
              <text x="336" y="63" fontSize="10" fontWeight="700" fill="#3a4c63">
                B-tree · 3 hops · (a,b) + INCLUDE
              </text>
            </g>

            {/* Right Mid: Pillar 2 · Query Optimization */}
            <g opacity={showQueryOpt ? 1 : 0.34}>
              <rect
                x="276"
                y="98"
                width="324"
                height="58"
                rx="13"
                fill="#fff3d6"
                stroke={idx === 2 || idx === 3 ? "#6b4910" : "#2a2622"}
                strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"}
              />
              <image href={ICON_SRC.explain} x="286" y="107" width="40" height="40" className={s.svgIcon3d} />
              <text x="336" y="123" fontSize="12" fontWeight="800" fill="#6b4910">
                2 · Query Optimization
              </text>
              <text x="336" y="141" fontSize="10" fontWeight="700" fill="#5c4a2e">
                {idx === 3 ? "Keyset: WHERE id < last_id · 3 hops" : "EXPLAIN · Batch N+1 · Keyset"}
              </text>
            </g>

            {/* Right Bot: Pillar 3 · Connection Pooling */}
            <g opacity={showPool ? 1 : 0.34}>
              <rect
                x="276"
                y="176"
                width="324"
                height="58"
                rx="13"
                fill="#e2f2d7"
                stroke={idx === 4 ? "#244019" : "#2a2622"}
                strokeWidth={idx === 4 ? "2.3" : "1.6"}
              />
              <image href={ICON_SRC.pool} x="286" y="185" width="40" height="40" className={s.svgIcon3d} />
              <text x="336" y="201" fontSize="12" fontWeight="800" fill="#214017">
                3 · Connection Pooling
              </text>
              <text x="336" y="219" fontSize="10" fontWeight="700" fill="#2e5922">
                pods × pool ≤ max · PgBouncer
              </text>
            </g>
          </svg>
        </div>

        {/* Say while pointing callout bar */}
        <div className={s.sayBar} role="note" aria-live="polite">
          <span className={s.sayTag}>Say while pointing:</span>
          <span>{mode.sayPointing}</span>
        </div>
      </div>

      {/* Synced Q&A Cards referencing the 3 pillars */}
      <div className={s.qaGrid} role="region" aria-label="Common interview follow-up questions">
        {WHITEBOARD_MODES.slice(1).map((m, i) => {
          const tabIdx = i + 1;
          return (
            <button
              key={m.tab}
              type="button"
              className={s.qaCard}
              data-active={idx === tabIdx ? "true" : undefined}
              onClick={() => pick(tabIdx)}
            >
              <b>{m.tab}: {m.question}</b>
              <span>{m.shortAnswer}</span>
            </button>
          );
        })}
      </div>

      {/* 30-second speakable pitch + Copy + 6 memory pills + 3-step story + Say/Avoid */}
      <div className={s.pitchCard}>
        <div className={s.pitchHead}>
          <b>Your 30-second interview answer</b>
          <button type="button" className={s.copyBtn} data-copied={copied ? "true" : undefined} onClick={handleCopy}>
            {copied ? "Copied!" : "Copy answer"}
          </button>
        </div>

        <p className={s.pitchQuote}>{PITCH_TEXT}</p>

        <div className={s.memRow} aria-label="6 memory anchors">
          {MEMORY_PILLS.map((pill) => (
            <span key={pill} className={s.memPill}>
              {pill}
            </span>
          ))}
        </div>

        <div className={s.storyStrip}>
          <div className={s.storyStep}>
            <b>1 · Database Indexing</b>
            <span>Prove Seq Scan with EXPLAIN, then add a composite (a, b) or INCLUDE B-tree.</span>
          </div>
          <div className={s.storyStep}>
            <b>2 · Query Optimization</b>
            <span>Batch 51-trip N+1 loops into 2 trips and swap deep OFFSET for Keyset cursors.</span>
          </div>
          <div className={s.storyStep}>
            <b>3 · Connection Pooling</b>
            <span>Cap pods × pool ≤ DB max_connections and add PgBouncer for traffic spikes.</span>
          </div>
        </div>

        <div className={s.sayAvoid}>
          <div className={s.sayBox}>
            <b>Say this</b>
            <ul>
              <li>I verify with EXPLAIN ANALYZE before adding any composite or covering index.</li>
              <li>Batch N+1 loops into IN/JOIN and use Keyset cursors so Page 5,000 stays fast.</li>
              <li>I enforce pods × pool ≤ max_connections and add PgBouncer instead of 500 lanes.</li>
            </ul>
          </div>
          <div className={s.avoidBox}>
            <b>Avoid this</b>
            <ul>
              <li>Just index every column so all queries are fast.</li>
              <li>Use OFFSET 100,000 for deep infinite-scroll feeds.</li>
              <li>Increase the connection pool to 200 per server when traffic spikes.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
