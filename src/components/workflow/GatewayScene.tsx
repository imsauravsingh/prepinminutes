"use client";

/*
 * Bespoke 3D-isometric visual scenes for API Gateway & Reverse Proxy Architecture.
 * - GatewayPipelineScene: 6 extruded 3D checkpoints with 4 selectable scenarios (200 / 401 / 429 / 504)
 * - GatewayRolesScene:    5 network-edge roles placed along one 3D client→services highway
 * - GatewayBoundaryScene: Thin Gateway vs God Gateway side-by-side 3D comparison
 *
 * Strictly white stage, PrepInMinutes pastel palette (#2a2622 2px outlines, hard shadows),
 * paused by default (no autoplay), and exposes `data-point-now` for PanelLink dotted connectors.
 */
import { useState, type ReactNode } from "react";
import s from "./GatewayScene.module.css";

type Pal = { top: string; left: string; right: string; accent: string };

/** Matches src/components/lessons/scene.ts pastel 3D isometric palette. */
const PAL: Record<string, Pal> = {
  client: { top: "#dfebf9", left: "#bcd3ef", right: "#9fbce2", accent: "#2f4f9a" },
  tls: { top: "#fff3d6", left: "#fcdb9c", right: "#efc471", accent: "#8f6216" },
  route: { top: "#fee6cc", left: "#f9c697", right: "#eba96f", accent: "#9a4f17" },
  auth: { top: "#fde9ef", left: "#f4c3d1", right: "#e69fb4", accent: "#9c2f53" },
  limit: { top: "#f2eaf9", left: "#d9cbef", right: "#c3afe4", accent: "#5b3b96" },
  server: { top: "#e2f2d7", left: "#c3e1b2", right: "#a7cf92", accent: "#3d6b26" },
  bff: { top: "#dceefb", left: "#b2d9f2", right: "#8ec3e6", accent: "#1e5f87" },
  bad: { top: "#fce0dc", left: "#f3b7ae", right: "#e4968a", accent: "#a8402f" },
  muted: { top: "#f2efe9", left: "#e1dbd2", right: "#cfc7bb", accent: "#6f665c" },
};

