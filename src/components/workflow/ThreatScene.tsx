"use client";

/*
 * Bespoke white-stage visual scenes for Threat Modeling & Defense in Depth:
 *   1. ThreatPillarsScene   (Step 1, moments: 2) — STRIDE Threats vs Defense in Depth + At a glance 4-pointer card + synced mini SVG
 *   2. ThreatStrideScene    (Step 2, moments: 7) — Data-Flow Diagram (User → Gateway → API → DB) with Trust Boundaries + 6 STRIDE strikes & shields
 *   3. ThreatLayersScene    (Step 3, moments: 7) — Concentric / stacked Defense-in-Depth shield pipeline stopping exploits before the DB
 *   4. ThreatSystemsScene   (Step 4, moments: 4) — 2×2 Next-synced spotlight grid (SQLi/XSS, SSRF/IDOR, CSRF/Replay, Supply Chain)
 *   5. ThreatChooseScene    (Step 5, moments: 4) — 4 real-world architecture cases + animated winning defense lane
 *   6. ThreatInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 single-line tabs + Q&As + 30s copyable pitch
 */

import { useState } from "react";
import s from "./ThreatScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO PILLARS: STRIDE THREATS vs DEFENSE IN DEPTH (moments: 2)
 * ========================================================================== */

const THREAT_PILLARS = [
  {
    id: "bad" as const,
    title: "1 · STRIDE Threats",
    icon: "/icons/threat/shield-magnify.jpg",
    badge: "1 of 2",
    meta: "Systematically hunt all 6 attack classes at every Trust Boundary before writing code",
    heading: "STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) — At a glance",
    tag: "Find Flaws Early · Design Phase",
    pointers: [
      {
        label: "Everyday analogy",
        text: "An architect walking a bank blueprint with a burglar checklist — inspecting every door, window, and vault before pouring concrete.",
      },
      {
        label: "Start with a DFD (Data-Flow Diagram)",
        text: "Sketch Users, API (Application Programming Interface) Gateway, App Services, and DB (Database), then draw dashed Trust Boundaries.",
      },
      {
        label: "Walk all 6 letters",
        text: "Ask how an attacker can Spoof identity, Tamper with bytes, Repudiate actions, Leak Information, cause Denial of Service, or Escalate Privilege.",
      },
      {
        label: "Shift-left payoff",
        text: "Fixing an SSRF (Server-Side Request Forgery) or IDOR (Insecure Direct Object Reference) on a whiteboard costs 10 minutes instead of a breach.",
      },
    ],
    pro: "Turns vague security worries into a repeatable engineering checklist tied to exact arrows and Trust Boundaries.",
    con: "Modeling once at launch and never updating the diagram when new webhooks or third-party integrations ship leaves blind spots.",
  },
  {
    id: "server" as const,
    title: "2 · Defense in Depth",
    icon: "/icons/threat/trust-gate.jpg",
    badge: "2 of 2",
    meta: "Stack independent security layers so a single bug or bypassed firewall never exposes the database",
    heading: "Defense in Depth (Layered Security Controls) — At a glance",
    tag: "Zero Single Point of Failure",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A medieval castle with a moat, outer wall, locked gate, guard patrol, and inner vault — breaching one barrier still leaves four more.",
      },
      {
        label: "Assume any 1 layer can fail",
        text: "If an Edge WAF (Web Application Firewall) misses a crafted payload, Gateway Auth, parameterized queries, and Least Privilege still stop it.",
      },
      {
        label: "Shrink the blast radius",
        text: "Zero Trust identity and scoped IAM (Identity and Access Management) roles ensure one compromised pod cannot read every customer row.",
      },
      {
        label: "Detect what slips through",
        text: "Immutable audit logs and anomaly alerts catch lateral movement in seconds so defenders can revoke tokens and isolate nodes.",
      },
    ],
    pro: "Prevents a single misconfigured header, library CVE (Common Vulnerabilities and Exposures), or leaked credential from becoming a total breach.",
    con: "Piling on unmonitored layers adds latency and alert fatigue unless each ring owns a distinct threat class.",
  },
] as const;

