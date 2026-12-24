"use client";

/*
 * Bespoke white-stage visual scenes for Consistent Hashing:
 *   1. ConsistentHashingPillarsScene (Step 1, moments: 2) — Consistent Hashing vs Virtual Nodes + dynamic At a glance card
 *   2. ConsistentHashingTuningScene  (Step 8, moments: 7) — White-stage comparison of mod N vs 1 / 10 / 100 pts, crashes, and weights
 */

import { useState } from "react";
import s from "./ConsistentHashingScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO CORE PILLARS: CONSISTENT HASHING & VIRTUAL NODES (moments: 2)
 * ========================================================================== */

const HASHING_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Consistent Hashing",
    icon: "/icons/hashing/hash-ring.jpg",
    badge: "1 of 2",
    meta: "Places servers and data keys on one circular ring so each key walks clockwise to the first server it meets",
    heading: "Consistent Hashing — At a glance",
    tag: "Ring Placement · Minimal Moves",
    pointers: [
      {
        label: "What it is",
        text: "A ring-based routing rule where both servers and keys share the same circle, and every key lands on the next server clockwise.",
      },
      {
        label: "Why we need it",
        text: "When a server joins or crashes, only the neighboring slice of keys shifts instead of reshuffling almost the entire cluster.",
      },
      {
        label: "Where it's used",
        text: "Distributed caches, partitioned databases, CDNs (Content Delivery Networks), and stateful load balancers.",
      },
      {
        label: "Real systems",
        text: "Amazon DynamoDB, Apache Cassandra, Memcached clients, Akamai CDN (Content Delivery Network), and Envoy Proxy.",
      },
    ],
    pro: "Adding or removing a machine only moves one neighboring slice of keys, keeping cache hit rates high and preventing database traffic spikes.",
    con: "With only one spot per server on the ring, random spacing can leave one machine holding a much wider slice of traffic than its neighbors.",
  },
  {
    id: "db" as const,
    title: "2 · Virtual Nodes",
    icon: "/icons/hashing/virtual-nodes.jpg",
    badge: "2 of 2",
    meta: "Gives every physical server many lightweight pins around the ring so traffic spreads evenly and crashes hurt less",
    heading: "Virtual Nodes — At a glance",
    tag: "Multiple Pins · Even Spread",
    pointers: [
      {
        label: "What it is",
        text: "A trick that places multiple labeled pins for each physical machine around the ring instead of relying on a single point.",
      },
      {
        label: "Why we need it",
        text: "Smooths out lopsided gaps, spreads a failed server's traffic across every survivor, and lets stronger machines take extra pins.",
      },
      {
        label: "Where it's used",
        text: "Production distributed caches, NoSQL (Not Only SQL) database shards, and mixed-hardware server fleets.",
      },
      {
        label: "Real systems",
        text: "Apache Cassandra vnodes, Amazon DynamoDB partitions, Redis Cluster hash slots, and NGINX consistent upstream rings.",
      },
    ],
    pro: "Delivers near-even load across all machines and shares failover traffic cleanly across every healthy survivor instead of overloading one neighbor.",
    con: "Routers keep a larger ring table in memory, so teams pick a balanced pin count per server instead of creating huge lists.",
  },
] as const;

export function ConsistentHashingPillarsScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(
    Math.max(0, manual && manual.at === at ? manual.idx : at),
    HASHING_PILLARS.length - 1,
  );
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = HASHING_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See how Consistent Hashing places servers and keys on a circular ring so scaling moves only a tiny slice, and how Virtual Nodes keep every machine evenly balanced.
        </span>
      </div>

      <div className={s.grid2}>
        {HASHING_PILLARS.map((pillar, i) => {
          const active = idx === i;
          return (
            <button
              key={pillar.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{pillar.title}</b>
                <span className={s.shapeBadge} data-tone={pillar.id}>
                  {pillar.badge}
                </span>
              </div>
              <img src={pillar.icon} alt={pillar.title} className={s.clayIcon} />
              <span className={s.shapeMeta}>{pillar.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={current.heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{current.heading}</span>
          <span className={s.detailPill} data-tone={current.id}>
            {current.tag}
          </span>
        </div>

        <div className={s.miniSvgFrame}>
          {idx === 0 ? (
            <svg
              className={s.svg}
              viewBox="0 0 680 140"
              role="img"
              aria-label="Consistent Hashing ring with four pastel segments A, B, C, and D showing key k1 walking clockwise to server B"
            >
              {/* 4 pastel ring quadrants centered at (164, 70), r = 46 */}
              <path
                d="M 164 24 A 46 46 0 0 1 210 70"
                fill="none"
                stroke="#f2b27e"
                strokeWidth="12"
                strokeLinecap="butt"
              />
              <path
                d="M 210 70 A 46 46 0 0 1 164 116"
                fill="none"
                stroke="#b9dea0"
                strokeWidth="12"
                strokeLinecap="butt"
              />
              <path
                d="M 164 116 A 46 46 0 0 1 118 70"
                fill="none"
                stroke="#d3c3f0"
                strokeWidth="12"
                strokeLinecap="butt"
              />
              <path
                d="M 118 70 A 46 46 0 0 1 164 24"
                fill="none"
                stroke="#a6c0f0"
                strokeWidth="12"
                strokeLinecap="butt"
              />
              <circle cx="164" cy="70" r="46" fill="none" stroke="#2a2622" strokeWidth="1.2" opacity="0.28" />

              {/* Clockwise travel arc from key k1 (196, 37) to Server B (210, 70) */}
              <path
                d="M 196 37 A 46 46 0 0 1 210 70"
                fill="none"
                stroke="#7a4414"
                strokeWidth="2.4"
                strokeDasharray="4 3"
              />
              <circle className={s.motionDot} r="4.5" fill="#7a4414" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion
                  dur="1.6s"
                  repeatCount="indefinite"
                  path="M 196 37 A 46 46 0 0 1 210 70"
                />
              </circle>

              {/* Ring center label */}
              <text x="164" y="67" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                Hash Ring
              </text>
              <text x="164" y="80" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">
                clockwise ↻
              </text>

              {/* Key k1 badge */}
              <rect x="206" y="14" width="44" height="20" rx="10" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.4" />
              <text x="228" y="27.5" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                k1
              </text>
              <circle cx="196" cy="37" r="4.2" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.4" />

              {/* Server nodes A, B, C, D */}
              <circle cx="164" cy="24" r="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
              <text x="164" y="28" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e3568">A</text>

              <circle cx="210" cy="70" r="12" fill="#fee6cc" stroke="#2a2622" strokeWidth="2.1" />
              <text x="210" y="74" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7a4414">B</text>

              <circle cx="164" cy="116" r="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
              <text x="164" y="120" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">C</text>

              <circle cx="118" cy="70" r="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
              <text x="118" y="74" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#4f3285">D</text>

              {/* Right-side explanatory chips */}
              <rect x="290" y="14" width="372" height="32" rx="10" fill="#fff" stroke="#e2d6c6" strokeWidth="1.4" />
              <rect x="300" y="21" width="54" height="18" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.1" />
              <text x="327" y="33" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">STEP 1</text>
              <text x="364" y="34" fontSize="10.2" fontWeight="700" fill="#2a2622">
                Key k1 hashes onto the circle between A and B
              </text>

              <rect x="290" y="54" width="372" height="32" rx="10" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.5" />
              <rect x="300" y="61" width="54" height="18" rx="9" fill="#fff" stroke="#7a4414" strokeWidth="1.1" />
              <text x="327" y="73" textAnchor="middle" fontSize="9" fontWeight="800" fill="#7a4414">STEP 2</text>
              <text x="364" y="74" fontSize="10.2" fontWeight="800" fill="#7a4414">
                Walk clockwise → first server hit is Server B ✓
              </text>

              <rect x="290" y="94" width="372" height="32" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
              <rect x="300" y="101" width="54" height="18" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.1" />
              <text x="327" y="113" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">RESULT</text>
              <text x="364" y="114" fontSize="10.2" fontWeight="700" fill="#244019">
                If Server D leaves, keys on A, B, and C stay untouched
              </text>
            </svg>
          ) : (
            <svg
              className={s.svg}
              viewBox="0 0 680 140"
              role="img"
              aria-label="One physical server A spawning three color-matched virtual node pins A1, A2, and A3 spaced evenly around a pastel ring"
            >
              {/* Spawn wires painted BEFORE nodes and animated dots */}
              <path d="M 164 70 C 232 40, 290 24, 382 24" fill="none" stroke="#1e3568" strokeWidth="1.9" strokeDasharray="5 4" />
              <path d="M 164 70 C 218 128, 332 138, 422 93" fill="none" stroke="#1e3568" strokeWidth="1.9" strokeDasharray="5 4" />
              <path d="M 164 70 C 228 104, 286 112, 342 93" fill="none" stroke="#1e3568" strokeWidth="1.9" strokeDasharray="5 4" />

              {/* Animated spawn dots */}
              <circle className={s.motionDot} r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.1s" path="M 164 70 C 232 40, 290 24, 382 24" />
              </circle>
              <circle className={s.motionDot} r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.7s" path="M 164 70 C 218 128, 332 138, 422 93" />
              </circle>
              <circle className={s.motionDot} r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 164 70 C 228 104, 286 112, 342 93" />
              </circle>

              {/* Physical Server A box */}
              <rect x="18" y="28" width="146" height="84" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.9" />
              <text x="91" y="56" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">
                Server A
              </text>
              <text x="91" y="73" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                1 physical machine
              </text>
              <rect x="34" y="83" width="114" height="20" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="91" y="96.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">
                Spawns 3 pins
              </text>

              {/* Pastel ring centered at (382, 70), r = 46 */}
              <circle cx="382" cy="70" r="46" fill="none" stroke="#e2d6c6" strokeWidth="10" />
              <circle cx="382" cy="70" r="46" fill="none" stroke="#2a2622" strokeWidth="1.1" opacity="0.25" />

              {/* Other servers' faint pins interleaved on the ring */}
              <circle cx="422" cy="47" r="6.5" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.3" />
              <circle cx="382" cy="116" r="6.5" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
              <circle cx="342" cy="47" r="6.5" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />

              {/* 3 color-matched virtual node pins for Server A (120 degrees apart) */}
              <circle cx="382" cy="24" r="12" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.9" />
              <text x="382" y="28" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">A1</text>

              <circle cx="422" cy="93" r="12" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.9" />
              <text x="422" y="97" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">A2</text>

              <circle cx="342" cy="93" r="12" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.9" />
              <text x="342" y="97" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">A3</text>

              <text x="382" y="68" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">
                Evenly
              </text>
              <text x="382" y="80" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">
                spaced
              </text>

              {/* Right summary card */}
              <rect x="468" y="18" width="194" height="104" rx="13" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
              <text x="482" y="40" fontSize="10.6" fontWeight="800" fill="#4f3285">
                Why 3+ pins win:
              </text>
              <text x="482" y="60" fontSize="9.6" fontWeight="700" fill="#2a2622">
                ✓ Breaks up lucky huge arcs
              </text>
              <text x="482" y="79" fontSize="9.6" fontWeight="700" fill="#2a2622">
                ✓ Crash load splits evenly
              </text>
              <text x="482" y="98" fontSize="9.6" fontWeight="700" fill="#2a2622">
                ✓ Bigger box = more pins
              </text>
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
          <div className={s.proBox}>
            <b>✓ Big win:</b> {current.pro}
          </div>
          <div className={s.conBox}>
            <b>⚠ Watch out:</b> {current.con}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. STEP 8 — VIRTUAL NODES & TUNING LAB (moments: 7, white drafting-dot stage)
 * ========================================================================== */

const MOD_N_KEYS = [
  { key: "k1", hash: "81176", route: "0 → 1", moved: true },
  { key: "k2", hash: "71082", route: "2 → 2", moved: false },
  { key: "k3", hash: "65052", route: "0 → 2", moved: true },
  { key: "k4", hash: "68532", route: "0 → 2", moved: true },
  { key: "k5", hash: "51894", route: "2 → 4", moved: true },
  { key: "k6", hash: "66560", route: "0 → 0", moved: false },
  { key: "k7", hash: "36034", route: "2 → 4", moved: true },
  { key: "k8", hash: "15878", route: "2 → 3", moved: true },
] as const;

type ServerBar = {
  id: "A" | "B" | "C" | "D";
  label: string;
  pct: number;
  dead?: boolean;
  pts: string;
  fill: string;
  ink: string;
  note?: string;
};

type TuningStep = {
  pill: string;
  title: string;
  badge: string;
  badgeTone: "bad" | "warn" | "server" | "client";
  storyState: string;
  storyTone: "bad" | "warn" | "ok" | "info";
  note: string;
  anchor: { x: number; y: number };
  spreadLabel?: string;
  spreadTone?: "bad" | "warn" | "server" | "client";
  idealPct?: number;
  idealLabel?: string;
  calloutText?: string;
  calloutTone?: "bad" | "warn" | "server" | "client";
  bars?: ServerBar[];
};

const TUNING_STEPS: TuningStep[] = [
  {
    pill: "1 · mod N",
    title: "Classic Modulo: hash(key) % 4 vs hash(key) % 5",
    badge: "6 of 8 move!",
    badgeTone: "bad",
    storyState: "~80% keys move",
    storyTone: "bad",
    note: "Adding 1 server changes the divisor from 4 to 5, so 6 of the 8 sample keys jump to new buckets. Across 10,000 keys, 8,062 keys (~80%) reshuffle versus only ~20% with consistent hashing.",
    anchor: { x: 340, y: 12 },
  },
  {
    pill: "2 · 1 pt",
    title: "Consistent Hashing: 1 Point per Server",
    badge: "Spread 6.6×",
    badgeTone: "bad",
    storyState: "6.6× skew",
    storyTone: "bad",
    note: "With only 1 point per server on the ring, random spacing creates wild skew: Server A catches 46% of all keys while Server D gets just 7% — a 6.6× imbalance.",
    anchor: { x: 340, y: 12 },
    spreadLabel: "Spread 6.6× (hot spot!)",
    spreadTone: "bad",
    idealPct: 25,
    idealLabel: "25% ideal",
    calloutText: "Server A handles 6.6× more traffic than Server D — random ring gaps hurt!",
    calloutTone: "bad",
    bars: [
      { id: "A", label: "Server A", pct: 46, pts: "1 pt", fill: "#a6c0f0", ink: "#1e3568", note: "Hot spot!" },
      { id: "B", label: "Server B", pct: 14, pts: "1 pt", fill: "#f2b27e", ink: "#7a4414" },
      { id: "C", label: "Server C", pct: 33, pts: "1 pt", fill: "#b9dea0", ink: "#244019" },
      { id: "D", label: "Server D", pct: 7, pts: "1 pt", fill: "#d3c3f0", ink: "#4f3285", note: "Underused" },
    ],
  },
  {
    pill: "3 · 10 pts",
    title: "Virtual Nodes: 10 Points per Server",
    badge: "Spread 2.5×",
    badgeTone: "warn",
    storyState: "2.5× skew",
    storyTone: "warn",
    note: "Giving every server 10 virtual points cuts the spread from 6.6× down to 2.5× (ranging from 14% to 35%). Much smoother, yet still noticeably uneven under heavy load.",
    anchor: { x: 340, y: 12 },
    spreadLabel: "Spread 2.5× (better)",
    spreadTone: "warn",
    idealPct: 25,
    idealLabel: "25% ideal",
    calloutText: "10 points per server shrinks the worst gap, but C (35%) still carries 2.5× of D (14%).",
    calloutTone: "warn",
    bars: [
      { id: "A", label: "Server A", pct: 23, pts: "10 pts", fill: "#a6c0f0", ink: "#1e3568" },
      { id: "B", label: "Server B", pct: 27, pts: "10 pts", fill: "#f2b27e", ink: "#7a4414" },
      { id: "C", label: "Server C", pct: 35, pts: "10 pts", fill: "#b9dea0", ink: "#244019", note: "Still high" },
      { id: "D", label: "Server D", pct: 14, pts: "10 pts", fill: "#d3c3f0", ink: "#4f3285" },
    ],
  },
  {
    pill: "4 · 100 pts",
    title: "Virtual Nodes: 100 Points per Server",
    badge: "Spread 1.1×",
    badgeTone: "server",
    storyState: "1.1× balanced",
    storyTone: "ok",
    note: "At 100 virtual points per server, every machine lands right around the 25% sweet spot (23%, 24%, 25%, 27%) — a crisp 1.1× spread with zero hot spots.",
    anchor: { x: 340, y: 12 },
    spreadLabel: "Spread 1.1× (even!)",
    spreadTone: "server",
    idealPct: 25,
    idealLabel: "25% ideal",
    calloutText: "All 4 servers hug the 25% ideal line (23%–27%) — production sweet spot ✓",
    calloutTone: "server",
    bars: [
      { id: "A", label: "Server A", pct: 23, pts: "100 pts", fill: "#a6c0f0", ink: "#1e3568" },
      { id: "B", label: "Server B", pct: 24, pts: "100 pts", fill: "#f2b27e", ink: "#7a4414" },
      { id: "C", label: "Server C", pct: 25, pts: "100 pts", fill: "#b9dea0", ink: "#244019" },
      { id: "D", label: "Server D", pct: 27, pts: "100 pts", fill: "#d3c3f0", ink: "#4f3285" },
    ],
  },
  {
    pill: "5 · C dies (1)",
    title: "Server C Crashes (1 Point per Server)",
    badge: "D overloaded!",
    badgeTone: "bad",
    storyState: "D takes +33%",
    storyTone: "bad",
    note: "When Server C dies with only 1 point each, its single clockwise neighbor Server D absorbs ALL 33% of C's keys at once (jumping from 7% to 40%), risking a cascading crash.",
    anchor: { x: 340, y: 266 },
    spreadLabel: "Alert: D absorbs ALL 33% of C!",
    spreadTone: "bad",
    idealPct: 33,
    idealLabel: "33% fair",
    calloutText: "D absorbs ALL 33% of C! Single-point rings dump the entire crash onto one neighbor.",
    calloutTone: "bad",
    bars: [
      { id: "A", label: "Server A", pct: 46, pts: "1 pt", fill: "#a6c0f0", ink: "#1e3568" },
      { id: "B", label: "Server B", pct: 14, pts: "1 pt", fill: "#f2b27e", ink: "#7a4414" },
      { id: "C", label: "Server C", pct: 0, dead: true, pts: "dead", fill: "#fce0dc", ink: "#a8402f", note: "Crashed" },
      { id: "D", label: "Server D", pct: 40, pts: "1 pt", fill: "#d3c3f0", ink: "#4f3285", note: "7% → 40% (+33%!)" },
    ],
  },
  {
    pill: "6 · C dies (100)",
    title: "Server C Crashes (100 Points per Server)",
    badge: "Spread 1.1×",
    badgeTone: "server",
    storyState: "+8–9% each",
    storyTone: "ok",
    note: "With 100 virtual points each, C's 100 slices sit beside A, B, and D all around the ring. When C crashes, every survivor takes a calm +8–9% bump (32%, 33%, 35%) — spread stays 1.1×!",
    anchor: { x: 340, y: 266 },
    spreadLabel: "Spread 1.1× (shared cleanly)",
    spreadTone: "server",
    idealPct: 33,
    idealLabel: "33% fair",
    calloutText: "Shared cleanly +8–9% each! Every survivor stays near 33% with zero overload ✓",
    calloutTone: "server",
    bars: [
      { id: "A", label: "Server A", pct: 32, pts: "100 pts", fill: "#a6c0f0", ink: "#1e3568", note: "+9%" },
      { id: "B", label: "Server B", pct: 33, pts: "100 pts", fill: "#f2b27e", ink: "#7a4414", note: "+9%" },
      { id: "C", label: "Server C", pct: 0, dead: true, pts: "dead", fill: "#fce0dc", ink: "#a8402f", note: "Crashed" },
      { id: "D", label: "Server D", pct: 35, pts: "100 pts", fill: "#d3c3f0", ink: "#4f3285", note: "+8%" },
    ],
  },
  {
    pill: "7 · Weight 2×",
    title: "Weighted Hardware: Server D Gets 200 Points (2×)",
    badge: "D = 42% (~2×)",
    badgeTone: "client",
    storyState: "2× pts = ~2× load",
    storyTone: "info",
    note: "Have a machine with twice the RAM (Random Access Memory) and CPU (Central Processing Unit)? Give Server D 200 virtual points while A, B, and C keep 100 — D automatically takes 42% (~2× of ~20%)!",
    anchor: { x: 340, y: 266 },
    spreadLabel: "D = 200 pts → ~2× share",
    spreadTone: "client",
    idealPct: 20,
    idealLabel: "20% base",
    calloutText: "Bigger box = 2× points = ~2× share! Zero custom routing code required ✓",
    calloutTone: "client",
    bars: [
      { id: "A", label: "Server A", pct: 20, pts: "100 pts", fill: "#a6c0f0", ink: "#1e3568", note: "1×" },
      { id: "B", label: "Server B", pct: 20, pts: "100 pts", fill: "#f2b27e", ink: "#7a4414", note: "1×" },
      { id: "C", label: "Server C", pct: 19, pts: "100 pts", fill: "#b9dea0", ink: "#244019", note: "1×" },
      { id: "D", label: "Server D", pct: 42, pts: "200 pts", fill: "#d3c3f0", ink: "#4f3285", note: "2× bigger box!" },
    ],
  },
];

function toneColors(tone: "bad" | "warn" | "server" | "client") {
  if (tone === "bad") return { bg: "#fce0dc", border: "#a8402f", text: "#a8402f" };
  if (tone === "warn") return { bg: "#fff3d6", border: "#b7852b", text: "#6b4910" };
  if (tone === "server") return { bg: "#e2f2d7", border: "#244019", text: "#244019" };
  return { bg: "#dfebf9", border: "#1e3568", text: "#1e3568" };
}

export function ConsistentHashingTuningScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(
    Math.max(0, manual && manual.at === at ? manual.idx : at),
    TUNING_STEPS.length - 1,
  );
  const step = TUNING_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  // Horizontal bar geometry for moments 1–6 (max 50% maps to 340px width)
  const barX = 118;
  const barMaxW = 340;
  const pctToW = (pct: number) => Math.round((Math.min(pct, 50) / 50) * barMaxW);

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Compare classic modulo hashing against consistent hashing with 1, 10, and 100 virtual points per server — see how virtual points eliminate hot spots, soften crashes, and weight larger servers.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{step.title}</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>
              {step.badge}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={view === "step"}
              onClick={() => setView("step")}
            >
              Step by step
            </button>
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={view === "all"}
              onClick={() => setView("all")}
            >
              See all 7 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 278"
              role="img"
              aria-label={step.title}
            >
              {/* Zero-overlap PanelLink anchor flush on outer top center rim or bottom center rim */}
              <rect
                x={step.anchor.x}
                y={step.anchor.y}
                width="2"
                height="2"
                fill="none"
                data-point-now=""
              />

              {idx === 0 ? (
                <>
                  {/* Main white pastel container for mod N comparison */}
                  <rect
                    x="14"
                    y="12"
                    width="652"
                    height="188"
                    rx="15"
                    fill="#fff"
                    stroke="#2a2622"
                    strokeWidth="1.8"
                  />

                  {/* Subheader bar */}
                  <rect x="26" y="22" width="628" height="28" rx="10" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.2" />
                  <text x="38" y="40" fontSize="10.4" fontWeight="800" fill="#2a2622">
                    8 Seeded Keys: hash(key) % 4  →  hash(key) % 5
                  </text>
                  <rect x="542" y="26" width="102" height="20" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="593" y="39.5" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">
                    6 of 8 move!
                  </text>

                  {/* 2 columns x 4 rows of seeded keys */}
                  {MOD_N_KEYS.map((row, ri) => {
                    const col = ri < 4 ? 0 : 1;
                    const r = ri % 4;
                    const x = col === 0 ? 26 : 346;
                    const y = 58 + r * 33;
                    return (
                      <g key={row.key}>
                        <rect
                          x={x}
                          y={y}
                          width="308"
                          height="27"
                          rx="9"
                          fill={row.moved ? "#fdf6f4" : "#f4faef"}
                          stroke={row.moved ? "#e6b4ab" : "#b3d39b"}
                          strokeWidth="1.2"
                        />
                        {/* Key badge */}
                        <rect x={x + 6} y={y + 4} width="32" height="19" rx="6" fill="#dfebf9" stroke="#9bbbe8" strokeWidth="1" />
                        <text x={x + 22} y={y + 17} textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">
                          {row.key}
                        </text>
                        {/* Seeded hash value */}
                        <text x={x + 48} y={y + 17} fontSize="10" fontWeight="700" fill="#5b534a">
                          {row.hash}
                        </text>
                        {/* Bucket transition */}
                        <rect x={x + 124} y={y + 4} width="90" height="19" rx="6" fill="#fff" stroke="#d6cfc4" strokeWidth="1" />
                        <text x={x + 169} y={y + 17} textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                          bucket {row.route}
                        </text>
                        {/* Move / Stay pill */}
                        <rect
                          x={x + 224}
                          y={y + 4}
                          width="76"
                          height="19"
                          rx="9.5"
                          fill={row.moved ? "#fce0dc" : "#e2f2d7"}
                          stroke={row.moved ? "#a8402f" : "#244019"}
                          strokeWidth="1.2"
                        />
                        <text
                          x={x + 262}
                          y={y + 17}
                          textAnchor="middle"
                          fontSize="9.2"
                          fontWeight="800"
                          fill={row.moved ? "#a8402f" : "#244019"}
                        >
                          {row.moved ? "move ✕" : "stay ✓"}
                        </text>
                      </g>
                    );
                  })}

                  {/* Bottom 10,000-key comparison strip */}
                  <rect x="14" y="210" width="382" height="56" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="205" y="233" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#a8402f">
                    Modulo (4 → 5): 8,062 of 10,000 keys (~80%) move
                  </text>
                  <text x="205" y="251" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#7c271b">
                    Cache storm! Almost every lookup misses right after scaling
                  </text>

                  <rect x="408" y="210" width="258" height="56" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="537" y="233" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">
                    Consistent Hashing: ~20% move
                  </text>
                  <text x="537" y="251" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#244019">
                    Only the new server's slice shifts ✓
                  </text>
                </>
              ) : (
                <>
                  {/* Main white pastel bar chart card */}
                  <rect
                    x="14"
                    y="12"
                    width="652"
                    height="204"
                    rx="15"
                    fill="#fff"
                    stroke="#2a2622"
                    strokeWidth="1.8"
                  />

                  {/* Top chart header & spread badge */}
                  <text x="30" y="36" fontSize="10.4" fontWeight="800" fill="#5b534a">
                    KEY SHARE PER SERVER (10,000 KEYS)
                  </text>
                  {step.spreadLabel && step.spreadTone && (() => {
                    const tc = toneColors(step.spreadTone);
                    return (
                      <g>
                        <rect
                          x="442"
                          y="20"
                          width="210"
                          height="24"
                          rx="12"
                          fill={tc.bg}
                          stroke={tc.border}
                          strokeWidth="1.4"
                        />
                        <text
                          x="547"
                          y="35.5"
                          textAnchor="middle"
                          fontSize="9.8"
                          fontWeight="800"
                          fill={tc.text}
                        >
                          {step.spreadLabel}
                        </text>
                      </g>
                    );
                  })()}

                  {/* Ideal reference dashed vertical line */}
                  {step.idealPct !== undefined && (
                    <g>
                      <line
                        x1={barX + pctToW(step.idealPct)}
                        y1="48"
                        x2={barX + pctToW(step.idealPct)}
                        y2="204"
                        stroke="#8a7f73"
                        strokeWidth="1.4"
                        strokeDasharray="4 4"
                      />
                      <rect
                        x={barX + pctToW(step.idealPct) - 32}
                        y="196"
                        width="64"
                        height="16"
                        rx="8"
                        fill="#fbfaf7"
                        stroke="#cdbfab"
                        strokeWidth="1"
                      />
                      <text
                        x={barX + pctToW(step.idealPct)}
                        y="207"
                        textAnchor="middle"
                        fontSize="8.6"
                        fontWeight="800"
                        fill="#5b534a"
                      >
                        {step.idealLabel}
                      </text>
                    </g>
                  )}

                  {/* 4 Horizontal Server Bars (A, B, C, D) */}
                  {step.bars?.map((bar, bi) => {
                    const rowY = 56 + bi * 35;
                    const barW = bar.dead ? 0 : pctToW(bar.pct);
                    return (
                      <g key={bar.id}>
                        {/* Server label + points pill */}
                        <text x="30" y={rowY + 15} fontSize="11.2" fontWeight="800" fill={bar.dead ? "#a8402f" : "#2a2622"}>
                          {bar.label}
                        </text>
                        <text x="30" y={rowY + 26} fontSize="8.8" fontWeight="700" fill={bar.dead ? "#a8402f" : "#6f665c"}>
                          {bar.pts}
                        </text>

                        {/* Bar track */}
                        <rect
                          x={barX}
                          y={rowY + 3}
                          width={barMaxW}
                          height="24"
                          rx="8"
                          fill={bar.dead ? "#fdf3f1" : "#f7f4ee"}
                          stroke={bar.dead ? "#e09a8e" : "#e2d6c6"}
                          strokeWidth="1.2"
                          strokeDasharray={bar.dead ? "4 3" : undefined}
                        />

                        {/* Bar fill */}
                        {!bar.dead ? (
                          <rect
                            className={s.barFill}
                            x={barX}
                            y={rowY + 3}
                            width={Math.max(barW, 18)}
                            height="24"
                            rx="8"
                            fill={bar.fill}
                            stroke="#2a2622"
                            strokeWidth="1.5"
                          />
                        ) : (
                          <text
                            x={barX + 12}
                            y={rowY + 19}
                            fontSize="9.8"
                            fontWeight="800"
                            fill="#a8402f"
                          >
                            ✕ Server C offline — keys rerouted clockwise
                          </text>
                        )}

                        {/* Percentage readout */}
                        <rect
                          x={barX + barMaxW + 10}
                          y={rowY + 3}
                          width="56"
                          height="24"
                          rx="8"
                          fill={bar.dead ? "#fce0dc" : "#fff"}
                          stroke={bar.dead ? "#a8402f" : "#2a2622"}
                          strokeWidth="1.3"
                        />
                        <text
                          x={barX + barMaxW + 38}
                          y={rowY + 19}
                          textAnchor="middle"
                          fontSize="10.4"
                          fontWeight="800"
                          fill={bar.dead ? "#a8402f" : bar.ink}
                        >
                          {bar.dead ? "dead" : `${bar.pct}%`}
                        </text>

                        {/* Optional status note chip on far right */}
                        {bar.note && (
                          <text
                            x={barX + barMaxW + 74}
                            y={rowY + 18.5}
                            fontSize="9.2"
                            fontWeight="800"
                            fill={bar.dead ? "#a8402f" : bar.ink}
                          >
                            {bar.note}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Bottom callout banner */}
                  {step.calloutText && step.calloutTone && (() => {
                    const tc = toneColors(step.calloutTone);
                    return (
                      <g>
                        <rect
                          x="14"
                          y="226"
                          width="652"
                          height="40"
                          rx="12"
                          fill={tc.bg}
                          stroke={tc.border}
                          strokeWidth="1.6"
                        />
                        <text
                          x="340"
                          y="250"
                          textAnchor="middle"
                          fontSize="10.8"
                          fontWeight="800"
                          fill={tc.text}
                        >
                          {step.calloutText}
                        </text>
                      </g>
                    );
                  })()}
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Consistent hashing tuning experiments">
                {TUNING_STEPS.map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={s.pillCompact}
                    aria-pressed={idx === i}
                    onClick={() => pick(i)}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#a6c0f0" }} />
                  Server A
                </span>
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#f2b27e" }} />
                  Server B
                </span>
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#b9dea0" }} />
                  Server C
                </span>
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#d3c3f0" }} />
                  Server D
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {TUNING_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.storyTone}>
                    {st.storyState}
                  </span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button
                  type="button"
                  className={s.playStepBtn}
                  onClick={() => jumpToStep(i)}
                >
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