/** Draws a crisp extruded 3D isometric slab/block centred at (cx, cy). */
function IsoBlock({
  cx,
  cy,
  hw,
  hh,
  depth = 22,
  pal,
  active = false,
  dim = false,
  label,
  sub,
  badge,
  badgeTone,
  icon,
  anchor = false,
  anchorOffset = 48,
  onClick,
}: {
  cx: number;
  cy: number;
  hw: number;
  hh: number;
  depth?: number;
  pal: Pal;
  active?: boolean;
  dim?: boolean;
  label: string;
  sub?: string;
  badge?: string;
  badgeTone?: "good" | "bad" | "warn";
  icon?: ReactNode;
  anchor?: boolean;
  anchorOffset?: number;
  onClick?: () => void;
}) {
  const top = `M ${cx} ${cy - hh} L ${cx + hw} ${cy} L ${cx} ${cy + hh} L ${cx - hw} ${cy} Z`;
  const left = `M ${cx - hw} ${cy} L ${cx} ${cy + hh} L ${cx} ${cy + hh + depth} L ${cx - hw} ${cy + depth} Z`;
  const right = `M ${cx} ${cy + hh} L ${cx + hw} ${cy} L ${cx + hw} ${cy + depth} L ${cx} ${cy + hh + depth} Z`;
  const sil = `M ${cx} ${cy - hh} L ${cx + hw} ${cy} L ${cx + hw} ${cy + depth} L ${cx} ${cy + hh + depth} L ${cx - hw} ${cy + depth} L ${cx - hw} ${cy} Z`;
  const shadow = `M ${cx} ${cy - hh + depth + 10} L ${cx + hw + 2} ${cy + depth + 10} L ${cx} ${cy + hh + depth + 10} L ${cx - hw - 2} ${cy + depth + 10} Z`;

  const badgeFill = badgeTone === "bad" ? "#f3c9c2" : badgeTone === "good" ? "#cfe5b8" : "#f6e2b5";
  const badgeInk = badgeTone === "bad" ? "#7c271b" : badgeTone === "good" ? "#2a4a1b" : "#6b4910";

  return (
    <g
      className={`${s.block} ${active ? s.blockActive : ""} ${dim ? s.blockDim : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      {/* Ground drop shadow */}
      <path d={shadow} fill="rgba(42,38,34,0.10)" />
      {active && (
        <ellipse
          className={s.pulseRing}
          cx={cx}
          cy={cy + depth + 4}
          rx={hw + 8}
          ry={hh + 6}
          fill="none"
          stroke={pal.accent}
          strokeWidth="2.5"
        />
      )}
      {/* 3 faces with seamless interior and single dark outer silhouette */}
      <path d={left} fill={pal.left} />
      <path d={right} fill={pal.right} />
      <path d={top} fill={pal.top} />
      {/* Subtle top-rim highlight */}
      <path
        d={`M ${cx - hw + 4} ${cy} L ${cx} ${cy - hh + 2} L ${cx + hw - 4} ${cy}`}
        fill="none"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Single outer silhouette outline (matches scene.ts look rule) */}
      <path d={sil} fill="none" stroke="#2a2622" strokeWidth={active ? 2.6 : 2} strokeLinejoin="round" />

      {/* Crisp icon floating on the top face */}
      {icon && (
        <g transform={`translate(${cx - 10}, ${cy - 11})`} stroke={pal.accent} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {icon}
        </g>
      )}

      {/* Label pill underneath block */}
      <text x={cx} y={cy + hh + depth + 20} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#2a2622">
        {label}
      </text>
      {sub && (
        <text x={cx} y={cy + hh + depth + 35} textAnchor="middle" fontSize="10.5" fontWeight="500" fill="#6f665c">
          {sub}
        </text>
      )}
      {anchor && (
        <circle cx={cx} cy={cy + hh + depth + anchorOffset} r={1.5} fill="transparent" data-point-now="" />
      )}

      {/* Optional status pill above block */}
      {badge && (
        <g transform={`translate(${cx}, ${cy - hh - 20})`}>
          <rect
            x={-Math.max(36, badge.length * 3.6 + 10)}
            y={-11}
            width={Math.max(72, badge.length * 7.2 + 20)}
            height={21}
            rx={10.5}
            fill={badgeFill}
            stroke="#2a2622"
            strokeWidth="1.6"
          />
          <text x={0} y={3.5} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={badgeInk}>
            {badge}
          </text>
        </g>
      )}
    </g>
  );
}

const ICONS = {
  client: (
    <>
      <rect x="2" y="3" width="16" height="11" rx="2" />
      <path d="M0 17h20" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="9" width="12" height="9" rx="2" />
      <path d="M7 9V6a3 3 0 0 1 6 0v3" />
    </>
  ),
  route: (
    <>
      <circle cx="4" cy="10" r="2" />
      <circle cx="16" cy="5" r="2" />
      <circle cx="16" cy="15" r="2" />
      <path d="M6 10h4l4-5M10 10l4 5" />
    </>
  ),
  auth: (
    <>
      <circle cx="7" cy="10" r="3.5" />
      <path d="M10.5 10H18M15 10v3M18 10v2" />
    </>
  ),
  limit: (
    <>
      <path d="M4 5h12l-1.5 11a2 2 0 0 1-2 1.8H7.5a2 2 0 0 1-2-1.8Z" />
      <path d="M5.5 10h9" />
    </>
  ),
  server: (
    <>
      <rect x="3" y="3" width="14" height="6" rx="1.5" />
      <rect x="3" y="11" width="14" height="6" rx="1.5" />
      <circle cx="6.5" cy="6" r="0.8" fill="currentColor" />
      <circle cx="6.5" cy="14" r="0.8" fill="currentColor" />
    </>
  ),
  shield: (
    <>
      <path d="M10 2 17 5v5c0 4.5-3 7.5-7 8.8C6 17.5 3 14.5 3 10V5Z" />
      <path d="m7 10 2 2 4-4" />
    </>
  ),
  split: (
    <>
      <path d="M3 10h6M9 10l6-5M9 10l6 5" />
      <path d="M13 3h4v4M13 17h4v-4" />
    </>
  ),
  phone: (
    <>
      <rect x="5" y="2" width="10" height="16" rx="2" />
      <path d="M9 15h2" />
    </>
  ),
};

/* ---------- 1. PIPELINE SCENE (Step 4) ---------- */

type ScenarioId = "ok" | "401" | "429" | "504";

interface PipelineFrame {
  node: number; // 0..5
  stage: string;
  status: string;
  statusTone?: "good" | "bad" | "warn";
  reached: string;
  latency: string;
  caption: string;
  tag: string;
  tagTone: "ok" | "bad" | "warn" | "blue";
  packetTone: "blue" | "good" | "bad" | "warn";
  packetBack?: boolean;
  badges?: Partial<Record<number, { text: string; tone: "good" | "bad" | "warn" }>>;
  tokens?: number;
}

const PIPELINE_SCENARIOS: Record<ScenarioId, { label: string; short: string; tone: "ok" | "bad" | "warn"; frames: PipelineFrame[] }> = {
  ok: {
    label: "200 OK · Happy path",
    short: "200 OK",
    tone: "ok",
    frames: [
      {
        node: 0,
        stage: "0 · Client",
        status: "sending",
        reached: "No",
        latency: "0 ms",
        caption: "The mobile app sends <b>HTTPS GET /orders/42</b> with a valid bearer token to the single gateway address.",
        tag: "Start",
        tagTone: "blue",
        packetTone: "blue",
        tokens: 3,
      },
      {
        node: 1,
        stage: "1 · TLS",
        status: "decrypted",
        reached: "No",
        latency: "2 ms",
        caption: "The gateway terminates <b>TLS</b> here using its certificate. Services behind it speak fast plain HTTP inside the private network.",
        tag: "TLS OK",
        tagTone: "ok",
        packetTone: "blue",
        badges: { 1: { text: "TLS ended", tone: "good" } },
        tokens: 3,
      },
      {
        node: 2,
        stage: "2 · Route",
        status: "matched",
        reached: "No",
        latency: "3 ms",
        caption: "Path <code>/orders/42</code> matches rule <code>/orders/*</code> → target is the <b>Orders service</b> (not Users or Payments).",
        tag: "Routed",
        tagTone: "ok",
        packetTone: "blue",
        badges: { 2: { text: "→ Orders", tone: "good" } },
        tokens: 3,
      },
      {
        node: 3,
        stage: "3 · Auth",
        status: "verified",
        reached: "No",
        latency: "4 ms",
        caption: "Token signature is valid. The gateway checks <b>who</b> is calling (coarse check); Orders still checks if they own order 42.",
        tag: "Token OK",
        tagTone: "ok",
        packetTone: "blue",
        badges: { 3: { text: "Valid JWT", tone: "good" } },
        tokens: 3,
      },
      {
        node: 4,
        stage: "4 · Rate limit",
        status: "allowed",
        reached: "No",
        latency: "5 ms",
        caption: "Partner token bucket drops from <b>3 → 2</b>. Under limit, so the request is allowed forward.",
        tag: "2/3 left",
        tagTone: "ok",
        packetTone: "blue",
        badges: { 4: { text: "2 / 3 tokens", tone: "good" } },
        tokens: 2,
      },
      {
        node: 5,
        stage: "5 · Forward",
        status: "200 OK",
        statusTone: "good",
        reached: "Yes",
        latency: "28 ms",
        caption: "Gateway forwards to a healthy <b>Orders</b> instance with a 3 s timeout, compresses the response, and returns <b>200 OK</b>.",
        tag: "200 OK",
        tagTone: "ok",
        packetTone: "good",
        packetBack: true,
        badges: { 5: { text: "200 OK", tone: "good" } },
        tokens: 2,
      },
    ],
  },
  "401": {
    label: "401 · No token",
    short: "401 Auth",
    tone: "bad",
    frames: [
      {
        node: 0,
        stage: "0 · Client",
        status: "sending",
        reached: "No",
        latency: "0 ms",
        caption: "A script sends <b>GET /orders/42</b> with <b>no Authorization token</b>.",
        tag: "No token",
        tagTone: "warn",
        packetTone: "warn",
        tokens: 3,
      },
      {
        node: 1,
        stage: "1 · TLS",
        status: "decrypted",
        reached: "No",
        latency: "2 ms",
        caption: "HTTPS still decrypts cleanly at the gateway so headers can be inspected.",
        tag: "TLS OK",
        tagTone: "ok",
        packetTone: "warn",
        tokens: 3,
      },
      {
        node: 2,
        stage: "2 · Route",
        status: "matched",
        reached: "No",
        latency: "3 ms",
        caption: "The path <code>/orders/42</code> requires authentication before it can be forwarded.",
        tag: "Needs auth",
        tagTone: "warn",
        packetTone: "warn",
        tokens: 3,
      },
      {
        node: 3,
        stage: "3 · Auth",
        status: "401 Unauthorized",
        statusTone: "bad",
        reached: "No",
        latency: "4 ms",
        caption: "<b>Stopped at the door!</b> The gateway immediately answers <b>401 Unauthorized</b>. Rate limiter and Orders are <b>never touched</b>.",
        tag: "401 Blocked",
        tagTone: "bad",
        packetTone: "bad",
        packetBack: true,
        badges: { 3: { text: "401 Rejected", tone: "bad" }, 5: { text: "never called", tone: "good" } },
        tokens: 3,
      },
    ],
  },
  "429": {
    label: "429 · Rate limited",
    short: "429 Limit",
    tone: "warn",
    frames: [
      {
        node: 0,
        stage: "0 · Client",
        status: "bursting",
        reached: "No",
        latency: "0 ms",
        caption: "A partner script already spent all <b>3 tokens</b> in its bucket and fires a 4th request immediately.",
        tag: "Burst",
        tagTone: "warn",
        packetTone: "warn",
        tokens: 0,
      },
      {
        node: 3,
        stage: "1–3 · Passed",
        status: "valid token",
        reached: "No",
        latency: "4 ms",
        caption: "TLS, route matching, and token signature all pass — the caller <i>is</i> legitimate, just too noisy.",
        tag: "Auth OK",
        tagTone: "ok",
        packetTone: "warn",
        tokens: 0,
      },
      {
        node: 4,
        stage: "4 · Rate limit",
        status: "429 Too Many",
        statusTone: "bad",
        reached: "No",
        latency: "5 ms",
        caption: "<b>Bucket is 0 / 3!</b> Gateway rejects with <b>429 Too Many Requests</b> (+ <code>Retry-After</code>) before Orders feels the spike.",
        tag: "429 Shed",
        tagTone: "bad",
        packetTone: "bad",
        packetBack: true,
        badges: { 4: { text: "0 / 3 → 429", tone: "bad" }, 5: { text: "protected", tone: "good" } },
        tokens: 0,
      },
    ],
  },
  "504": {
    label: "504 · Slow service",
    short: "504 Timeout",
    tone: "bad",
    frames: [
      {
        node: 0,
        stage: "0 · Client",
        status: "sending",
        reached: "No",
        latency: "0 ms",
        caption: "Valid checkout call arrives at the gateway during a Payments database stall.",
        tag: "Valid call",
        tagTone: "blue",
        packetTone: "blue",
        tokens: 2,
      },
      {
        node: 4,
        stage: "1–4 · Edge checks",
        status: "passed",
        reached: "No",
        latency: "5 ms",
        caption: "TLS, route, token, and rate limit all pass cleanly.",
        tag: "Checks OK",
        tagTone: "ok",
        packetTone: "blue",
        tokens: 1,
      },
      {
        node: 5,
        stage: "5 · Forward",
        status: "waiting…",
        statusTone: "warn",
        reached: "Yes",
        latency: "2,100 ms",
        caption: "Gateway forwards to <b>Payments</b> with a strict <b>3 s timeout</b> (illustrative). Payments hangs without answering.",
        tag: "3 s timer",
        tagTone: "warn",
        packetTone: "warn",
        badges: { 5: { text: "hanging…", tone: "warn" } },
        tokens: 1,
      },
      {
        node: 5,
        stage: "6 · Error path",
        status: "504 Timeout",
        statusTone: "bad",
        reached: "Yes",
        latency: "3,005 ms",
        caption: "Timer expires! Gateway cuts the call and returns a clean <b>504 Gateway Timeout</b> so the client isn't stuck forever.",
        tag: "504 Returned",
        tagTone: "bad",
        packetTone: "bad",
        packetBack: true,
        badges: { 5: { text: "504 Timeout", tone: "bad" } },
        tokens: 1,
      },
    ],
  },
};

const PIPE_NODES = [
  { x: 64, label: "Client", sub: "mobile app", pal: PAL.client, icon: ICONS.client },
  { x: 184, label: "1 · TLS", sub: "decrypt", pal: PAL.tls, icon: ICONS.lock },
  { x: 304, label: "2 · Route", sub: "/orders/*", pal: PAL.route, icon: ICONS.route },
  { x: 424, label: "3 · Auth", sub: "verify JWT", pal: PAL.auth, icon: ICONS.auth },
  { x: 544, label: "4 · Limit", sub: "token bucket", pal: PAL.limit, icon: ICONS.limit },
  { x: 676, label: "5 · Service", sub: "Orders / Pay", pal: PAL.server, icon: ICONS.server },
];

const SCENARIO_ORDER: ScenarioId[] = ["ok", "401", "429", "504"];

/** Flat ordered list across all 4 scenarios so top Next walks 200 OK → 401 → 429 → 504 start to end. */
const FLAT_PIPELINE = SCENARIO_ORDER.flatMap((scenarioId) =>
  PIPELINE_SCENARIOS[scenarioId].frames.map((frame, frameIdx) => ({
    scenarioId,
    frameIdx,
    totalInScenario: PIPELINE_SCENARIOS[scenarioId].frames.length,
    frame,
  })),
);

export const PIPELINE_TOTAL_FRAMES = FLAT_PIPELINE.length;

const scenarioStartIndex = (id: ScenarioId) => FLAT_PIPELINE.findIndex((item) => item.scenarioId === id);

export function GatewayPipelineScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; globalIdx: number } | null>(null);
  const globalIdx = Math.min(Math.max(0, manual && manual.at === at ? manual.globalIdx : at), FLAT_PIPELINE.length - 1);
  const entry = FLAT_PIPELINE[globalIdx];
  const scenario = entry.scenarioId;
  const idx = entry.frameIdx;
  const spec = PIPELINE_SCENARIOS[scenario];
  const f = entry.frame;
  const nodeX = PIPE_NODES[f.node].x;
  const pktColor =
    f.packetTone === "good" ? "#3d6b26" : f.packetTone === "bad" ? "#a8402f" : f.packetTone === "warn" ? "#b88218" : "#2f4f9a";

  const jumpTo = (gIdx: number) => {
    setManual({ at, globalIdx: gIdx });
    onPick?.(gIdx);
  };

  const pickScenario = (id: ScenarioId) => {
    const start = scenarioStartIndex(id);
    if (start >= 0) jumpTo(start);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.scenarioGroup} role="group" aria-label="Choose a request scenario">
          {SCENARIO_ORDER.map((id) => {
            const sc = PIPELINE_SCENARIOS[id];
            const toneClass = sc.tone === "ok" ? s.pillOk : sc.tone === "bad" ? s.pillBad : s.pillWarn;
            return (
              <button
                key={id}
                type="button"
                className={`${s.pill} ${toneClass}`}
                aria-pressed={scenario === id}
                onClick={() => pickScenario(id)}
              >
                {sc.label}
              </button>
            );
          })}
        </div>
        <span className={s.hint}>
          {spec.short} {idx + 1}/{spec.frames.length} · Step {globalIdx + 1}/{FLAT_PIPELINE.length}
        </span>
      </div>

      <div className={s.canvasCard}>
        <svg className={s.svg} viewBox="0 0 748 296" role="img" aria-label="3D isometric API gateway pipeline">
          {/* Gateway boundary plate wrapping checkpoints 1–4 */}
          <rect
            x="128"
            y="34"
            width="474"
            height="174"
            rx="18"
            fill="rgba(242,178,126,0.10)"
            stroke="#c98d59"
            strokeWidth="1.8"
            strokeDasharray="6 5"
          />
          <text x="365" y="53" textAnchor="middle" fontSize="11" fontWeight="700" fill="#8f5a2c" letterSpacing="0.06em">
            INSIDE THE API GATEWAY (EDGE PIPELINE)
          </text>

          {/* Connecting pipeline tracks */}
          {PIPE_NODES.slice(0, -1).map((n, i) => {
            const next = PIPE_NODES[i + 1];
            const passed = i < f.node && !(scenario === "401" && i >= 3) && !(scenario === "429" && i >= 4);
            const blocked = (scenario === "401" && f.node === 3 && i >= 3) || (scenario === "429" && f.node === 4 && i >= 4);
            return (
              <line
                key={i}
                x1={n.x + 36}
                y1={124}
                x2={next.x - 36}
                y2={124}
                stroke={blocked ? "#cdbfab" : passed ? "#3d6b26" : "#b8ab9a"}
                strokeWidth={passed ? 3 : 2.2}
                className={blocked ? s.flowDash : undefined}
              />
            );
          })}

          {/* Lower track baseline for the moving packet (never overlaps top badges or labels) */}
          <line x1="64" y1="226" x2="676" y2="226" stroke="#e2d6c6" strokeWidth="2" strokeDasharray="4 5" />

          {/* Return path line when bouncing 401/429/504 or returning 200 */}
          {f.packetBack && (
            <path
              d={`M ${nodeX} 234 C ${nodeX} 274, 64 274, 64 234`}
              fill="none"
              stroke={pktColor}
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
          )}

          {/* 3D isometric blocks */}
          {PIPE_NODES.map((n, i) => {
            const isBlockedTarget = (scenario === "401" && i > 3 && f.node >= 3) || (scenario === "429" && i > 4 && f.node >= 4);
            const isFail = (scenario === "401" && i === 3 && f.node === 3) || (scenario === "429" && i === 4 && f.node === 4) || (scenario === "504" && i === 5 && idx === 3);
            const pal = isFail ? PAL.bad : isBlockedTarget ? PAL.muted : n.pal;
            const b = f.badges?.[i];
            const isTarget = i === f.node;
            return (
              <IsoBlock
                key={n.label}
                cx={n.x}
                cy={122}
                hw={40}
                hh={21}
                depth={22}
                pal={pal}
                active={isTarget}
                dim={isBlockedTarget}
                label={n.label}
                sub={i === 4 && typeof f.tokens === "number" ? `${f.tokens}/3 tokens` : n.sub}
                badge={b?.text}
                badgeTone={b?.tone}
                icon={n.icon}
                anchor={isTarget}
                anchorOffset={82}
                onClick={() => {
                  const match = FLAT_PIPELINE.findIndex((it) => it.scenarioId === scenario && it.frame.node === i);
                  if (match >= 0) jumpTo(match);
                }}
              />
            );
          })}

          {/* Moving packet indicator placed cleanly BELOW the blocks (never covers badges or text) */}
          <g className={s.packet} style={{ transform: `translate(${f.packetBack ? 64 : nodeX}px, 226px)` }}>
            <circle r="9.5" fill={pktColor} stroke="#2a2622" strokeWidth="2" />
            <circle r="3.2" fill="#fff" />
          </g>
        </svg>
      </div>

      <div className={s.caption}>
        <div dangerouslySetInnerHTML={{ __html: f.caption }} />
        <span
          className={`${s.captionTag} ${
            f.tagTone === "ok" ? s.tagOk : f.tagTone === "bad" ? s.tagBad : f.tagTone === "warn" ? s.tagWarn : s.tagBlue
          }`}
        >
          {f.tag}
        </span>
      </div>

      <dl className={s.metrics}>
        <div className={s.metric}>
          <dt>Stage</dt>
          <dd>{f.stage}</dd>
        </div>
        <div className={s.metric} data-tone={f.statusTone}>
          <dt>HTTP Status</dt>
          <dd>{f.status}</dd>
        </div>
        <div className={s.metric} data-tone={f.reached === "No" && (scenario === "401" || scenario === "429") && f.packetBack ? "good" : undefined}>
          <dt>Service reached?</dt>
          <dd>{f.reached}</dd>
        </div>
        <div className={s.metric} data-tone={scenario === "504" && idx >= 2 ? "bad" : undefined}>
          <dt>Elapsed (illustrative)</dt>
          <dd>{f.latency}</dd>
        </div>
      </dl>
    </div>
  );
}

/* ---------- 2. FIVE ROLES SCENE (Step 3) ---------- */

const ROLE_INFO = [
  {
    id: "fwd",
    label: "Forward proxy",
    sub: "client side",
    where: "Sits beside the client, before the internet.",
    job: "Hides clients from websites (VPN, office filter, egress rules).",
    tag: "Protects Clients",
    pointers: [
      { label: "Who Uses It", text: "Employees, schools, home users — sits on the CLIENT side." },
      { label: "What It Hides", text: "Your real device IP address from public websites." },
      { label: "Real Examples", text: "Company VPN, Squid proxy, corporate web filter." },
      { label: "Main Jobs", text: "Block risky websites, log outbound traffic, bypass geo-blocks." },
    ],
    pro: "One central checkpoint protects & controls every user device going out.",
    con: "Slows everyone down if overloaded; doesn't protect your backend APIs.",
    pal: PAL.client,
    icon: ICONS.shield,
    x: 158,
  },
  {
    id: "rev",
    label: "Reverse proxy",
    sub: "1 app door",
    where: "Sits in front of your servers, facing the internet.",
    job: "Hides server IPs, ends TLS, compresses and caches static pages.",
    tag: "Protects Servers",
    pointers: [
      { label: "Who Uses It", text: "Website owners — sits on the SERVER side facing users." },
      { label: "What It Hides", text: "Your internal server IPs and port numbers from attackers." },
      { label: "Real Examples", text: "Nginx, Caddy, HAProxy, Cloudflare edge." },
      { label: "Main Jobs", text: "TLS/HTTPS termination, gzip compression, static file caching." },
    ],
    pro: "One hardened front door shields every backend machine inside your VPC.",
    con: "Basic reverse proxies don't know per-user API plans, JWTs, or quotas.",
    pal: PAL.tls,
    icon: ICONS.lock,
    x: 274,
  },
  {
    id: "lb",
    label: "Load balancer",
    sub: "pool spreader",
    where: "Sits in front of identical copies of one service.",
    job: "Spreads requests by health & load. Knows nothing about API quotas.",
    tag: "Spreads Traffic",
    pointers: [
      { label: "Main Question", text: "“Which healthy copy of this exact service is least busy?”" },
      { label: "How It Routes", text: "Round-robin, least connections, or consistent hashing." },
      { label: "Real Examples", text: "AWS ALB / NLB, HAProxy, Kubernetes Service." },
      { label: "Health Checks", text: "Automatically stops sending traffic to crashed instances." },
    ],
    pro: "Scales horizontally from 2 servers to 200 without users noticing.",
    con: "Only picks a server — does NOT validate JWTs or throttle abusive API keys.",
    pal: PAL.route,
    icon: ICONS.split,
    x: 390,
  },
  {
    id: "gw",
    label: "API gateway",
    sub: "many services",
    where: "Front door of a microservice fleet.",
    job: "Routes by API path, verifies tokens, enforces rate limits & logs once.",
    tag: "API Control Plane",
    pointers: [
      { label: "Main Question", text: "“Is this caller allowed, within quota, and which service?”" },
      { label: "Path Routing", text: "/users/* → Users svc, /orders/* → Orders svc." },
      { label: "Real Examples", text: "Kong, AWS API Gateway, Envoy, Apigee, Traefik." },
      { label: "Cross-Cutting Jobs", text: "JWT auth, rate limiting (429), CORS, request IDs, tracing." },
    ],
    pro: "Write auth, rate limits, and logging ONCE instead of in 30 microservices.",
    con: "Never put business logic here or it becomes a fragile 'God Gateway'!",
    pal: PAL.auth,
    icon: ICONS.auth,
    x: 506,
  },
  {
    id: "bff",
    label: "BFF",
    sub: "per client",
    where: "Directly behind the gateway, one per client team.",
    job: "Shapes small payloads for Mobile and rich payloads for Web independently.",
    tag: "Backend For Frontend",
    pointers: [
      { label: "Main Problem Solved", text: "Mobile needs tiny JSON; Web wants rich nested dashboard data." },
      { label: "Ownership", text: "Each client team (iOS, Android, Web) owns its own small BFF." },
      { label: "Real Examples", text: "Mobile BFF merges Orders + Loyalty in 1 call to save battery." },
      { label: "Where It Sits", text: "Right behind the API gateway, calling internal microservices." },
    ],
    pro: "Mobile ships faster with tailored payloads without slowing down Web teams.",
    con: "More small services to maintain — overkill for a single simple web app.",
    pal: PAL.bff,
    icon: ICONS.phone,
    x: 622,
  },
];

export function GatewayRolesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; role: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.role : at), ROLE_INFO.length - 1);
  const active = ROLE_INFO[idx];
  const selectRole = (i: number) => {
    setManual({ at, role: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.scenarioGroup} role="group" aria-label="Pick a role">
          {ROLE_INFO.map((r, i) => (
            <button
              key={r.id}
              type="button"
              className={`${s.pill} ${s.pillOk}`}
              aria-pressed={idx === i}
              onClick={() => selectRole(i)}
            >
              {i + 1}. {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className={s.canvasCard}>
        <svg className={s.svg} viewBox="0 0 748 242" role="img" aria-label="Where each proxy role sits from client to services">
          {/* Two trust zones */}
          <rect x="18" y="30" width="194" height="170" rx="16" fill="rgba(185,205,247,0.14)" stroke="#85a6dc" strokeWidth="1.6" strokeDasharray="5 5" />
          <text x="115" y="49" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2f4f9a" letterSpacing="0.06em">
            CLIENT SIDE
          </text>
          <rect x="224" y="30" width="506" height="170" rx="16" fill="rgba(191,226,168,0.14)" stroke="#7ea863" strokeWidth="1.6" strokeDasharray="5 5" />
          <text x="477" y="49" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3d6b26" letterSpacing="0.06em">
            YOUR CLOUD / SERVER SIDE (EDGE ORDER)
          </text>

          {/* Connecting line */}
          <line x1="66" y1="118" x2="700" y2="118" stroke="#b8ab9a" strokeWidth="2.5" strokeDasharray="6 5" />

          {/* Client anchor */}
          <IsoBlock cx={62} cy={114} hw={30} hh={16} depth={18} pal={PAL.client} label="Users" icon={ICONS.client} />

          {/* 5 Roles */}
          {ROLE_INFO.map((r, i) => (
            <IsoBlock
              key={r.id}
              cx={r.x}
              cy={114}
              hw={38}
              hh={19}
              depth={20}
              pal={r.pal}
              active={idx === i}
              dim={idx !== i}
              label={r.label}
              sub={r.sub}
              badge={idx === i ? `Role ${i + 1}/5` : undefined}
              badgeTone="good"
              icon={r.icon}
              anchor={idx === i}
              onClick={() => selectRole(i)}
            />
          ))}

          {/* Microservices tail */}
          <IsoBlock cx={700} cy={114} hw={24} hh={14} depth={18} pal={PAL.server} label="Svcs" icon={ICONS.server} />
        </svg>
      </div>

      <div className={s.detailCard} role="region" aria-label={`${active.label} at a glance`}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{active.label} — At a glance</span>
          <span className={s.detailPill} data-tone={active.id}>
            {active.tag}
          </span>
        </div>
        <div className={s.pointerGrid}>
          {active.pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}>
            <b>✓ Big win:</b> {active.pro}
          </div>
          <div className={s.conBox}>
            <b>⚠ Watch out:</b> {active.con}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. BOUNDARY SCENE (Step 5: Thin Gateway vs God Gateway) ---------- */

export function GatewayBoundaryScene({ at = 0 }: { at?: number }) {
  const [manual, setManual] = useState<{ at: number; pick: "thin" | "god" } | null>(null);
  const pick: "thin" | "god" = manual && manual.at === at ? manual.pick : at >= 1 ? "god" : "thin";
  return (
    <div className={s.wrap}>
      <div className={s.boundaryGrid}>
        <div
          className={s.boundaryBox}
          data-kind="good"
          data-active={pick === "thin"}
          data-point-now={pick === "thin" ? "" : undefined}
          role="button"
          tabIndex={0}
          onClick={() => setManual({ at, pick: "thin" })}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setManual({ at, pick: "thin" });
            }
          }}
        >
          <div className={s.boundaryHead}>
            <h4>Thin gateway (Recommended)</h4>
            <span className={`${s.captionTag} ${s.tagOk}`}>Edge only</span>
          </div>
          <svg className={s.svg} viewBox="0 0 320 176" role="img" aria-label="Thin 3D gateway routing to independent services">
            <line x1="60" y1="84" x2="146" y2="84" stroke="#3d6b26" strokeWidth="2.5" />
            <line x1="176" y1="84" x2="262" y2="48" stroke="#3d6b26" strokeWidth="2" />
            <line x1="176" y1="84" x2="262" y2="112" stroke="#3d6b26" strokeWidth="2" />
            <IsoBlock cx={52} cy={78} hw={28} hh={15} depth={14} pal={PAL.client} label="Clients" icon={ICONS.client} />
            <IsoBlock cx={154} cy={78} hw={38} hh={19} depth={20} pal={PAL.route} active={pick === "thin"} label="Gateway" sub="small & fast" icon={ICONS.route} />
            <IsoBlock cx={268} cy={38} hw={30} hh={15} depth={16} pal={PAL.server} label="Orders" sub="pricing" icon={ICONS.server} />
            <IsoBlock cx={268} cy={106} hw={30} hh={15} depth={16} pal={PAL.server} label="Pay" sub="ledger" icon={ICONS.server} />
          </svg>
          <div className={s.chipList}>
            <span className={`${s.chip} ${s.chipGood}`}>TLS</span>
            <span className={`${s.chip} ${s.chipGood}`}>Path routing</span>
            <span className={`${s.chip} ${s.chipGood}`}>Token check</span>
            <span className={`${s.chip} ${s.chipGood}`}>Rate limit</span>
            <span className={`${s.chip} ${s.chipGood}`}>Logs</span>
          </div>
        </div>

        <div
          className={s.boundaryBox}
          data-kind="bad"
          data-active={pick === "god"}
          data-point-now={pick === "god" ? "" : undefined}
          role="button"
          tabIndex={0}
          onClick={() => setManual({ at, pick: "god" })}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setManual({ at, pick: "god" });
            }
          }}
        >
          <div className={s.boundaryHead}>
            <h4>God gateway (Anti-pattern)</h4>
            <span className={`${s.captionTag} ${s.tagBad}`}>Logic creep</span>
          </div>
          <svg className={s.svg} viewBox="0 0 320 176" role="img" aria-label="Bloated God gateway overloaded with business rules">
            <line x1="60" y1="84" x2="146" y2="84" stroke="#a8402f" strokeWidth="2.5" />
            <line x1="184" y1="84" x2="262" y2="48" stroke="#cdbfab" strokeWidth="2" strokeDasharray="4 4" />
            <line x1="184" y1="84" x2="262" y2="112" stroke="#cdbfab" strokeWidth="2" strokeDasharray="4 4" />
            <IsoBlock cx={52} cy={78} hw={28} hh={15} depth={14} pal={PAL.client} label="Clients" icon={ICONS.client} />
            <IsoBlock
              cx={158}
              cy={62}
              hw={44}
              hh={22}
              depth={42}
              pal={PAL.bad}
              active={pick === "god"}
              label="God GW"
              sub="1 deploy breaks all"
              badge={pick === "god" ? "bottleneck" : undefined}
              badgeTone="bad"
              icon={ICONS.server}
            />
            <IsoBlock cx={268} cy={40} hw={26} hh={13} depth={14} pal={PAL.muted} dim label="Orders" />
            <IsoBlock cx={268} cy={104} hw={26} hh={13} depth={14} pal={PAL.muted} dim label="Pay" />
          </svg>
          <div className={s.chipList}>
            <span className={`${s.chip} ${s.chipBad}`}>Pricing rules</span>
            <span className={`${s.chip} ${s.chipBad}`}>Tax & coupons</span>
            <span className={`${s.chip} ${s.chipBad}`}>DB permissions</span>
            <span className={`${s.chip} ${s.chipWarn}`}>Team bottleneck</span>
          </div>
        </div>
      </div>

      <div className={s.caption}>
        <div>
          {pick === "thin" ? (
            <>
              <strong>Rule: edge concerns yes, business logic no.</strong> Teams deploy Orders and Payments freely without waiting on a central gateway team.
            </>
          ) : (
            <>
              <strong>One bug takes down every API.</strong> Moving pricing, validation, or per-record ownership into the gateway couples every team together.
            </>
          )}
        </div>
        <span className={`${s.captionTag} ${pick === "thin" ? s.tagOk : s.tagBad}`}>
          {pick === "thin" ? "Decoupled" : "Coupled risk"}
        </span>
      </div>
    </div>
  );
}