export function ThreatPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), THREAT_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = THREAT_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Use STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) to find flaws on your architecture diagram, then stack Defense in Depth layers so no single bug compromises your data.
        </span>
      </div>

      <div className={s.grid2}>
        {THREAT_PILLARS.map((t, i) => {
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

        {/* Synced animated mini overview SVG */}
        <div
          style={{
            border: "1.4px solid #e6dccd",
            borderRadius: 12,
            background: "#faf7f2",
            padding: "8px 10px",
          }}
        >
          {idx === 0 ? (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="High-level STRIDE threat modeling flow scanning requests across a Trust Boundary from User to API to Database"
            >
              {/* Wires */}
              <path d="M 126 59 L 270 59" stroke="#a8402f" strokeWidth="2.2" fill="none" />
              <path d="M 404 59 L 520 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              {/* Trust Boundary dashed line */}
              <line x1="198" y1="12" x2="198" y2="106" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 4" />
              {/* Animated dots BEFORE cards */}
              <circle r="3.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1" className={s.motionDot}>
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 126 59 L 270 59" />
              </circle>
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1" className={s.motionDot}>
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 404 59 L 520 59" />
              </circle>

              {/* User */}
              <rect x="16" y="26" width="110" height="66" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="71" y="54" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">External User</text>
              <text x="71" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Untrusted input</text>

              {/* Trust Boundary label */}
              <rect x="148" y="10" width="100" height="20" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
              <text x="198" y="23" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#7c271b">Trust Boundary</text>

              {/* STRIDE Scan API */}
              <rect x="270" y="20" width="134" height="78" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
              <text x="337" y="46" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">API Service</text>
              <text x="337" y="64" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Scan S·T·R·I·D·E</text>
              <text x="337" y="80" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Verify every arrow</text>

              {/* Protected DB */}
              <rect x="520" y="26" width="144" height="66" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="592" y="54" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">Primary DB</text>
              <text x="592" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Crown-jewel data</text>
            </svg>
          ) : (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="High-level Defense in Depth diagram showing an exploit blocked across stacked Edge WAF, Gateway Auth, Validation, and Least Privilege layers before reaching the Database"
            >
              {/* Attack path */}
              <path d="M 116 59 L 542 59" stroke="#244019" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
              <circle r="3.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1" className={s.motionDot}>
                <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.3s" path="M 116 59 L 368 59" />
              </circle>

              {/* Attacker */}
              <rect x="16" y="28" width="100" height="62" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
              <text x="66" y="55" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Attacker</text>
              <text x="66" y="72" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">Crafted exploit</text>

              {/* 4 Shield Layers */}
              {[
                { x: 144, label: "1 · Edge WAF", sub: "Filter DDoS", fill: "#dfebf9", stroke: "#1e3568" },
                { x: 244, label: "2 · Auth", sub: "MFA & JWT", fill: "#fff3d6", stroke: "#b7852b" },
                { x: 344, label: "3 · Validate", sub: "Stop SQLi ✓", fill: "#e2f2d7", stroke: "#244019" },
                { x: 444, label: "4 · Scoped", sub: "Least Priv", fill: "#fde9ef", stroke: "#7b2541" },
              ].map((ring) => (
                <g key={ring.label}>
                  <rect x={ring.x} y="20" width="90" height="78" rx="11" fill={ring.fill} stroke={ring.stroke} strokeWidth="1.6" />
                  <text x={ring.x + 45} y="52" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={ring.stroke}>{ring.label}</text>
                  <text x={ring.x + 45} y="70" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">{ring.sub}</text>
                </g>
              ))}

              {/* Safe DB */}
              <rect x="556" y="26" width="108" height="66" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
              <text x="610" y="54" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Safe DB</text>
              <text x="610" y="72" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Unreached ✓</text>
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
 * 2. STEP 2 — STRIDE THREAT MODELING ON A DFD (moments: 7)
 * ========================================================================== */

const STRIDE_STEPS = [
  {
    pill: "1 · What",
    state: "DFD + 6 threat classes",
    tone: "info" as const,
    badge: "DFD Overview",
    badgeTone: "client" as const,
    strikeTarget: "none" as const,
    attackTitle: "",
    attackDetail: "",
    shieldTitle: "",
    shieldDetail: "",
    note: "Start every threat model with a DFD (Data-Flow Diagram): User → API (Application Programming Interface) Gateway → App API → Primary DB (Database), split by dashed Trust Boundaries. Then test all 6 STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) threats on each arrow and box.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Spoofing",
    state: "Fake identity at Gateway",
    tone: "bad" as const,
    badge: "S · Spoofing",
    badgeTone: "bad" as const,
    strikeTarget: "user-gw" as const,
    attackTitle: "S · Spoofing Attack",
    attackDetail: "Stolen password, forged JWT (JSON Web Token), or phishing login pretends to be Alice.",
    shieldTitle: "Shield: Strong Identity",
    shieldDetail: "Enforce MFA (Multi-Factor Authentication), short-lived signed JWTs, and mTLS (Mutual Transport Layer Security).",
    note: "Spoofing (S) strikes at Boundary 1 (User → API Gateway): an attacker impersonates a real user or service using stolen cookies or unsigned tokens. Mitigate with MFA (Multi-Factor Authentication), asymmetrically signed JWT (JSON Web Token) checks, and mTLS (Mutual Transport Layer Security) between services.",
    anchor: { x: 146, y: 20 },
  },
  {
    pill: "3 · Tampering",
    state: "Modified payload in flight",
    tone: "warn" as const,
    badge: "T · Tampering",
    badgeTone: "warn" as const,
    strikeTarget: "gw-api" as const,
    attackTitle: "T · Tampering Attack",
    attackDetail: "Attacker alters order price=$1 in JSON or injects SQL (Structured Query Language) into API input.",
    shieldTitle: "Shield: Integrity & Validation",
    shieldDetail: "Use TLS 1.3 (Transport Layer Security), HMAC (Hash-based Message Authentication Code) signatures, and parameterized queries.",
    note: "Tampering (T) alters data in transit or at rest — like editing a checkout price or injecting SQLi (Structured Query Language Injection) into an API (Application Programming Interface) field. Mitigate with TLS 1.3 (Transport Layer Security), HMAC (Hash-based Message Authentication Code) request signing, server-side price lookups, and parameterized queries.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "4 · Repudiation",
    state: "Denying an action occurred",
    tone: "warn" as const,
    badge: "R · Repudiation",
    badgeTone: "warn" as const,
    strikeTarget: "api" as const,
    attackTitle: "R · Repudiation Risk",
    attackDetail: "Insider or user transfers $50,000, wipes app logs, and claims they never clicked Approve.",
    shieldTitle: "Shield: Tamper-Proof Audit",
    shieldDetail: "Write append-only WORM (Write-Once-Read-Many) signed audit logs with actor ID, timestamp, and request hash.",
    note: "Repudiation (R) happens at the App API when a malicious user or insider performs a sensitive write and later denies it because logs were missing or editable. Mitigate with append-only WORM (Write-Once-Read-Many) audit trails, cryptographic log chaining, and separate log-storage credentials.",
    anchor: { x: 432, y: 20 },
  },
  {
    pill: "5 · Info Leak",
    state: "PII / secrets exposed",
    tone: "db" as const,
    badge: "I · Info Disclosure",
    badgeTone: "db" as const,
    strikeTarget: "api-db" as const,
    attackTitle: "I · Information Disclosure",
    attackDetail: "Verbose stack trace, public object bucket, or unencrypted DB backup leaks customer PII.",
    shieldTitle: "Shield: Encrypt & Redact",
    shieldDetail: "Encrypt at rest with KMS (Key Management Service), enforce TLS, strip stack traces, and mask PII in logs.",
    note: "Information Disclosure (I) leaks confidential PII (Personally Identifiable Information), API keys, or schema details across Boundary 2 (App API ↔ Primary DB). Mitigate with envelope encryption via KMS (Key Management Service), private buckets, generic client error messages, and automated secret scanning.",
    anchor: { x: 590, y: 20 },
  },
  {
    pill: "6 · Denial (DoS)",
    state: "Flooding the Edge Gateway",
    tone: "bad" as const,
    badge: "D · Denial of Service",
    badgeTone: "bad" as const,
    strikeTarget: "gw" as const,
    attackTitle: "D · Denial of Service (DoS)",
    attackDetail: "Botnet floods 1M requests/sec or expensive regex/search queries to starve real users.",
    shieldTitle: "Shield: Edge Absorption",
    shieldDetail: "Deploy Anycast CDN (Content Delivery Network), Edge WAF, per-key rate limits, and query timeouts.",
    note: "Denial of Service (D) exhausts CPU, bandwidth, or DB (Database) connection pools at the public edge so legitimate users see timeouts. Mitigate with Anycast DDoS (Distributed Denial of Service) scrubbing, token-bucket rate limiting at the API Gateway, strict request timeouts, and circuit breakers.",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "7 · Priv Escalate",
    state: "User gains Admin / Root",
    tone: "bad" as const,
    badge: "E · Elevation of Priv",
    badgeTone: "bad" as const,
    strikeTarget: "db" as const,
    attackTitle: "E · Elevation of Privilege",
    attackDetail: "Regular user swaps role=admin, exploits IDOR (/orders/999), or breaks out to DB superuser.",
    shieldTitle: "Shield: Least Privilege & RBAC",
    shieldDetail: "Enforce server-side RBAC (Role-Based Access Control), object ownership checks, and scoped non-root DB roles.",
    note: "Elevation of Privilege (E) lets a low-trust caller execute admin actions or read another tenant's rows via IDOR (Insecure Direct Object Reference) or over-privileged service roles. Mitigate with server-side RBAC (Role-Based Access Control), per-object authorization checks, and Least Privilege DB credentials.",
    anchor: { x: 590, y: 254 },
  },
] as const;

export function ThreatStrideScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), STRIDE_STEPS.length - 1);
  const step = STRIDE_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const hlUser = step.strikeTarget === "user-gw";
  const hlGw = step.strikeTarget === "user-gw" || step.strikeTarget === "gw-api" || step.strikeTarget === "gw";
  const hlApi = step.strikeTarget === "gw-api" || step.strikeTarget === "api" || step.strikeTarget === "api-db";
  const hlDb = step.strikeTarget === "api-db" || step.strikeTarget === "db";

  const strikeX =
    step.strikeTarget === "user-gw"
      ? 162
      : step.strikeTarget === "gw"
        ? 256
        : step.strikeTarget === "gw-api"
          ? 344
          : step.strikeTarget === "api"
            ? 432
            : step.strikeTarget === "api-db"
              ? 514
              : 590;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Walk a real DFD (Data-Flow Diagram) from User to Primary DB (Database) across 2 Trust Boundaries and watch where each of the 6 STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) threats strikes — and which shield stops it.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>STRIDE on a Data-Flow Diagram (DFD)</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>
              {step.badge}
            </span>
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
              viewBox="0 0 680 272"
              role="img"
              aria-label="Data-Flow Diagram showing User, API Gateway, App API, and Primary Database separated by two dashed Trust Boundaries, highlighting each STRIDE threat and its mitigation shield"
            >
              {/* Zero-overlap outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Trust Boundary 1: Public Internet <-> Edge Gateway */}
              <line x1="162" y1="22" x2="162" y2="152" stroke="#a8402f" strokeWidth="1.9" strokeDasharray="5 4" />
              <rect x="108" y="20" width="108" height="18" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
              <text x="162" y="32" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#7c271b">Trust Boundary 1</text>

              {/* Trust Boundary 2: App Tier <-> Data Tier */}
              <line x1="514" y1="22" x2="514" y2="152" stroke="#4f3285" strokeWidth="1.9" strokeDasharray="5 4" />
              <rect x="460" y="20" width="108" height="18" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.2" />
              <text x="514" y="32" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#4f3285">Trust Boundary 2</text>

              {/* Connecting arrows painted BEFORE boxes */}
              <path
                d="M 124 94 L 196 94"
                stroke={step.strikeTarget === "user-gw" || step.strikeTarget === "gw" ? "#a8402f" : "#1e3568"}
                strokeWidth={step.strikeTarget === "user-gw" || step.strikeTarget === "gw" ? "2.8" : "2.1"}
                fill="none"
              />
              <path
                d="M 316 94 L 372 94"
                stroke={step.strikeTarget === "gw-api" ? "#a8402f" : "#1e3568"}
                strokeWidth={step.strikeTarget === "gw-api" ? "2.8" : "2.1"}
                fill="none"
              />
              <path
                d="M 492 94 L 542 94"
                stroke={step.strikeTarget === "api-db" || step.strikeTarget === "db" ? "#a8402f" : "#4f3285"}
                strokeWidth={step.strikeTarget === "api-db" || step.strikeTarget === "db" ? "2.8" : "2.1"}
                fill="none"
              />

              {/* Animated packets BEFORE nodes */}
              <circle
                r="4.2"
                fill={idx === 0 ? "#1e3568" : "#a8402f"}
                stroke="#2a2622"
                strokeWidth="1.1"
                className={s.motionDot}
              >
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 124 94 L 196 94" />
              </circle>
              <circle
                r="4.2"
                fill={step.strikeTarget === "gw-api" ? "#a8402f" : "#244019"}
                stroke="#2a2622"
                strokeWidth="1.1"
                className={s.motionDot}
              >
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 316 94 L 372 94" />
              </circle>
              <circle
                r="4.2"
                fill={step.strikeTarget === "api-db" || step.strikeTarget === "db" ? "#a8402f" : "#4f3285"}
                stroke="#2a2622"
                strokeWidth="1.1"
                className={s.motionDot}
              >
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.1s" path="M 492 94 L 542 94" />
              </circle>

              {/* Node 1: User */}
              <rect
                x="18"
                y="56"
                width="106"
                height="76"
                rx="13"
                fill={hlUser ? "#fce0dc" : "#dfebf9"}
                stroke={hlUser ? "#a8402f" : "#1e3568"}
                strokeWidth={hlUser ? "2.3" : "1.7"}
              />
              <text x="71" y="88" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={hlUser ? "#7c271b" : "#1e3568"}>
                User / Client
              </text>
              <text x="71" y="106" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                Browser / Mobile
              </text>
              <text x="71" y="121" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#6f665c">
                Public Internet
              </text>

              {/* Node 2: API Gateway */}
              <rect
                x="196"
                y="56"
                width="120"
                height="76"
                rx="13"
                fill={hlGw ? "#fff3d6" : "#e2f2d7"}
                stroke={hlGw ? "#a8402f" : "#244019"}
                strokeWidth={hlGw ? "2.3" : "1.7"}
              />
              <text x="256" y="88" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={hlGw ? "#7c271b" : "#244019"}>
                API Gateway
              </text>
              <text x="256" y="106" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                WAF · Auth · Limits
              </text>
              <text x="256" y="121" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#6f665c">
                DMZ / Edge
              </text>

              {/* Node 3: App API */}
              <rect
                x="372"
                y="56"
                width="120"
                height="76"
                rx="13"
                fill={hlApi ? "#fff3d6" : "#dfebf9"}
                stroke={hlApi ? "#a8402f" : "#1e3568"}
                strokeWidth={hlApi ? "2.3" : "1.7"}
              />
              <text x="432" y="88" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={hlApi ? "#7c271b" : "#1e3568"}>
                App API
              </text>
              <text x="432" y="106" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                Business Logic
              </text>
              <text x="432" y="121" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#6f665c">
                Private VPC
              </text>

              {/* Node 4: Primary DB */}
              <rect
                x="542"
                y="56"
                width="120"
                height="76"
                rx="13"
                fill={hlDb ? "#fce0dc" : "#f2eaf9"}
                stroke={hlDb ? "#a8402f" : "#4f3285"}
                strokeWidth={hlDb ? "2.3" : "1.7"}
              />
              <text x="602" y="88" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={hlDb ? "#7c271b" : "#4f3285"}>
                Primary DB
              </text>
              <text x="602" y="106" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                Users · Orders · PII
              </text>
              <text x="602" y="121" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#6f665c">
                Restricted Subnet
              </text>

              {/* Strike pointer marker for steps 2..7 */}
              {idx > 0 && (
                <g>
                  <line x1={strikeX} y1="136" x2={strikeX} y2="164" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="3 3" />
                  <circle cx={strikeX} cy="138" r="5" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                </g>
              )}

              {/* BOTTOM AREA: Overview 6-letter decoder (idx === 0) OR Attack + Shield split (idx 1..6) */}
              {idx === 0 ? (
                <>
                  <rect x="18" y="164" width="644" height="94" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.7" />
                  <text x="340" y="185" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#2a2622">
                    STRIDE 6-Letter Threat Checklist (Click any pill below to inspect strike + shield)
                  </text>
                  {[
                    { k: "S", name: "Spoofing", sub: "Fake ID", x: 28, fill: "#fce0dc", stroke: "#a8402f" },
                    { k: "T", name: "Tampering", sub: "Edit bytes", x: 134, fill: "#fff3d6", stroke: "#b7852b" },
                    { k: "R", name: "Repudiation", sub: "Deny act", x: 240, fill: "#fff3d6", stroke: "#b7852b" },
                    { k: "I", name: "Info Leak", sub: "Expose PII", x: 346, fill: "#f2eaf9", stroke: "#4f3285" },
                    { k: "D", name: "Denial (DoS)", sub: "Flood edge", x: 452, fill: "#fce0dc", stroke: "#a8402f" },
                    { k: "E", name: "Escalation", sub: "Gain admin", x: 558, fill: "#fde9ef", stroke: "#7b2541" },
                  ].map((item, bi) => (
                    <g
                      key={item.k}
                      style={{ cursor: "pointer" }}
                      onClick={() => pick(bi + 1)}
                    >
                      <rect x={item.x} y="196" width="96" height="50" rx="10" fill={item.fill} stroke={item.stroke} strokeWidth="1.4" />
                      <text x={item.x + 48} y="214" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={item.stroke}>{item.k}</text>
                      <text x={item.x + 48} y="228" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">{item.name}</text>
                      <text x={item.x + 48} y="240" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#5b534a">{item.sub}</text>
                    </g>
                  ))}
                </>
              ) : (
                <>
                  {/* Left: Red Strike Card */}
                  <rect x="18" y="164" width="312" height="90" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="34" y="187" fontSize="11.4" fontWeight="800" fill="#7c271b">
                    ⚡ {step.attackTitle}
                  </text>
                  <foreignObject x="34" y="195" width="282" height="50">
                    <div style={{ fontSize: 10.6, lineHeight: 1.38, fontWeight: 700, color: "#5b241c" }}>
                      {step.attackDetail}
                    </div>
                  </foreignObject>

                  {/* Right: Green Mitigation Shield Card */}
                  <rect x="350" y="164" width="312" height="90" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="366" y="187" fontSize="11.4" fontWeight="800" fill="#244019">
                    🛡 {step.shieldTitle}
                  </text>
                  <foreignObject x="366" y="195" width="282" height="50">
                    <div style={{ fontSize: 10.6, lineHeight: 1.38, fontWeight: 700, color: "#244019" }}>
                      {step.shieldDetail}
                    </div>
                  </foreignObject>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="STRIDE threat modeling steps">
                {STRIDE_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Trust Boundary / Strike</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Mitigation Shield</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Client / App Tier</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Primary Database</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {STRIDE_STEPS.map((st, i) => (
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
 * 3. STEP 3 — DEFENSE IN DEPTH SHIELD PIPELINE (moments: 7)
 * ========================================================================== */

const LAYER_STEPS = [
  {
    pill: "1 · Why",
    state: "6 independent rings",
    tone: "info" as const,
    badge: "Swiss-Cheese Defense",
    badgeTone: "client" as const,
    activeRing: -1,
    stopX: 540,
    blockedLabel: "All 6 rings guard the Primary DB",
    controlTitle: "Why Single-Layer Perimeter Security Fails",
    controlDetail: "Any single control can have a bug or misconfiguration. Stacking 6 independent rings ensures an exploit slipping past Ring 1 is still stopped at Ring 2, 3, 4, 5, or 6 before reaching customer data.",
    note: "Defense in Depth assumes any single barrier can fail — a WAF (Web Application Firewall) rule might miss a new payload, or a developer might forget one check. Stacking 6 independent rings guarantees no single bug yields the database.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Edge WAF",
    state: "Ring 1 · Absorb floods",
    tone: "info" as const,
    badge: "Ring 1 · Edge WAF",
    badgeTone: "client" as const,
    activeRing: 0,
    stopX: 146,
    blockedLabel: "Botnet & SQLi probes dropped at Edge ✓",
    controlTitle: "Ring 1: Edge WAF (Web Application Firewall) & DDoS Scrubbing",
    controlDetail: "Anycast CDN (Content Delivery Network) absorbs volumetric DDoS (Distributed Denial of Service), blocks known exploit signatures, and enforces IP/ASN rate limits before packets reach your cloud VPC.",
    note: "Ring 1 (Edge WAF / DDoS) sits outside your origin servers. It drops volumetric floods, bot scraping, and obvious exploit payloads at the network edge so your API Gateway and DB (Database) stay responsive.",
    anchor: { x: 146, y: 24 },
  },
  {
    pill: "3 · Auth",
    state: "Ring 2 · Verify caller",
    tone: "warn" as const,
    badge: "Ring 2 · Gateway Auth",
    badgeTone: "warn" as const,
    activeRing: 1,
    stopX: 214,
    blockedLabel: "Forged / expired token rejected (HTTP 401) ✓",
    controlTitle: "Ring 2: API Gateway Auth & Per-User Quotas",
    controlDetail: "Validates JWT (JSON Web Token) signature, issuer, audience, and expiry, enforces MFA (Multi-Factor Authentication) claims on sensitive routes, and applies per-tenant rate limits.",
    note: "Ring 2 (Gateway Auth) stops unauthenticated or spoofed traffic cold with HTTP 401 (Unauthorized). Even if an attacker slips past the Edge WAF, they cannot reach internal microservices without a cryptographically valid identity.",
    anchor: { x: 214, y: 24 },
  },
  {
    pill: "4 · SQLi",
    state: "Ring 3 · Strict schema",
    tone: "ok" as const,
    badge: "Ring 3 · Validation",
    badgeTone: "server" as const,
    activeRing: 2,
    stopX: 282,
    blockedLabel: "Malformed JSON & SQLi blocked ✓",
    controlTitle: "Ring 3: Schema Validation, Parameterized SQL & Output Encoding",
    controlDetail: "Reject unknown fields with strict allowlist schemas, bind every DB query with prepared statements (zero string concatenation), and encode HTML output with CSP (Content Security Policy) to block XSS (Cross-Site Scripting).",
    note: "Ring 3 (Input & SQLi) treats every field from an authenticated user as untrusted data. Prepared statements separate SQL code from user input so SQLi (Structured Query Language Injection) is structurally impossible.",
    anchor: { x: 282, y: 24 },
  },
  {
    pill: "5 · Least Priv",
    state: "Ring 4 · Scoped RBAC",
    tone: "db" as const,
    badge: "Ring 4 · Least Privilege",
    badgeTone: "db" as const,
    activeRing: 3,
    stopX: 350,
    blockedLabel: "Unauthorized row / admin action denied (HTTP 403) ✓",
    controlTitle: "Ring 4: Least Privilege IAM, RBAC & Object Ownership",
    controlDetail: "Verify tenant and object ownership on every read/write to stop IDOR (Insecure Direct Object Reference). Give each service a scoped DB role (no DROP TABLE, no wildcard IAM) and mTLS (Mutual Transport Layer Security).",
    note: "Ring 4 (Least Privilege) shrinks blast radius. Even if an attacker compromises the Billing microservice, its scoped IAM (Identity and Access Management) role cannot touch Auth keys, HR tables, or other tenants' rows.",
    anchor: { x: 350, y: 24 },
  },
  {
    pill: "6 · SSRF",
    state: "Ring 5 · Lock outbound",
    tone: "warn" as const,
    badge: "Ring 5 · Egress Filter",
    badgeTone: "warn" as const,
    activeRing: 4,
    stopX: 418,
    blockedLabel: "Internal 169.254.169.254 metadata blocked ✓",
    controlTitle: "Ring 5: SSRF (Server-Side Request Forgery) Egress Firewall",
    controlDetail: "Route outbound webhook/URL fetches through an isolated egress proxy that blocks RFC 1918 private IPs, localhost, and cloud IMDS (Instance Metadata Service) at 169.254.169.254, and requires IMDSv2.",
    note: "Ring 5 (SSRF Egress) prevents an attacker from turning your server into an internal proxy. Blocking private IP ranges and cloud metadata endpoints stops credential theft even if an app fetches user-supplied URLs.",
    anchor: { x: 418, y: 24 },
  },
  {
    pill: "7 · Audit",
    state: "Ring 6 · Detect & revoke",
    tone: "ok" as const,
    badge: "Ring 6 · Audit & Alert",
    badgeTone: "server" as const,
    activeRing: 5,
    stopX: 486,
    blockedLabel: "Anomaly alerted · Token revoked in <30s ✓",
    controlTitle: "Ring 6: Immutable Audit Logs, SIEM & Automated Revocation",
    controlDetail: "Stream auth failures, bulk exports, and privilege changes to an append-only SIEM (Security Information and Event Management) pipeline with automated alerts, token revocation, and canary tripwires.",
    note: "Ring 6 (Audit & Alert) is your safety net when prevention is tested. Tamper-evident logs and anomaly alerts spot bulk data scraping or unusual admin logins in seconds so responders can revoke sessions fast.",
    anchor: { x: 486, y: 24 },
  },
] as const;

const SHIELD_RINGS = [
  { label: "1 · Edge", sub: "WAF/DDoS", x: 118, fill: "#dfebf9", stroke: "#1e3568" },
  { label: "2 · Auth", sub: "JWT/MFA", x: 186, fill: "#fff3d6", stroke: "#b7852b" },
  { label: "3 · Input", sub: "SQLi/XSS", x: 254, fill: "#e2f2d7", stroke: "#244019" },
  { label: "4 · Priv", sub: "RBAC/IAM", x: 322, fill: "#f2eaf9", stroke: "#4f3285" },
  { label: "5 · Egress", sub: "No SSRF", x: 390, fill: "#fde9ef", stroke: "#7b2541" },
  { label: "6 · Audit", sub: "SIEM/Log", x: 458, fill: "#e2f2d7", stroke: "#244019" },
];

export function ThreatLayersScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LAYER_STEPS.length - 1);
  const step = LAYER_STEPS[idx];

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
          See how 6 stacked Defense in Depth rings protect your Primary DB (Database): even if one layer is bypassed, the next ring stops the exploit and alerts defenders.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Defense in Depth: 6-Ring Shield Pipeline</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>
              {step.badge}
            </span>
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
              aria-label="Defense in Depth pipeline showing an attacker on the left blocked across 6 security rings before reaching the Primary Database on the right"
            >
              {/* Zero-overlap outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Attack trajectory wire painted BEFORE boxes */}
              <path
                d={`M 98 92 L ${step.stopX} 92`}
                stroke="#a8402f"
                strokeWidth="2.6"
                strokeDasharray="5 4"
                fill="none"
              />
              {idx > 0 && (
                <path
                  d={`M ${step.stopX} 92 L 548 92`}
                  stroke="#d6cfc4"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                  fill="none"
                />
              )}

              {/* Animated red attack packet stopping at active ring */}
              <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
                <animateMotion
                  dur={idx === 0 ? "2.4s" : "1.5s"}
                  repeatCount="indefinite"
                  begin="-0.2s"
                  path={`M 98 92 L ${idx === 0 ? 486 : step.stopX} 92`}
                />
              </circle>

              {/* Left: Attacker */}
              <rect x="16" y="42" width="82" height="100" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
              <text x="57" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Attacker</text>
              <text x="57" y="102" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#a8402f">Exploit</text>
              <text x="57" y="116" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#5b534a">payload →</text>

              {/* 6 Stacked Shield Rings */}
              {SHIELD_RINGS.map((ring, ri) => {
                const isActive = step.activeRing === ri;
                const dimmed = idx > 0 && !isActive;
                return (
                  <g
                    key={ring.label}
                    opacity={dimmed ? 0.42 : 1}
                    style={{ cursor: "pointer", transition: "opacity 150ms ease" }}
                    onClick={() => pick(ri + 1)}
                  >
                    <rect
                      x={ring.x}
                      y="26"
                      width="58"
                      height="132"
                      rx="12"
                      fill={ring.fill}
                      stroke={isActive ? "#2a2622" : ring.stroke}
                      strokeWidth={isActive ? "2.4" : "1.6"}
                    />
                    <text x={ring.x + 29} y="66" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={ring.stroke}>
                      {ring.label}
                    </text>
                    <text x={ring.x + 29} y="84" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#4f473f">
                      {ring.sub}
                    </text>
                    {isActive && (
                      <>
                        <rect x={ring.x + 4} y="102" width="50" height="20" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                        <text x={ring.x + 29} y="115" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#244019">
                          STOP ✓
                        </text>
                      </>
                    )}
                    {idx === 0 && (
                      <text x={ring.x + 29} y="138" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#244019">
                        Guard ✓
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Right: Crown Jewel Primary DB */}
              <rect x="548" y="34" width="116" height="116" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
              <image href="/icons/storage/server-node.jpg" x="580" y="42" width="52" height="52" style={{ mixBlendMode: "multiply" }} />
              <text x="606" y="112" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Primary DB</text>
              <rect x="562" y="120" width="88" height="20" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
              <text x="606" y="133" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#244019">Protected ✓</text>

              {/* Bottom Control Detail Panel */}
              <rect x="16" y="174" width="648" height="82" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
              <rect x="30" y="184" width="234" height="22" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
              <text x="147" y="198" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                {step.blockedLabel}
              </text>
              <text x="276" y="198" fontSize="10.4" fontWeight="800" fill="#2a2622">
                {step.controlTitle}
              </text>
              <foreignObject x="30" y="212" width="620" height="38">
                <div style={{ fontSize: 10.6, lineHeight: 1.38, fontWeight: 600, color: "#4f473f" }}>
                  {step.controlDetail}
                </div>
              </foreignObject>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Defense in Depth layers">
                {LAYER_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Exploit Attempt</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Edge &amp; Network Ring</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Blocked / Verified ✓</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Crown-Jewel DB</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {LAYER_STEPS.map((st, i) => (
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
 * 4. STEP 4 — TOP 4 REAL-WORLD ATTACK PATTERNS (2×2 SPOTLIGHT, moments: 4)
 * ========================================================================== */

const ATTACK_SYSTEMS = [
  {
    pill: "1/4 · SQLi / XSS",
    state: "Injection & Scripts",
    tone: "bad" as const,
    x: 18,
    y: 20,
    fill: "#fce0dc",
    stroke: "#a8402f",
    title: "1/4 · SQLi & XSS (Injection)",
    sub: "Untrusted input executed as DB SQL or browser JS",
    bullets: [
      "Attack: String-built SQL or unsanitized HTML script tag",
      "Fix 1: Parameterized queries / ORM bind variables",
      "Fix 2: Output encoding + strict CSP + HttpOnly cookies",
    ],
    note: "SQLi (Structured Query Language Injection) tricks your database into running attacker SQL, while XSS (Cross-Site Scripting) runs malicious JavaScript in a victim's browser to steal session tokens. Defend with parameterized queries, automatic output encoding, strict CSP (Content Security Policy), and HttpOnly cookies.",
    anchor: { x: 175, y: 20 },
  },
  {
    pill: "2/4 · SSRF / IDOR",
    state: "Internal & Cross-Tenant",
    tone: "warn" as const,
    x: 348,
    y: 20,
    fill: "#fff3d6",
    stroke: "#b7852b",
    title: "2/4 · SSRF & IDOR (Broken Access)",
    sub: "Forcing server fetches or reading other users' IDs",
    bullets: [
      "Attack: Fetch 169.254.169.254 or swap /invoices/102",
      "Fix 1: Egress proxy blocking private IPs + IMDSv2",
      "Fix 2: Server-side ownership check on every object ID",
    ],
    note: "SSRF (Server-Side Request Forgery) abuses webhook or URL-preview features to reach internal cloud metadata (169.254.169.254), while IDOR (Insecure Direct Object Reference) exposes another user's record by changing an ID in the URL. Defend with an SSRF egress allowlist, IMDSv2 (Instance Metadata Service v2), and per-object authorization checks.",
    anchor: { x: 505, y: 20 },
  },
  {
    pill: "3/4 · CSRF / Replay",
    state: "Forged & Reused Calls",
    tone: "info" as const,
    x: 18,
    y: 140,
    fill: "#dfebf9",
    stroke: "#1e3568",
    title: "3/4 · CSRF & Replay (Session Abuse)",
    sub: "Tricking browsers or re-sending captured requests",
    bullets: [
      "Attack: Hidden form submits cookie; replayed webhook",
      "Fix 1: SameSite=Lax/Strict cookies + anti-CSRF tokens",
      "Fix 2: Short-lived nonces, timestamps & idempotency keys",
    ],
    note: "CSRF (Cross-Site Request Forgery) tricks a logged-in user's browser into firing a state-changing request with their cookies attached, while Replay attacks re-send a captured payment or webhook payload. Defend with SameSite cookies, per-session CSRF tokens, signed timestamps, and nonce/idempotency checks.",
    anchor: { x: 175, y: 252 },
  },
  {
    pill: "4/4 · Supply Chain",
    state: "Packages & CI/CD",
    tone: "db" as const,
    x: 348,
    y: 140,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    title: "4/4 · Supply Chain (Deps & CI/CD)",
    sub: "Malicious open-source packages or tampered builds",
    bullets: [
      "Attack: Typosquatted package or leaked CI deploy secret",
      "Fix 1: Lockfiles, pinned digests & SBOM CVE scanning",
      "Fix 2: Signed builds (Sigstore) + OIDC keyless deploys",
    ],
    note: "Supply Chain attacks compromise your app before it ever runs — via poisoned dependencies, typosquatted packages, or stolen CI/CD (Continuous Integration / Continuous Delivery) keys. Defend with pinned lockfiles, SBOM (Software Bill of Materials) vulnerability scanning, signed container digests, and short-lived OIDC (OpenID Connect) deploy tokens.",
    anchor: { x: 505, y: 252 },
  },
] as const;

export function ThreatSystemsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ATTACK_SYSTEMS.length - 1);
  const current = ATTACK_SYSTEMS[idx];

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
          Recognize the 4 highest-impact real-world attack pairs from OWASP (Open Worldwide Application Security Project) and pair each one with its exact architectural fix.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Top 4 Real-World Attack Pairs &amp; Fixes</span>
            <span
              className={s.stageBadge}
              data-tone={idx === 0 ? "bad" : idx === 1 ? "warn" : idx === 2 ? "client" : "db"}
            >
              {current.state}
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

        {/* 1-line top strip synced with Next */}
        <div className={s.pillRowSingle} role="group" aria-label="Attack pattern spotlight">
          {ATTACK_SYSTEMS.map((item, i) => (
            <button
              key={item.pill}
              type="button"
              className={s.pillCompact}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {item.pill}
            </button>
          ))}
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 272"
              role="img"
              aria-label="2 by 2 spotlight grid comparing SQLi and XSS, SSRF and IDOR, CSRF and Replay, and Supply Chain attacks with their defenses"
            >
              {/* Zero-overlap top/bottom rim PanelLink anchor */}
              <rect x={current.anchor.x} y={current.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {ATTACK_SYSTEMS.map((q, qi) => {
                const active = idx === qi;
                return (
                  <g
                    key={q.pill}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(qi)}
                  >
                    <rect
                      x={q.x}
                      y={q.y}
                      width="314"
                      height="112"
                      rx="14"
                      fill={q.fill}
                      stroke={active ? "#2a2622" : q.stroke}
                      strokeWidth={active ? "2.4" : "1.6"}
                    />
                    <text x={q.x + 14} y={q.y + 22} fontSize="11.1" fontWeight="800" fill={q.stroke}>
                      {q.title}
                    </text>
                    <text x={q.x + 14} y={q.y + 37} fontSize="8.8" fontWeight="700" fill="#5b534a">
                      {q.sub}
                    </text>
                    {q.bullets.map((b, bi) => (
                      <g key={b}>
                        <rect
                          x={q.x + 12}
                          y={q.y + 45 + bi * 21}
                          width="290"
                          height="18"
                          rx="7"
                          fill="#fff"
                          stroke={q.stroke}
                          strokeWidth="1.1"
                          opacity="0.96"
                        />
                        <text
                          x={q.x + 20}
                          y={q.y + 57 + bi * 21}
                          fontSize="8.8"
                          fontWeight="800"
                          fill={bi === 0 ? "#7c271b" : "#244019"}
                        >
                          {b}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{current.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />SQLi / XSS</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />SSRF / IDOR</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />CSRF / Replay</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Supply Chain</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ATTACK_SYSTEMS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT DEFENSE ARCHITECTURE (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "signup",
    title: "Public Signup API",
    signal: "Open internet endpoint hit by credential stuffing, fake signups, and SQLi probes",
    winner: "edge" as const,
    winnerTone: "client" as const,
    winnerLabel: "Edge WAF + Limits",
    winnerTools: "WAF · Rate Limit · Strict Schema",
    why: "An unauthenticated public endpoint faces Denial of Service (D) and Tampering (T) first. Pairing an Edge WAF (Web Application Firewall) with per-IP rate limits, bot challenges, and strict schema validation stops abuse before it touches your database.",
    switchLater: "Add adaptive risk scoring, device fingerprinting, and dedicated auth isolation once signup traffic scales past thousands of requests per second.",
    edgeNote: "Winner! Absorbs bots & blocks bad input ✓",
    egressNote: "Doesn't help — signup doesn't fetch URLs",
    sandboxNote: "Overkill — no untrusted binary uploads here",
  },
  {
    id: "webhook",
    title: "Webhook Fetcher",
    signal: "Server sends HTTP POST callbacks to customer-supplied URLs on every order event",
    winner: "egress" as const,
    winnerTone: "warn" as const,
    winnerLabel: "SSRF Egress Proxy",
    winnerTools: "IP Blocklist · DNS Pin · IMDSv2",
    why: "User-supplied URLs are the #1 trigger for SSRF (Server-Side Request Forgery). Routing fetches through an isolated egress proxy that resolves DNS once, blocks private RFC 1918 IPs and 169.254.169.254, and disables redirects stops internal pivoting.",
    switchLater: "Move webhook workers into a separate cloud account with zero internal VPC peering and per-tenant outbound queues as webhook volume grows.",
    edgeNote: "Edge WAF only sees inbound, not outbound!",
    egressNote: "Winner! Blocks private IPs & metadata ✓",
    sandboxNote: "Helpful extra, but egress filter is essential",
  },
  {
    id: "admin",
    title: "Admin Billing Tool",
    signal: "Internal support agents issue refunds and view customer invoices across accounts",
    winner: "zerotrust" as const,
    winnerTone: "db" as const,
    winnerLabel: "Zero Trust + Audit",
    winnerTools: "Hardware MFA · RBAC · WORM Log",
    why: "Internal tools are prime targets for Spoofing (S), Repudiation (R), and Elevation of Privilege (E). Enforce Zero Trust identity (hardware MFA + short-lived SSO sessions), strict RBAC (Role-Based Access Control), dual-approval for large refunds, and WORM (Write-Once-Read-Many) audit logs.",
    switchLater: "Add just-in-time (JIT) temporary privilege elevation and automated SIEM (Security Information and Event Management) anomaly alerts for bulk exports.",
    edgeNote: "VPN alone fails if an employee laptop is stolen",
    egressNote: "Not the main risk — focus on identity & logs",
    sandboxNote: "Winner! MFA + RBAC + immutable audit ✓",
  },
  {
    id: "upload",
    title: "Partner File Upload",
    signal: "External partners upload PDF invoices and CSV catalogs for automated ingestion",
    winner: "sandbox" as const,
    winnerTone: "server" as const,
    winnerLabel: "Sandbox + Scan",
    winnerTools: "Quarantine Bucket · AV · Non-Root",
    why: "Untrusted files can carry malware, zip bombs, or parser exploits. Stream uploads directly to a private quarantine object bucket (never execute on app servers), run async malware scanning in an ephemeral non-root sandbox, and serve downloads from a separate domain.",
    switchLater: "Add Content Disarm and Reconstruction (CDR) for PDFs and microVM isolation (like Firecracker) if processing high-risk executable or office formats.",
    edgeNote: "WAF cannot deeply inspect large binary files",
    egressNote: "Block egress inside the parser sandbox too",
    sandboxNote: "Winner! Quarantine + isolated scanner ✓",
  },
] as const;

export function ThreatChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "edge",
      label: "Edge WAF + Rate Limit + Schema",
      icon: "/icons/threat/trust-gate.jpg",
      y: 18,
      note: c.edgeNote,
      path: "M 164 91 L 256 91 L 256 42 L 326 42",
      isWin: c.winner === "edge",
    },
    {
      key: "egress",
      label: "SSRF Egress Proxy + IP Allowlist",
      icon: "/icons/threat/shield-magnify.jpg",
      y: 74,
      note: c.egressNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "egress",
    },
    {
      key: "sandbox",
      label: c.id === "admin" ? "Zero Trust MFA + RBAC + Audit" : "Isolated Sandbox + Object Store",
      icon: c.id === "admin" ? "/icons/auth/role-shield.jpg" : "/icons/crypto/envelope-lock.jpg",
      y: 130,
      note: c.sandboxNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "zerotrust" || c.winner === "sandbox",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world system surfaces to the exact primary defense pattern — and know when to evolve the architecture as risk and traffic grow.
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
          aria-label={`Comparing defense architectures for ${c.title}`}
        >
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Primary defense →</text>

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
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes (clean gap before PICK ✓ pill!) */}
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
              <text x="380" y={lane.y + 21} fontSize="10.6" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="380" y={lane.y + 37} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 13} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="627" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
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
    say: "Point at the Threat Model Hub: I always start security design with a DFD (Data-Flow Diagram) and Trust Boundaries, run STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) on every crossing, and layer Defense in Depth plus Zero Trust so no single bug exposes customer data.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · STRIDE DFD",
    say: "Point at Branch 1 (STRIDE & DFD): Before picking tools, draw Users, Gateway, App API, and DB (Database) with dashed Trust Boundaries. Walk all 6 STRIDE classes at each boundary so you catch missing auth, SQLi (Structured Query Language Injection), IDOR (Insecure Direct Object Reference), and log gaps early.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Stop SSRF",
    say: "Point at Branch 2 (Defense in Depth): To stop SSRF (Server-Side Request Forgery) on webhooks or URL previews, route outbound calls through a dedicated egress proxy, resolve DNS once, block private RFC 1918 ranges and 169.254.169.254 metadata, disable open redirects, and require IMDSv2.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Zero Trust",
    say: "Point at Branch 3 (Zero Trust & Blast Radius): Zero Trust means never trusting a request just because it came from inside the corporate VPN or private VPC. Authenticate every service hop with mTLS (Mutual Transport Layer Security), short-lived tokens, and per-object authorization.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Blast Radius",
    say: "Point at Branch 3 bottom wire (Containment): Assume a single container or API key will eventually be compromised. Shrink the blast radius with Least Privilege IAM (Identity and Access Management) roles, network segmentation, envelope encryption via KMS (Key Management Service), and immutable WORM audit alerts.",
    anchor: { x: 272, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you run a threat model in a 45-minute interview?",
    a: "Draw a quick DFD (Data-Flow Diagram), mark Trust Boundaries, and walk STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) on the riskiest arrows.",
  },
  {
    tab: 2,
    q: "Q2 · How do you stop SSRF (Server-Side Request Forgery) in a webhook service?",
    a: "Use an isolated egress proxy, block private IPs and 169.254.169.254 metadata, enforce IMDSv2, pin DNS resolution, and avoid following untrusted redirects.",
  },
  {
    tab: 3,
    q: "Q3 · What does Zero Trust mean in backend architecture?",
    a: "Never trust the network perimeter alone — verify identity, mTLS (Mutual Transport Layer Security), and Least Privilege permissions on every internal service-to-service call.",
  },
  {
    tab: 4,
    q: "Q4 · How do you limit blast radius if one microservice is compromised?",
    a: "Scoped non-root IAM/DB roles, per-tenant row isolation, KMS (Key Management Service) envelope encryption, egress filtering, and real-time SIEM alerts to revoke tokens fast.",
  },
] as const;

const PITCH_30S =
  "I approach system security in three structured steps. First, I draw a DFD (Data-Flow Diagram) with clear Trust Boundaries between the public internet, API (Application Programming Interface) Gateway, private services, and Primary DB (Database), then run STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) on each crossing to surface concrete risks like SQLi (Structured Query Language Injection), IDOR (Insecure Direct Object Reference), and SSRF (Server-Side Request Forgery). Second, I apply Defense in Depth across 6 independent rings: Edge WAF (Web Application Firewall) and rate limits, Gateway MFA/JWT verification, strict schema validation with parameterized queries, Least Privilege RBAC (Role-Based Access Control), an SSRF egress proxy blocking private IPs and cloud metadata, and immutable WORM audit logs. Finally, I design for Zero Trust and minimal blast radius using mTLS (Mutual Transport Layer Security) and scoped IAM roles so one compromised component never exposes the whole system.";

const MEMORY_PILLS = [
  "DFD + Trust Boundaries First",
  "STRIDE = 6 Threat Classes",
  "Defense in Depth = No Single Wall",
  "SQLi → Parameterized · XSS → CSP",
  "SSRF → Egress Proxy + IMDSv2",
  "Zero Trust = Verify Every Hop",
];

export function ThreatInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showStride = idx === 0 || idx === 1;
  const showLayers = idx === 0 || idx === 2;
  const showZeroTrust = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch security whiteboard in your interview: connect Threat Model to STRIDE &amp; DFD (Data-Flow Diagram), Defense in Depth, and Zero Trust &amp; Blast Radius.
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
          aria-label="Interview whiteboard connecting Threat Model to STRIDE and DFD, Defense in Depth layers, and Zero Trust with Blast Radius containment"
        >
          {/* Zero-overlap outer-rim PanelLink anchor (flush on top/bottom rims, NEVER inside pill text) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Threat Model Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/threat/shield-magnify.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Threat Model</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Design-Time Security</text>

          {/* Wires from Hub to 3 Branches */}
          <path
            d="M 174 102 L 252 102 L 252 54 L 352 54"
            stroke={showStride ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showStride ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 132 L 352 132"
            stroke={showLayers ? "#244019" : "#d6cfc4"}
            strokeWidth={showLayers ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#b7852b" : showZeroTrust ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showZeroTrust ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE callout pills */}
          {showStride && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showLayers && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showZeroTrust && idx !== 4 && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2" className={s.motionDot}>
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Blast Radius callout pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="196" y="202" width="150" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="271" y="217" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                Least Priv + KMS + WORM ✓
              </text>
            </g>
          )}

          {/* Branch 1: STRIDE & DFD */}
          <g opacity={showStride ? 1 : 0.34}>
            <rect
              x="352"
              y="20"
              width="308"
              height="68"
              rx="14"
              fill="#fce0dc"
              stroke={idx === 1 ? "#a8402f" : "#2a2622"}
              strokeWidth={idx === 1 ? "2.3" : "1.6"}
            />
            <image href="/icons/threat/trust-gate.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#7c271b">1 · STRIDE &amp; DFD</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Trust Boundaries + 6 Threat Classes</text>
          </g>

          {/* Branch 2: Defense in Depth */}
          <g opacity={showLayers ? 1 : 0.34}>
            <rect
              x="352"
              y="100"
              width="308"
              height="68"
              rx="14"
              fill="#e2f2d7"
              stroke={idx === 2 ? "#244019" : "#2a2622"}
              strokeWidth={idx === 2 ? "2.3" : "1.6"}
            />
            <image href="/icons/auth/role-shield.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Defense in Depth</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">WAF → Auth → SQLi → SSRF Egress</text>
          </g>

          {/* Branch 3: Zero Trust & Blast Radius */}
          <g opacity={showZeroTrust ? 1 : 0.34}>
            <rect
              x="352"
              y="180"
              width="308"
              height="68"
              rx="14"
              fill="#f2eaf9"
              stroke={idx === 3 || idx === 4 ? "#4f3285" : "#2a2622"}
              strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"}
            />
            <image href="/icons/crypto/envelope-lock.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#4f3285">3 · Zero Trust &amp; Blast Radius</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">mTLS · Least Priv · WORM Audit</text>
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
          <small>Step 1 · Draw DFD</small>
          <span>Map User → Gateway → API → DB and mark every dashed Trust Boundary.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Run STRIDE</small>
          <span>Check Spoofing, Tampering, Repudiation, Info Leak, DoS, and Escalation.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Layer Defenses</small>
          <span>Stack Edge WAF, Auth, Validation, Least Privilege, SSRF Egress, and Audit.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I start with a DFD (Data-Flow Diagram) and Trust Boundaries, run STRIDE on each crossing, and stack Defense in Depth plus Zero Trust mTLS and Least Privilege so no single bypassed layer exposes customer data.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Everything runs inside our private VPC behind a firewall and HTTPS, so internal services can safely trust each other without extra checks.&rdquo;
        </div>
      </div>
    </div>
  );
}
