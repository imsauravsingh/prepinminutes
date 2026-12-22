"use client";

/*
 * Bespoke interactive visual scenes for Service Discovery & Health Checking:
 *   - DiscoveryStylesScene:    3 side-by-side styles (Client-Side, Server-Side, DNS-Based)
 *   - DiscoveryJourneyScene:   End-to-end 6-step discovery diagram with live Registry JSON data & request/response payloads
 *   - DiscoveryLifecycleScene: Live Registry Table + Heartbeat TTL countdown meter (register → crash → stale → TTL expire → graceful stop)
 *   - DiscoveryProbesScene:    Interactive /livez vs /readyz probe simulator (Deadlock, Warming cache, DB blip!)
 *
 * Pure white stage, PrepInMinutes pastel palette (#2a2622 outlines, hard shadows), paused by default.
 */
import { useState } from "react";
import s from "./DiscoveryScene.module.css";

const STYLES = [
  {
    id: "client",
    title: "Client-side",
    meta: "Caller asks registry, calls pod directly",
    heading: "Client-side Discovery — At a glance",
    tag: "Direct · No Proxy Hop",
    pointers: [
      { label: "Who Looks Up", text: "The calling service queries the registry itself." },
      { label: "Load Balancing", text: "Caller picks which healthy IP to dial (round-robin, etc.)." },
      { label: "Common Tools", text: "Netflix Eureka, HashiCorp Consul, ZooKeeper." },
      { label: "Best Fit For", text: "Ultra-low latency fleets using one shared language/SDK." },
    ],
    pro: "Removes the extra network hop through a middle load balancer.",
    con: "You must build and update discovery libraries in every language.",
  },
  {
    id: "server",
    title: "Server-side",
    meta: "Router / K8s Service picks a ready pod",
    heading: "Server-side Discovery — At a glance",
    tag: "Most Popular Today",
    pointers: [
      { label: "Who Looks Up", text: "A router or Kubernetes Service resolves live pods." },
      { label: "Load Balancing", text: "Built right into the router — skips unready pods." },
      { label: "Common Tools", text: "Kubernetes Services, AWS ALB / Cloud Map, Envoy." },
      { label: "Best Fit For", text: "Microservices in K8s / cloud using multiple languages." },
    ],
    pro: "Callers just dial one stable name (payments:8080) with zero SDKs.",
    con: "Adds one tiny proxy hop, and the router itself must scale cleanly.",
  },
  {
    id: "dns",
    title: "DNS-based",
    meta: "Name resolves to cached IP list",
    heading: "DNS-based Discovery — At a glance",
    tag: "Universal · Slow TTL",
    pointers: [
      { label: "Who Looks Up", text: "OS / runtime DNS resolver fetches IP addresses." },
      { label: "Caching Rule", text: "Answers stay cached for the full TTL (e.g. 30 s)." },
      { label: "Common Tools", text: "Route 53 private zones, CoreDNS, Consul DNS." },
      { label: "Best Fit For", text: "Stable endpoints or clients with zero special libraries." },
    ],
    pro: "Works automatically with literally every language and legacy client.",
    con: "Dead IPs stick around in OS/JVM DNS caches until the TTL expires.",
  },
] as const;

export function DiscoveryStylesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), STYLES.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Choose a discovery style">
          {STYLES.map((st, i) => (
            <button key={st.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {i + 1}. {st.title}
            </button>
          ))}
        </div>
        <span className={s.hint}>Click a style or press Next</span>
      </div>

      <div className={s.grid3}>
        {/* 1. Client-side */}
        <button
          type="button"
          className={s.styleCard}
          data-active={idx === 0}
          data-point-now={idx === 0 ? "" : undefined}
          data-point-under={idx === 0 ? "" : undefined}
          onClick={() => pick(0)}
        >
          <div className={s.styleHead}>
            <b>Client-side</b>
            <span className={s.styleBadge}>1 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 166" role="img" aria-label="Client-side discovery: caller queries registry then calls pod B directly">
            <rect x="14" y="64" width="60" height="40" rx="9" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="44" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3568">Caller</text>

            {/* Step 1: Registry */}
            <rect x="108" y="14" width="88" height="36" rx="9" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2" />
            <text x="152" y="30" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2a2622">Registry</text>
            <text x="152" y="42" textAnchor="middle" fontSize="8" fill="#5b3b96">Consul / Eureka</text>
            <path d="M52 64 L108 32" stroke="#5b3b96" strokeWidth="1.8" strokeDasharray="3 2" />
            <text x="72" y="42" textAnchor="middle" fontSize="8" fontWeight="700" fill="#5b3b96">1. list</text>

            {/* Step 2: Direct call */}
            <rect x="108" y="72" width="88" height="32" rx="8" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
            <text x="152" y="92" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#244019">Pod B · .9</text>
            <rect x="108" y="114" width="88" height="28" rx="8" fill="#f7f5f0" stroke="#cdbfab" strokeWidth="1.4" />
            <text x="152" y="132" textAnchor="middle" fontSize="9" fill="#8b8176">Pod A · .4</text>

            <path d="M74 86 L108 86" stroke="#3d6b26" strokeWidth="2.4" />
            <text x="91" y="101" textAnchor="middle" fontSize="8" fontWeight="700" fill="#3d6b26">2. call</text>
            <text x="105" y="158" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2f4f9a">No extra proxy hop</text>
          </svg>
          <span className={s.styleMeta}>{STYLES[0].meta}</span>
        </button>

        {/* 2. Server-side */}
        <button
          type="button"
          className={s.styleCard}
          data-active={idx === 1}
          data-point-now={idx === 1 ? "" : undefined}
          data-point-under={idx === 1 ? "" : undefined}
          onClick={() => pick(1)}
        >
          <div className={s.styleHead}>
            <b>Server-side</b>
            <span className={s.styleBadge}>2 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 166" role="img" aria-label="Server-side discovery: caller hits one stable router which forwards to ready pods">
            <rect x="10" y="64" width="52" height="40" rx="9" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="36" y="88" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e3568">Caller</text>

            <path d="M62 84 L82 84" stroke="#2a2622" strokeWidth="2.2" />
            {/* Router / K8s Service */}
            <rect x="82" y="54" width="58" height="60" rx="10" fill="#fee6cc" stroke="#2a2622" strokeWidth="2" />
            <text x="111" y="80" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">K8s Svc</text>
            <text x="111" y="93" textAnchor="middle" fontSize="7.5" fill="#6b4910">/ LB</text>

            {/* Forward to ready pods */}
            <path d="M140 72 L156 44" stroke="#3d6b26" strokeWidth="2.2" />
            <path d="M140 84 L156 84" stroke="#3d6b26" strokeWidth="2.2" />
            <path d="M140 96 L156 124" stroke="#cdbfab" strokeWidth="1.6" strokeDasharray="3 3" />

            <rect x="156" y="28" width="46" height="30" rx="7" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
            <text x="179" y="47" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#244019">Pod A</text>
            <rect x="156" y="69" width="46" height="30" rx="7" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
            <text x="179" y="88" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#244019">Pod B</text>
            <rect x="156" y="110" width="46" height="30" rx="7" fill="#fdf3f1" stroke="#a8402f" strokeWidth="1.4" strokeDasharray="3 2" />
            <text x="179" y="129" textAnchor="middle" fontSize="8" fill="#a8402f">not rdy</text>
            <text x="105" y="158" textAnchor="middle" fontSize="9" fontWeight="700" fill="#3d6b26">Callers stay dead simple</text>
          </svg>
          <span className={s.styleMeta}>{STYLES[1].meta}</span>
        </button>

        {/* 3. DNS-based */}
        <button
          type="button"
          className={s.styleCard}
          data-active={idx === 2}
          data-point-now={idx === 2 ? "" : undefined}
          data-point-under={idx === 2 ? "" : undefined}
          onClick={() => pick(2)}
        >
          <div className={s.styleHead}>
            <b>DNS-based</b>
            <span className={s.styleBadge}>3 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 166" role="img" aria-label="DNS discovery: resolver caches IP addresses until TTL expires">
            <rect x="14" y="64" width="60" height="40" rx="9" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="44" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3568">Caller</text>

            <rect x="104" y="14" width="92" height="42" rx="9" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
            <text x="150" y="31" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6b4910">DNS Cache</text>
            <text x="150" y="45" textAnchor="middle" fontSize="8" fontWeight="700" fill="#8f6216">TTL: 30 s</text>
            <path d="M52 64 L104 35" stroke="#8f6216" strokeWidth="1.8" strokeDasharray="3 2" />

            <rect x="104" y="74" width="92" height="28" rx="8" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
            <text x="150" y="92" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">10.0.0.4 (live)</text>
            <rect x="104" y="110" width="92" height="28" rx="8" fill="#fdf3f1" stroke="#a8402f" strokeWidth="1.8" />
            <text x="150" y="128" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7c271b">10.0.0.5 (stale!)</text>
            <path d="M74 88 L104 88" stroke="#3d6b26" strokeWidth="2" />
            <path d="M74 96 L104 122" stroke="#a8402f" strokeWidth="1.8" strokeDasharray="3 2" />
            <text x="105" y="158" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">Dead IP lives until TTL</text>
          </svg>
          <span className={s.styleMeta}>{STYLES[2].meta}</span>
        </button>
      </div>

      {/* Dynamic pointer summary below the 3 cards (clear gap above for the bottom-routed connector!) */}
      <div className={s.detailCard} role="region" aria-label={STYLES[idx].heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{STYLES[idx].heading}</span>
          <span className={s.detailPill} data-tone={STYLES[idx].id}>
            {STYLES[idx].tag}
          </span>
        </div>
        <div className={s.pointerGrid}>
          {STYLES[idx].pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}>
            <b>✓ Big win:</b> {STYLES[idx].pro}
          </div>
          <div className={s.conBox}>
            <b>⚠ Watch out:</b> {STYLES[idx].con}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 1B. END-TO-END DISCOVERY JOURNEY WITH LIVE DATA (Step 2) ---------- */

/** Small inline SVG icons matching the exact shapes in the diagram so users link data cards to components instantly. */
function OwnerIcon({ kind }: { kind: "registry" | "checkout" | "pod" | "bad" | "kubelet" | "db" }) {
  if (kind === "registry") {
    return (
      <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden style={{ flexShrink: 0 }}>
        <path d="M 2 4 v8 a6 2.2 0 0 0 12 0 v-8 Z" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.4" />
        <ellipse cx="8" cy="4" rx="6" ry="2.2" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === "checkout") {
    return (
      <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden style={{ flexShrink: 0 }}>
        <rect x="2" y="3" width="12" height="10" rx="2.5" fill="#bcd3ef" stroke="#2a2622" strokeWidth="1.4" />
        <path d="M5 8h6M8.5 5.5 11 8l-2.5 2.5" stroke="#1e3568" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "kubelet") {
    return (
      <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden style={{ flexShrink: 0 }}>
        <circle cx="8" cy="8" r="6" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.4" />
        <path d="M4.5 8h2l1.2-2.8 1.6 5.6 1.2-2.8h1.5" stroke="#8f6216" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "db") {
    return (
      <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden style={{ flexShrink: 0 }}>
        <path d="M 2.5 4.2 v7.6 a5.5 2 0 0 0 11 0 v-7.6 Z" fill="#d3c3f0" stroke="#2a2622" strokeWidth="1.4" />
        <ellipse cx="8" cy="4.2" rx="5.5" ry="2" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === "bad") {
    return (
      <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden style={{ flexShrink: 0 }}>
        <circle cx="8" cy="8" r="6" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.5" />
        <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#7c271b" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden style={{ flexShrink: 0 }}>
      <rect x="2" y="3.5" width="12" height="9" rx="2.5" fill="#c3e1b2" stroke="#2a2622" strokeWidth="1.4" />
      <circle cx="5.5" cy="8" r="1.4" fill="#244019" />
      <path d="M8.5 8h3" stroke="#244019" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const FLOW_STAGES = ["1 · Static", "2 · Crash", "3 · Register", "4 · Lookup", "5 · Call", "6 · Scale ×4"];

const JOURNEY_STEPS = [
  {
    label: "1 · Fixed IPs",
    leftOwner: "checkout" as const,
    leftOwnerLabel: "Inside Checkout",
    leftTitle: "Static config.json",
    leftTone: "warn" as const,
    leftData: `{
  "payments_urls": [
    "10.0.0.4:8080",
    "10.0.0.5:8080"
  ]
}`,
    rightOwner: "checkout" as const,
    rightOwnerLabel: "Checkout → Pod B",
    rightTitle: "Direct IP Call",
    rightTone: "ok" as const,
    rightData: `POST 10.0.0.5:8080/charge
→ 200 OK (22 ms)

Works only while IPs never change.`,
    lookupKey: "hardcoded IP",
    healthy: "2 pods",
    failed: "0%",
    edits: "Manual per change",
    note: "Start here: without service discovery, Checkout stores raw IP addresses right inside its own config file.",
  },
  {
    label: "2 · Pod B Moves!",
    leftOwner: "bad" as const,
    leftOwnerLabel: "Inside Checkout",
    leftTitle: "Stale config.json",
    leftTone: "bad" as const,
    leftData: `{
  "payments_urls": [
    "10.0.0.4:8080",
    "10.0.0.5:8080"  // ← DEAD!
  ]
}`,
    rightOwner: "bad" as const,
    rightOwnerLabel: "Checkout → Dead .5",
    rightTitle: "Connection Refused",
    rightTone: "bad" as const,
    rightData: `POST 10.0.0.5:8080/charge
✕ ECONNREFUSED (timeout!)

New Pod B is at 10.0.0.9 —
nobody told Checkout!`,
    lookupKey: "stale IP (.5)",
    healthy: "1 of 2",
    failed: "50%!",
    edits: "Redeploy needed",
    note: "A deploy or crash replaced Pod B at a new IP (10.0.0.9). Checkout still dials .5, so half of all orders fail!",
  },
  {
    label: "3 · Register (.9)",
    leftOwner: "registry" as const,
    leftOwnerLabel: "Inside Registry",
    leftTitle: "Live Registry Table",
    leftTone: "ok" as const,
    leftData: `"payments": [
  { "ip": "10.0.0.4:8080", "status": "UP", "ttl": "14s" },
  { "ip": "10.0.0.9:8080", "status": "UP", "ttl": "15s" }
]`,
    rightOwner: "pod" as const,
    rightOwnerLabel: "Pod B → Registry",
    rightTitle: "POST /register",
    rightTone: "ok" as const,
    rightData: `POST /registry/register
{
  "service": "payments",
  "addr": "10.0.0.9:8080",
  "zone": "us-east-1b",
  "ttl_sec": 15
}`,
    lookupKey: "service: payments",
    healthy: "2 live",
    failed: "0%",
    edits: "0 manual edits",
    note: "Flow 1 of 3: When Pod B boots at 10.0.0.9, it registers its name, IP, port, zone, and TTL inside the Registry cylinder.",
  },
  {
    label: "4 · Lookup Name",
    leftOwner: "registry" as const,
    leftOwnerLabel: "Inside Registry",
    leftTitle: "Live Registry Table",
    leftTone: "ok" as const,
    leftData: `"payments": [
  { "ip": "10.0.0.4:8080", "status": "UP", "zone": "1a" },
  { "ip": "10.0.0.9:8080", "status": "UP", "zone": "1b" }
]`,
    rightOwner: "checkout" as const,
    rightOwnerLabel: "Checkout → Registry",
    rightTitle: "GET /lookup Response",
    rightTone: "ok" as const,
    rightData: `GET /registry/lookup?name=payments
← 200 OK (2 ms)
{
  "instances": ["10.0.0.4:8080", "10.0.0.9:8080"],
  "cache_ttl_sec": 10
}`,
    lookupKey: "payments (name)",
    healthy: "2 returned",
    failed: "0%",
    edits: "0 manual edits",
    note: "Flow 2 of 3: Checkout asks the Registry for the logical name payments and receives the fresh list of healthy endpoints.",
  },
  {
    label: "5 · Call Pod B",
    leftOwner: "checkout" as const,
    leftOwnerLabel: "Inside Checkout",
    leftTitle: "Local Cached Choice",
    leftTone: "ok" as const,
    leftData: `{
  "service": "payments",
  "picked": "10.0.0.9:8080",
  "strategy": "round-robin"
}`,
    rightOwner: "pod" as const,
    rightOwnerLabel: "Checkout → Pod B",
    rightTitle: "POST /charge (200 OK)",
    rightTone: "ok" as const,
    rightData: `POST 10.0.0.9:8080/charge
{ "order_id": 42, "amount": 1200 }
← 200 OK (24 ms)
{ "status": "charged", "pod": "B" }`,
    lookupKey: "payments → .9",
    healthy: "2 live",
    failed: "0%",
    edits: "0 manual edits",
    note: "Flow 3 of 3: Checkout load-balances to healthy Pod B (10.0.0.9) and completes the payment cleanly!",
  },
  {
    label: "6 · Autoscale ×4",
    leftOwner: "registry" as const,
    leftOwnerLabel: "Inside Registry",
    leftTitle: "Auto-Updated Table (×4)",
    leftTone: "ok" as const,
    leftData: `"payments": [
  "10.0.0.4:8080 (UP)",
  "10.0.0.9:8080 (UP)",
  "10.0.0.12:8080 (NEW ✓)",
  "10.0.0.14:8080 (NEW ✓)"
]`,
    rightOwner: "checkout" as const,
    rightOwnerLabel: "Checkout (Unchanged)",
    rightTitle: "Zero Config Edits!",
    rightTone: "ok" as const,
    rightData: `Pods C & D boot during flash sale
→ auto-register in Registry (100 ms)
→ Checkout automatically spreads
  traffic across all 4 live pods!`,
    lookupKey: "payments (4 pods)",
    healthy: "4 live",
    failed: "0%",
    edits: "0 edits ever ✓",
    note: "Scale from 2 pods to 40 pods and back — Checkout only ever calls the name payments!",
  },
];

export function DiscoveryJourneyScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), JOURNEY_STEPS.length - 1);
  const st = JOURNEY_STEPS[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const hasReg = idx >= 2;
  const isBroken = idx === 1;
  const isScaled = idx === 5;

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="End-to-end discovery step">
          {JOURNEY_STEPS.map((item, i) => (
            <button key={item.label} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className={s.canvasCard} data-point-now="">
        {/* Start-to-end flow tracker right inside the diagram card */}
        <div className={s.journeyStrip} aria-label="Start to end flow tracker">
          <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#8b8176", marginRight: 2 }}>
            Full flow:
          </span>
          {FLOW_STAGES.map((label, si) => (
            <span key={label} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span
                className={s.journeyChip}
                data-state={si === idx ? (idx === 1 ? "bad" : "active") : si < idx ? "done" : undefined}
              >
                {label}
              </span>
              {si < FLOW_STAGES.length - 1 && <span className={s.journeyArrow} aria-hidden>→</span>}
            </span>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 760 278" role="img" aria-label="Expanded animated end-to-end service discovery diagram with Checkout, Registry, and Payments pods">
          <defs>
            <path id="sd-p-a" d="M 170 124 L 398 124 C 444 124, 466 36, 506 36" />
            <path id="sd-p-b" d="M 170 144 L 506 146" />
            <path id="sd-p-b-rev" d="M 506 146 L 170 144" />
            <path id="sd-p-lookup" d="M 170 112 C 224 112, 224 68, 274 68" />
            <path id="sd-p-lookup-rev" d="M 274 68 C 224 68, 224 112, 170 112" />
            <path id="sd-p-reg-b" d="M 506 126 C 454 126, 454 70, 412 70" />
            <path id="sd-p-reg-a" d="M 506 48 C 460 48, 456 58, 412 58" />
            <path id="sd-p-c" d="M 170 158 C 324 232, 414 232, 506 232" />
            <path id="sd-p-reg-c" d="M 506 232 C 446 232, 434 116, 412 82" />
          </defs>

          {/* Subtle ambient heartbeat wire from Pod A to Registry when Registry active */}
          {hasReg && <use href="#sd-p-reg-a" fill="none" stroke="#c9b27a" strokeWidth="1.8" className={s.wireFlow} />}

          {/* Caller (Checkout) */}
          <rect x="20" y="92" width="150" height="86" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="2.4" />
          <text x="95" y="122" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#1e3568">Checkout svc</text>
          <text x="95" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill={isBroken ? "#a8402f" : "#2f4f9a"}>
            {idx < 2 ? "config: [.4, .5]" : "calls 'payments'"}
          </text>
          <text x="95" y="160" textAnchor="middle" fontSize="10" fill="#4f473f">
            {idx === 4 ? "picked .9 ✓" : idx === 5 ? "spreads ×4" : idx === 1 ? "dials dead .5!" : "API caller"}
          </text>

          {/* Active pulsing halo around Registry during Register / Lookup */}
          {(idx === 2 || idx === 3) && (
            <rect x="266" y="12" width="154" height="106" rx="24" fill="none" stroke="#3d6b26" strokeWidth="2.8" className={s.pulseHalo} />
          )}

          {/* Service Registry (center cylinder) */}
          <path
            d="M 274 30 v68 a69 14 0 0 0 138 0 v-68 Z"
            fill={hasReg ? "#f3d48a" : "#f2efe9"}
            stroke={hasReg ? "#2a2622" : "#b8ab9a"}
            strokeWidth={hasReg ? 2.4 : 1.8}
            strokeDasharray={hasReg ? undefined : "5 4"}
          />
          <ellipse
            cx="343"
            cy="30"
            rx="69"
            ry="14"
            fill={hasReg ? "#fff3d6" : "#f7f5f0"}
            stroke={hasReg ? "#2a2622" : "#b8ab9a"}
            strokeWidth={hasReg ? 2.4 : 1.8}
            strokeDasharray={hasReg ? undefined : "5 4"}
          />
          <text x="343" y="68" textAnchor="middle" fontSize="14" fontWeight="800" fill={hasReg ? "#6b4910" : "#8b8176"}>
            Registry
          </text>
          <text x="343" y="86" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={hasReg ? "#6b4910" : "#8b8176"}>
            {hasReg ? (isScaled ? "4 live IPs saved" : "payments: .4, .9") : "(not used yet)"}
          </text>

          {/* Wire: Checkout <-> Registry lookup (Step 4+) */}
          <use
            href="#sd-p-lookup"
            fill="none"
            stroke={idx === 3 ? "#3d6b26" : hasReg ? "#8f6216" : "#d6cfc4"}
            strokeWidth={idx === 3 ? 3.2 : 2.2}
            className={idx === 3 ? s.wireFlow : undefined}
            strokeDasharray={hasReg ? undefined : "4 4"}
          />

          {/* Direct wires Checkout -> Pods */}
          <use
            href="#sd-p-a"
            fill="none"
            stroke={idx === 0 || idx === 1 || idx === 5 ? "#2f4f9a" : "#c7beb2"}
            strokeWidth={idx === 0 || idx === 5 ? 2.8 : 2}
            className={idx === 0 || idx === 1 || idx === 5 ? s.wireFlow : undefined}
          />
          <use
            href="#sd-p-b"
            fill="none"
            stroke={isBroken ? "#a8402f" : idx === 4 || idx === 5 ? "#3d6b26" : "#2f4f9a"}
            strokeWidth={isBroken || idx === 4 ? 3.4 : 2.4}
            className={idx === 0 || isBroken || idx === 4 || idx === 5 ? s.wireFlow : undefined}
          />

          {/* Wire: Pod B -> Registry register (Step 3+) */}
          <use
            href="#sd-p-reg-b"
            fill="none"
            stroke={idx === 2 ? "#3d6b26" : hasReg ? "#8f6216" : "#d6cfc4"}
            strokeWidth={idx === 2 ? 3.2 : 2.2}
            className={idx >= 2 ? s.wireFlow : undefined}
            strokeDasharray={hasReg ? undefined : "4 4"}
          />

          {/* Pod A */}
          <rect x="506" y="20" width="234" height="62" rx="14" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2.2" />
          <text x="623" y="47" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#244019">Pod A · 10.0.0.4:8080</text>
          <text x="623" y="66" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3d6b26">UP · zone us-east-1a</text>

          {/* Pulsing alert / success halo on Pod B */}
          {(isBroken || idx === 4) && (
            <rect
              x="498"
              y="102"
              width="250"
              height="84"
              rx="18"
              fill="none"
              stroke={isBroken ? "#a8402f" : "#3d6b26"}
              strokeWidth="2.8"
              className={s.pulseHalo}
            />
          )}

          {/* Pod B */}
          <rect
            x="506"
            y="110"
            width="234"
            height="68"
            rx="14"
            fill={isBroken ? "#fce0dc" : idx === 4 ? "#cfe5b8" : "#e2f2d7"}
            stroke={isBroken ? "#a8402f" : "#2a2622"}
            strokeWidth={isBroken || idx === 4 ? 2.6 : 2.2}
          />
          <text x="623" y="138" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={isBroken ? "#7c271b" : "#244019"}>
            {idx === 0 ? "Pod B · 10.0.0.5:8080" : "Pod B · 10.0.0.9:8080"}
          </text>
          <text x="623" y="159" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={isBroken ? "#a8402f" : "#3d6b26"}>
            {isBroken ? "Old .5 died! Now on .9" : idx === 0 ? "UP · hardcoded" : idx === 2 ? "registered .9 ✓" : "UP · zone us-east-1b"}
          </text>

          {/* Pods C & D (autoscale step 6) */}
          {isScaled && (
            <g className={s.podEnter}>
              <use href="#sd-p-c" fill="none" stroke="#3d6b26" strokeWidth="2.6" className={s.wireFlow} />
              <use href="#sd-p-reg-c" fill="none" stroke="#8f6216" strokeWidth="2" className={s.wireFlow} />
              <rect x="506" y="200" width="112" height="58" rx="12" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="2.2" />
              <text x="562" y="226" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Pod C · .12</text>
              <text x="562" y="244" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#3d6b26">NEW · UP ✓</text>

              <rect x="628" y="200" width="112" height="58" rx="12" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="2.2" />
              <text x="684" y="226" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Pod D · .14</text>
              <text x="684" y="244" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#3d6b26">NEW · UP ✓</text>
            </g>
          )}

          {/* Live animated glowing packet dots travelling along each active path */}
          {(idx === 0 || idx === 1 || idx === 5) && (
            <circle r="6.5" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.5">
              <animateMotion dur="1.8s" repeatCount="indefinite">
                <mpath href="#sd-p-a" />
              </animateMotion>
            </circle>
          )}
          {idx === 0 && (
            <circle r="6.5" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.5">
              <animateMotion dur="1.8s" begin="0.9s" repeatCount="indefinite">
                <mpath href="#sd-p-b" />
              </animateMotion>
            </circle>
          )}
          {isBroken && (
            <g>
              <circle r="7" fill="#e87a6a" stroke="#7c271b" strokeWidth="1.6">
                <animateMotion dur="1.5s" repeatCount="indefinite" keyPoints="0;0.78;0.78" keyTimes="0;0.7;1" calcMode="linear">
                  <mpath href="#sd-p-b" />
                </animateMotion>
              </circle>
              <circle r="6.5" fill="#e87a6a" stroke="#7c271b" strokeWidth="1.6">
                <animateMotion dur="1.5s" begin="0.75s" repeatCount="indefinite" keyPoints="0;0.78;0.78" keyTimes="0;0.7;1" calcMode="linear">
                  <mpath href="#sd-p-b" />
                </animateMotion>
              </circle>
            </g>
          )}
          {idx >= 2 && (
            <circle r="6.5" fill={idx === 2 ? "#76c070" : "#f3d48a"} stroke="#2a2622" strokeWidth="1.5">
              <animateMotion dur={idx === 2 ? "1.4s" : "2.4s"} repeatCount="indefinite">
                <mpath href="#sd-p-reg-b" />
              </animateMotion>
            </circle>
          )}
          {hasReg && (
            <circle r="5.2" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.3">
              <animateMotion dur="2.6s" begin="1.1s" repeatCount="indefinite">
                <mpath href="#sd-p-reg-a" />
              </animateMotion>
            </circle>
          )}
          {idx === 3 && (
            <>
              <circle r="6.8" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.5">
                <animateMotion dur="1.8s" repeatCount="indefinite">
                  <mpath href="#sd-p-lookup" />
                </animateMotion>
              </circle>
              <circle r="6.8" fill="#76c070" stroke="#2a2622" strokeWidth="1.5">
                <animateMotion dur="1.8s" begin="0.9s" repeatCount="indefinite">
                  <mpath href="#sd-p-lookup-rev" />
                </animateMotion>
              </circle>
            </>
          )}
          {idx === 4 && (
            <>
              <circle r="7" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.5">
                <animateMotion dur="2.0s" repeatCount="indefinite">
                  <mpath href="#sd-p-b" />
                </animateMotion>
              </circle>
              <circle r="7" fill="#76c070" stroke="#2a2622" strokeWidth="1.5">
                <animateMotion dur="2.0s" begin="1.0s" repeatCount="indefinite">
                  <mpath href="#sd-p-b-rev" />
                </animateMotion>
              </circle>
            </>
          )}
          {isScaled && (
            <>
              <circle r="6.2" fill="#76c070" stroke="#2a2622" strokeWidth="1.5">
                <animateMotion dur="1.7s" begin="0.3s" repeatCount="indefinite">
                  <mpath href="#sd-p-b" />
                </animateMotion>
              </circle>
              <circle r="6.2" fill="#76c070" stroke="#2a2622" strokeWidth="1.5">
                <animateMotion dur="1.7s" begin="0.6s" repeatCount="indefinite">
                  <mpath href="#sd-p-c" />
                </animateMotion>
              </circle>
              <circle r="5.2" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.3">
                <animateMotion dur="2.2s" begin="0.4s" repeatCount="indefinite">
                  <mpath href="#sd-p-reg-c" />
                </animateMotion>
              </circle>
            </>
          )}

          {/* Wire pills drawn LAST so packets glide smoothly underneath crisp labels */}
          {hasReg && (
            <g transform="translate(216, 60)">
              <rect x="-56" y="-12" width="112" height="23" rx="11.5" fill={idx === 3 ? "#cfe5b8" : "#fff3d6"} stroke="#2a2622" strokeWidth="1.5" />
              <text x="0" y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">
                {idx === 3 ? "2. GET /lookup ✓" : "GET payments"}
              </text>
            </g>
          )}
          {idx >= 2 && (
            <g transform="translate(460, 74)">
              <rect x="-56" y="-12" width="112" height="23" rx="11.5" fill={idx === 2 ? "#cfe5b8" : "#fff3d6"} stroke="#2a2622" strokeWidth="1.5" />
              <text x="0" y="3.8" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                {idx === 2 ? "1. POST /register" : "heartbeat 5 s"}
              </text>
            </g>
          )}
          {isBroken && (
            <g transform="translate(338, 146)">
              <rect x="-72" y="-12" width="144" height="24" rx="12" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.8" />
              <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c271b">✕ .5 refused (50% fail)</text>
            </g>
          )}
          {idx === 4 && (
            <g transform="translate(338, 146)">
              <rect x="-80" y="-12" width="160" height="24" rx="12" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.8" />
              <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">3. POST .9 → 200 OK ✓</text>
            </g>
          )}
        </svg>

        {/* Real Live Data Inspector with matching component icons & top accent color */}
        <div className={s.dataGrid}>
          <div className={s.dataBox} data-owner={st.leftOwner}>
            <div className={s.dataHead}>
              <span>{st.leftTitle}</span>
              <span className={s.ownerBadge} data-owner={st.leftOwner}>
                <OwnerIcon kind={st.leftOwner} />
                {st.leftOwnerLabel}
              </span>
            </div>
            <pre className={s.dataPre} data-tone={st.leftTone}>{st.leftData}</pre>
          </div>
          <div className={s.dataBox} data-owner={st.rightOwner}>
            <div className={s.dataHead}>
              <span>{st.rightTitle}</span>
              <span className={s.ownerBadge} data-owner={st.rightOwner}>
                <OwnerIcon kind={st.rightOwner} />
                {st.rightOwnerLabel}
              </span>
            </div>
            <pre className={s.dataPre} data-tone={st.rightTone}>{st.rightData}</pre>
          </div>
        </div>

        <div style={{ marginTop: 9, padding: "7px 11px", borderRadius: 10, background: "#f7f5f0", border: "1.4px solid #e2d6c6", fontSize: 12, fontWeight: 600 }}>
          {st.note}
        </div>
      </div>

      <dl className={s.metrics}>
        <div className={s.metric}><dt>Lookup key</dt><dd>{st.lookupKey}</dd></div>
        <div className={s.metric} data-tone={isBroken ? "warn" : "good"}><dt>Healthy pods</dt><dd>{st.healthy}</dd></div>
        <div className={s.metric} data-tone={isBroken ? "bad" : "good"}><dt>Failed calls</dt><dd>{st.failed}</dd></div>
        <div className={s.metric} data-tone={hasReg ? "good" : "warn"}><dt>Config edits</dt><dd>{st.edits}</dd></div>
      </dl>
    </div>
  );
}

/* ---------- 2. HEARTBEAT & TTL LIFECYCLE (6 stages with animated flow diagram) ---------- */

const LC_STAGES = ["1 · Register", "2 · Heartbeat", "3 · Crash!", "4 · Stale", "5 · TTL Evict", "6 · Graceful Stop"];

const LIFECYCLE = [
  {
    label: "1 · Register",
    timePct: 6,
    timeText: "t = 0 s",
    ttlLeft: "15 s",
    tone: "good" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "alive · 15 s", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "registered · 15 s", tag: "ok" as const },
    ],
    callerGets: "A, B",
    missed: "0 / 3",
    window: "Fresh",
    risk: "None",
    explain: "When Pod B boots, it introduces itself to the Registry (POST /register) and gets a 15 s TTL lease.",
  },
  {
    label: "2 · Heartbeat",
    timePct: 33,
    timeText: "t = 5 s (beat ✓)",
    ttlLeft: "15 s ↻",
    tone: "good" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "renewed · 15 s", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "renewed · 15 s", tag: "ok" as const },
    ],
    callerGets: "A, B",
    missed: "0 / 3",
    window: "Healthy",
    risk: "None",
    explain: "Every 5 seconds each healthy pod taps the Registry on the shoulder (“Still here!”) to reset its 15 s clock.",
  },
  {
    label: "3 · B Crashes!",
    timePct: 44,
    timeText: "t = 6 s (B died silently)",
    ttlLeft: "9 s left",
    tone: "warn" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "alive · 15 s", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "STILL LISTED!", tag: "bad" as const },
    ],
    callerGets: "A, B (dead!)",
    missed: "1 / 3",
    window: "Stale starts",
    risk: "Some fails",
    explain: "A killed pod cannot say goodbye! So the Registry still thinks Pod B is alive and keeps sending callers to dead .5.",
  },
  {
    label: "4 · Stale Window",
    timePct: 78,
    timeText: "t = 12 s (2 missed beats)",
    ttlLeft: "3 s left!",
    tone: "bad" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "alive · 15 s", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "STALE · 3 s left", tag: "bad" as const },
    ],
    callerGets: "A, B (dead!)",
    missed: "2 / 3",
    window: "3 s remaining",
    risk: "High!",
    explain: "Until the 15 s timer hits zero, Checkout keeps getting dead .5—that is why callers need short timeouts + retry on Pod A!",
  },
  {
    label: "5 · TTL Expires",
    timePct: 100,
    timeText: "t = 15 s (evicted!)",
    ttlLeft: "0 s (evicted)",
    tone: "good" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "alive · 15 s", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "removed", tag: "gone" as const },
    ],
    callerGets: "A only ✓",
    missed: "3 / 3",
    window: "Closed",
    risk: "Retries cover",
    explain: "3 missed heartbeats (15 s) pass with silence. The Registry evicts Pod B automatically—all new lookups return Pod A only!",
  },
  {
    label: "6 · Graceful Stop",
    timePct: 0,
    timeText: "t = 0 s stale window!",
    ttlLeft: "deregistered",
    tone: "good" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "alive · 15 s", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "self-deregistered", tag: "gone" as const },
    ],
    callerGets: "A only ✓",
    missed: "n/a",
    window: "0 s stale!",
    risk: "Zero drops",
    explain: "During planned deploys, Pod B removes itself FIRST (DELETE /deregister), finishes in-flight requests, and only then shuts down—0 failed calls!",
  },
];

export function DiscoveryLifecycleScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LIFECYCLE.length - 1);
  const st = LIFECYCLE[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const isStale = idx === 2 || idx === 3;
  const isEvicted = idx === 4;
  const isGraceful = idx === 5;
  const bAlive = idx <= 1;

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Registry lifecycle step">
          {LIFECYCLE.map((item, i) => (
            <button key={item.label} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className={s.canvasCard} data-point-now="">
        {/* Full start-to-end lifecycle tracker */}
        <div className={s.journeyStrip} aria-label="Heartbeat and TTL lifecycle tracker">
          <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#8b8176", marginRight: 2 }}>
            Full flow:
          </span>
          {LC_STAGES.map((label, si) => (
            <span key={label} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span
                className={s.journeyChip}
                data-state={si === idx ? (isStale ? "bad" : "active") : si < idx ? "done" : undefined}
              >
                {label}
              </span>
              {si < LC_STAGES.length - 1 && <span className={s.journeyArrow} aria-hidden>→</span>}
            </span>
          ))}
        </div>

        {/* Animated SVG Lifecycle Diagram */}
        <svg className={s.svg} viewBox="0 0 760 250" role="img" aria-label="Animated heartbeat and TTL lifecycle showing Checkout, Registry, Pod A, and Pod B across register, heartbeat, crash, stale window, TTL expiry, and graceful stop">
          <defs>
            {/* Checkout -> Pod A routed cleanly underneath Registry cylinder */}
            <path id="sd-lc-a" d="M 168 128 L 404 128 C 446 128, 466 48, 508 48" />
            <path id="sd-lc-b" d="M 168 148 L 508 168" />
            <path id="sd-lc-lookup" d="M 168 110 C 218 110, 224 68, 274 68" />
            <path id="sd-lc-reg-a" d="M 508 58 C 462 58, 456 58, 412 58" />
            <path id="sd-lc-reg-b" d="M 508 152 C 454 152, 452 78, 412 78" />
          </defs>

          {/* Ambient heartbeat Pod A -> Registry */}
          <use href="#sd-lc-reg-a" fill="none" stroke="#c9b27a" strokeWidth="1.9" className={s.wireFlow} />

          {/* Wire: Checkout <-> Registry lookup */}
          <use
            href="#sd-lc-lookup"
            fill="none"
            stroke={isStale ? "#a8402f" : "#8f6216"}
            strokeWidth={isStale ? 2.6 : 2.1}
            className={s.wireFlow}
          />

          {/* Wire: Checkout -> Pod A (clean underneath Registry!) */}
          <use
            href="#sd-lc-a"
            fill="none"
            stroke={isEvicted || isGraceful ? "#3d6b26" : "#2f4f9a"}
            strokeWidth={isEvicted || isGraceful ? 3.2 : 2.3}
            className={s.wireFlow}
          />

          {/* Wire: Checkout -> Pod B (active while listed in Registry!) */}
          {bAlive && (
            <use href="#sd-lc-b" fill="none" stroke="#2f4f9a" strokeWidth="2.4" className={s.wireFlow} />
          )}
          {isStale && (
            <use href="#sd-lc-b" fill="none" stroke="#a8402f" strokeWidth="3.2" className={s.wireFlow} />
          )}
          {(isEvicted || isGraceful) && (
            <use href="#sd-lc-b" fill="none" stroke="#cdbfab" strokeWidth="1.8" strokeDasharray="4 5" />
          )}

          {/* Wire: Pod B -> Registry */}
          {bAlive && (
            <use
              href="#sd-lc-reg-b"
              fill="none"
              stroke="#3d6b26"
              strokeWidth={idx === 0 || idx === 1 ? 3.2 : 2.2}
              className={s.wireFlow}
            />
          )}
          {isStale && (
            <use href="#sd-lc-reg-b" fill="none" stroke="#c9b27a" strokeWidth="2" strokeDasharray="4 6" opacity="0.55" />
          )}
          {isGraceful && (
            <use href="#sd-lc-reg-b" fill="none" stroke="#2f4f9a" strokeWidth="3.1" className={s.wireFlow} />
          )}

          {/* Checkout Caller */}
          <rect x="20" y="92" width="148" height="84" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="2.4" />
          <text x="94" y="122" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#1e3568">Checkout svc</text>
          <text x="94" y="142" textAnchor="middle" fontSize="10.8" fontWeight="700" fill={isStale ? "#a8402f" : "#2f4f9a"}>
            gets: [{st.callerGets}]
          </text>
          <text x="94" y="159" textAnchor="middle" fontSize="9.8" fill="#4f473f">
            {isStale ? "retries Pod A on fail" : isGraceful ? "0 failed orders!" : "calls payments"}
          </text>

          {/* Pulsing halo on Registry during Register / Stale / Evict */}
          {(idx === 0 || isStale || isGraceful) && (
            <rect
              x="266"
              y="14"
              width="154"
              height="104"
              rx="24"
              fill="none"
              stroke={isStale ? "#b7852b" : isGraceful ? "#2f4f9a" : "#3d6b26"}
              strokeWidth="2.6"
              className={s.pulseHalo}
            />
          )}

          {/* Registry cylinder */}
          <path d="M 274 32 v66 a69 14 0 0 0 138 0 v-66 Z" fill="#f3d48a" stroke="#2a2622" strokeWidth="2.4" />
          <ellipse cx="343" cy="32" rx="69" ry="14" fill="#fff3d6" stroke="#2a2622" strokeWidth="2.4" />
          <text x="343" y="66" textAnchor="middle" fontSize="14" fontWeight="800" fill="#6b4910">Registry</text>
          <text x="343" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={isStale ? "#a8402f" : "#6b4910"}>
            {isEvicted || isGraceful ? "payments: [A]" : "payments: [A, B]"}
          </text>
          <text x="343" y="99" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={isStale ? "#7c271b" : "#8f6216"}>
            B TTL: {st.ttlLeft}
          </text>

          {/* Pod A (always healthy) */}
          <rect x="508" y="22" width="232" height="68" rx="14" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2.2" />
          <text x="624" y="49" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#244019">Pod A · 10.0.0.4</text>
          <text x="624" y="69" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3d6b26">
            {isEvicted || isGraceful ? "♥ UP · handles 100% traffic" : "♥ UP · beats every 5 s"}
          </text>

          {/* Pulsing halo on Pod B when crashing / stale / graceful */}
          {(isStale || isGraceful) && (
            <rect
              x="500"
              y="128"
              width="248"
              height="92"
              rx="18"
              fill="none"
              stroke={isStale ? "#a8402f" : "#2f4f9a"}
              strokeWidth="2.8"
              className={s.pulseHalo}
            />
          )}

          {/* Pod B (transforms per lifecycle stage!) */}
          <rect
            x="508"
            y="136"
            width="232"
            height="76"
            rx="14"
            fill={isStale ? "#fce0dc" : isEvicted ? "#f2efe9" : isGraceful ? "#dfebf9" : "#e2f2d7"}
            stroke={isStale ? "#a8402f" : isEvicted ? "#b8ab9a" : isGraceful ? "#2f4f9a" : "#2a2622"}
            strokeWidth={isEvicted ? 2 : 2.5}
            strokeDasharray={isEvicted ? "6 4" : undefined}
          />
          <text
            x="624"
            y="165"
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="800"
            fill={isStale ? "#7c271b" : isEvicted ? "#8b8176" : isGraceful ? "#1e3568" : "#244019"}
          >
            Pod B · 10.0.0.5
          </text>
          <text
            x="624"
            y="185"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill={isStale ? "#a8402f" : isEvicted ? "#8b8176" : isGraceful ? "#2f4f9a" : "#3d6b26"}
          >
            {idx === 0 && "Booted → sending register"}
            {idx === 1 && "♥ Alive → sending beat every 5 s"}
            {idx === 2 && "✕ CRASHED! (silent death)"}
            {idx === 3 && "✕ DEAD — 2 beats missed!"}
            {idx === 4 && "Evicted from Registry ✓"}
            {idx === 5 && "Draining active calls → exit"}
          </text>
          {isStale && (
            <text x="624" y="201" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">
              cannot send DELETE /deregister
            </text>
          )}
          {isGraceful && (
            <text x="624" y="201" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2f4f9a">
              tells Registry goodbye first!
            </text>
          )}

          {/* Small status text directly below diagram */}
          <text x="380" y="238" textAnchor="middle" fontSize="11" fontWeight="700" fill={isStale ? "#a8402f" : "#6f665c"}>
            {idx === 0 && "TTL lease = 15 s (3 × 5 s heartbeat interval)"}
            {idx === 1 && "Each beat resets the countdown back to 15 s so healthy pods stay listed"}
            {idx === 2 && "Because Pod B vanished silently, Registry has NOT removed it yet!"}
            {idx === 3 && "Stale window = gap between real crash (t=6s) and TTL expiry (t=15s)"}
            {idx === 4 && "At t = 15 s, TTL hits 0 → Registry removes dead .5 automatically"}
            {idx === 5 && "Planned shutdown skips the stale window completely (0 s!)"}
          </text>

          {/* Animated packet dots painted BEFORE pills so labels stay crisp */}
          <circle r="5.2" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.3">
            <animateMotion dur="2.6s" begin="0.8s" repeatCount="indefinite">
              <mpath href="#sd-lc-reg-a" />
            </animateMotion>
          </circle>
          <circle r="6.4" fill={isEvicted || isGraceful ? "#76c070" : "#5c86d6"} stroke="#2a2622" strokeWidth="1.5">
            <animateMotion dur={isEvicted || isGraceful ? "1.6s" : "2.1s"} repeatCount="indefinite">
              <mpath href="#sd-lc-a" />
            </animateMotion>
          </circle>
          {bAlive && (
            <>
              <circle r="6.6" fill="#76c070" stroke="#2a2622" strokeWidth="1.5">
                <animateMotion dur={idx === 0 ? "1.4s" : "1.8s"} repeatCount="indefinite">
                  <mpath href="#sd-lc-reg-b" />
                </animateMotion>
              </circle>
              <circle r="6.2" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.4">
                <animateMotion dur="2.1s" begin="0.6s" repeatCount="indefinite">
                  <mpath href="#sd-lc-b" />
                </animateMotion>
              </circle>
            </>
          )}
          {isStale && (
            <>
              <circle r="7" fill="#e87a6a" stroke="#7c271b" strokeWidth="1.6">
                <animateMotion dur="1.5s" repeatCount="indefinite" keyPoints="0;0.82;0.82" keyTimes="0;0.72;1" calcMode="linear">
                  <mpath href="#sd-lc-b" />
                </animateMotion>
              </circle>
              <circle r="6.2" fill="#e87a6a" stroke="#7c271b" strokeWidth="1.5">
                <animateMotion dur="1.5s" begin="0.75s" repeatCount="indefinite" keyPoints="0;0.82;0.82" keyTimes="0;0.72;1" calcMode="linear">
                  <mpath href="#sd-lc-b" />
                </animateMotion>
              </circle>
            </>
          )}
          {isGraceful && (
            <circle r="6.8" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.5">
              <animateMotion dur="1.5s" repeatCount="indefinite">
                <mpath href="#sd-lc-reg-b" />
              </animateMotion>
            </circle>
          )}

          {/* Crisp wire pills drawn LAST */}
          <g transform="translate(216, 62)">
            <rect x="-54" y="-11.5" width="108" height="22" rx="11" fill={isStale ? "#f3c9c2" : "#fff3d6"} stroke={isStale ? "#a8402f" : "#2a2622"} strokeWidth="1.5" />
            <text x="0" y="3.5" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={isStale ? "#7c271b" : "#2a2622"}>
              {isStale ? "stale: [A, B!]" : isEvicted || isGraceful ? "returns [A ✓]" : "returns [A, B]"}
            </text>
          </g>
          {bAlive && (
            <g transform="translate(460, 102)">
              <rect x="-56" y="-11.5" width="112" height="22" rx="11" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.5" />
              <text x="0" y="3.5" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                {idx === 0 ? "POST /register" : "♥ beat (reset 15 s)"}
              </text>
            </g>
          )}
          {isStale && (
            <g transform="translate(460, 102)">
              <rect x="-56" y="-11.5" width="112" height="22" rx="11" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.6" />
              <text x="0" y="3.5" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7c271b">
                {idx === 2 ? "✕ no beat (1/3)" : "✕ no beat (2/3)"}
              </text>
            </g>
          )}
          {isGraceful && (
            <g transform="translate(458, 102)">
              <rect x="-64" y="-11.5" width="128" height="22" rx="11" fill="#dfebf9" stroke="#2f4f9a" strokeWidth="1.6" />
              <text x="0" y="3.5" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">
                1. DELETE /deregister
              </text>
            </g>
          )}
          {isStale && (
            <g transform="translate(338, 160)">
              <rect x="-78" y="-12" width="156" height="23" rx="11.5" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.8" />
              <text x="0" y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">
                {idx === 2 ? "✕ .5 dead · fails until TTL" : "✕ STALE! 3 s left on clock"}
              </text>
            </g>
          )}
          {(isEvicted || isGraceful) && (
            <g transform="translate(338, 160)">
              <rect x="-74" y="-11.5" width="148" height="22" rx="11" fill="#f2efe9" stroke="#8b8176" strokeWidth="1.4" />
              <text x="0" y="3.5" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6f665c">
                {isEvicted ? "no traffic (evicted ✓)" : "0 s stale · drained ✓"}
              </text>
            </g>
          )}
        </svg>

        {/* Data Cards with matching component owner icons */}
        <div className={s.dataGrid}>
          <div className={s.dataBox} data-owner="registry">
            <div className={s.dataHead}>
              <span>Registry Entry · TTL 15 s</span>
              <span className={s.ownerBadge} data-owner="registry">
                <OwnerIcon kind="registry" />
                Inside Registry
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {st.rows.map((r) => (
                <div key={r.addr} className={s.regRow} data-tone={r.tag === "ok" ? "ok" : r.tag === "bad" ? "bad" : "gone"}>
                  <span className={s.regAddr}>{r.addr}</span>
                  <span className={s.regTag} data-tone={r.tag === "ok" ? undefined : r.tag}>
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={s.dataBox} data-owner={isStale ? "bad" : "checkout"}>
            <div className={s.dataHead}>
              <span>Caller Lookup Result</span>
              <span className={s.ownerBadge} data-owner={isStale ? "bad" : "checkout"}>
                <OwnerIcon kind={isStale ? "bad" : "checkout"} />
                {isStale ? "Stale Lookup!" : "Inside Checkout"}
              </span>
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: isStale ? "#a8402f" : "#244019" }}>
              GET payments → [{st.callerGets}]
            </div>
            <div style={{ fontSize: 11.5, color: "#4f473f", lineHeight: 1.45 }}>
              {st.explain}
            </div>
          </div>
        </div>

        <div className={s.meterWrap}>
          <div className={s.meterLabels}>
            <span>Heartbeat clock (0 s)</span>
            <span>5 s</span>
            <span>10 s</span>
            <span>15 s TTL expiry</span>
          </div>
          <div className={s.meterTrack}>
            <div
              className={s.meterFill}
              data-tone={idx === 2 ? "warn" : idx === 3 ? "bad" : undefined}
              style={{ width: `${st.timePct}%` }}
            />
          </div>
        </div>
      </div>

      <dl className={s.metrics}>
        <div className={s.metric}>
          <dt>Missed beats</dt>
          <dd>{st.missed}</dd>
        </div>
        <div className={s.metric} data-tone={isStale ? "bad" : "good"}>
          <dt>Caller gets</dt>
          <dd>{st.callerGets}</dd>
        </div>
        <div className={s.metric} data-tone={idx === 3 ? "bad" : idx === 2 ? "warn" : "good"}>
          <dt>Stale window</dt>
          <dd>{st.window}</dd>
        </div>
        <div className={s.metric} data-tone={idx === 3 ? "bad" : idx === 5 ? "good" : undefined}>
          <dt>Call risk</dt>
          <dd>{st.risk}</dd>
        </div>
      </dl>
    </div>
  );
}

/* ---------- 3. LIVENESS (/livez) vs READINESS (/readyz) WITH ANIMATED DIAGRAMS ---------- */

const PROBE_CASES = [
  {
    id: "deadlock",
    label: "1 · Stuck deadlock",
    flowChain: ["Kubelet pings Pod B", "/livez → 500!", "↻ Restart Pod B", "Users stay on Pod A"],
    symptom: "Pod B's threads froze forever in a deadlock. Waiting longer will never recover it.",
    live: { tone: "bad" as const, verdict: "FAIL (500)", action: "→ RESTART Pod B", why: "Only a fresh restart clears a deadlock or infinite loop." },
    ready: { tone: "warn" as const, verdict: "FAIL (503)", action: "→ Pause traffic", why: "While restarting, keep new requests off Pod B." },
    tag: "Deadlock Rule",
    pointers: [
      { label: "What /livez Checks", text: "Is the server process alive and responding at all?" },
      { label: "When It Fails", text: "Kubernetes kills and starts a fresh container copy." },
      { label: "What Happens to Users", text: "Traffic routes only to healthy Pod A during restart." },
      { label: "Interview Phrase", text: "“Liveness = restart me because I am unrecoverably stuck.”" },
    ],
    pro: "Recovers frozen processes automatically at 3 AM with no pager.",
    con: "Too aggressive a threshold can restart pods during brief CPU spikes.",
  },
  {
    id: "warming",
    label: "2 · Warming cache",
    flowChain: ["Pod B boots", "/livez 200 (keep)", "/readyz 503 (hold)", "Cache warm → join ✓"],
    symptom: "Pod B just booted and needs 20 seconds to load its hot cache into RAM.",
    live: { tone: "ok" as const, verdict: "PASS (200)", action: "→ Do NOT restart!", why: "The process is totally healthy—restarting creates an endless boot loop!" },
    ready: { tone: "warn" as const, verdict: "FAIL (503)", action: "→ Hold back traffic", why: "Keep Pod B out of the load balancer until its cache is warm and ready." },
    tag: "Warm-up Rule",
    pointers: [
      { label: "What /readyz Checks", text: "Is this pod ready to serve real user requests right now?" },
      { label: "When It Fails", text: "Pod stays ALIVE, just skipped by the load balancer." },
      { label: "Also Useful For", text: "Reloading config, draining before deploy, or full local queue." },
      { label: "Interview Phrase", text: "“Readiness = pause my traffic, do NOT restart me.”" },
    ],
    pro: "Zero slow cold-start errors during rolling deploys and autoscales.",
    con: "Forgetting /readyz sends live traffic straight into warming pods.",
  },
  {
    id: "dbblip",
    label: "3 · Shared DB blip",
    flowChain: ["DB blips 8 s", "BAD: kills 40 pods", "GOOD: local /livez", "Survives ✓"],
    symptom: "The main Postgres database pauses for 8 seconds during failover.",
    live: { tone: "ok" as const, verdict: "PASS (200)", action: "→ Keep DB OUT of /livez!", why: "If /livez calls the DB, ALL 40 pods crash-restart at once and make the outage 10× worse!" },
    ready: { tone: "ok" as const, verdict: "Careful!", action: "→ Degrade if possible", why: "Failing /readyz on every pod pulls ALL capacity simultaneously—only fail if this pod alone can't serve." },
    tag: "Fleet Safety Rule",
    pointers: [
      { label: "Classic Trap", text: "Making /livez run SELECT 1 on the shared database." },
      { label: "Blast Radius", text: "One 5 s DB blip restarts ALL 40 healthy pods together!" },
      { label: "Better Check", text: "Keep /livez cheap & local; add jitter so probes don't spike." },
      { label: "Interview Phrase", text: "“Never put shared dependencies inside liveness checks.”" },
    ],
    pro: "Pods survive a brief DB failover and resume instantly when it's back.",
    con: "Deep health checks turn small blips into 20-minute cascading outages.",
  },
] as const;

export function DiscoveryProbesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PROBE_CASES.length - 1);
  const c = PROBE_CASES[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Choose a health check scenario">
          {PROBE_CASES.map((item, i) => (
            <button key={item.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {item.label}
            </button>
          ))}
        </div>
        <span className={s.hint}>Click a scenario or press Next</span>
      </div>

      <div className={s.canvasCard} data-point-now="">
        {/* Scenario flow tracker */}
        <div className={s.journeyStrip} aria-label="Probe scenario flow">
          <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#8b8176", marginRight: 2 }}>
            What happens:
          </span>
          {c.flowChain.map((stepText, si) => (
            <span key={stepText} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span
                className={s.journeyChip}
                data-state={
                  idx === 0 && si === 1
                    ? "bad"
                    : idx === 2 && si === 1
                      ? "bad"
                      : si === c.flowChain.length - 1
                        ? "active"
                        : "done"
                }
              >
                {stepText}
              </span>
              {si < c.flowChain.length - 1 && <span className={s.journeyArrow} aria-hidden>→</span>}
            </span>
          ))}
        </div>

        {/* Scenario 1: Stuck Deadlock */}
        {idx === 0 && (
          <svg className={s.svg} viewBox="0 0 760 250" role="img" aria-label="Stuck deadlock scenario: Kubelet fails /livez on frozen Pod B and restarts it while Load Balancer keeps user traffic safe on Pod A">
            <defs>
              <path id="sd-pr-a" d="M 164 132 C 254 132, 344 54, 476 54" />
              <path id="sd-pr-b" d="M 164 156 L 476 174" />
              <path id="sd-pr-live" d="M 358 106 L 476 144" />
              <path id="sd-pr-ready" d="M 358 122 L 476 184" />
            </defs>

            {/* Traffic wires */}
            <use href="#sd-pr-a" fill="none" stroke="#3d6b26" strokeWidth="3.2" className={s.wireFlow} />
            <use href="#sd-pr-b" fill="none" stroke="#cdbfab" strokeWidth="2" strokeDasharray="5 5" />

            {/* Kubelet probe wires */}
            <use href="#sd-pr-live" fill="none" stroke="#a8402f" strokeWidth="3" className={s.wireFlow} />
            <use href="#sd-pr-ready" fill="none" stroke="#b7852b" strokeWidth="2.4" className={s.wireFlow} />

            {/* Users / Load Balancer */}
            <rect x="20" y="102" width="144" height="82" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="2.4" />
            <text x="92" y="132" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e3568">Users / LB</text>
            <text x="92" y="151" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3d6b26">100% → Pod A</text>
            <text x="92" y="167" textAnchor="middle" fontSize="9.8" fill="#4f473f">Pod B skipped</text>

            {/* Kubelet (orchestrator health checker) */}
            <rect x="234" y="76" width="124" height="72" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="2.4" />
            <text x="296" y="104" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#6b4910">Kubelet</text>
            <text x="296" y="121" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#8f6216">health checker</text>
            <text x="296" y="135" textAnchor="middle" fontSize="9.2" fill="#6b4910">pings every 5 s</text>

            {/* Pod A (healthy) */}
            <rect x="476" y="20" width="260" height="68" rx="14" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2.2" />
            <text x="606" y="48" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#244019">Pod A · Serving Users ✓</text>
            <text x="606" y="67" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3d6b26">/livez 200 · /readyz 200</text>

            {/* Pulsing red alert halo on Pod B */}
            <rect x="468" y="110" width="276" height="106" rx="18" fill="none" stroke="#a8402f" strokeWidth="2.8" className={s.pulseHalo} />

            {/* Pod B (Deadlocked inside!) */}
            <rect x="476" y="118" width="260" height="90" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.6" />
            <text x="580" y="144" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#7c271b">Pod B · FROZEN</text>
            {/* Visual deadlock loop inside Pod B */}
            <rect x="492" y="156" width="84" height="36" rx="7" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
            <text x="534" y="171" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">Thread A</text>
            <text x="534" y="184" textAnchor="middle" fontSize="8.5" fill="#a8402f">waits on B</text>
            <path d="M 578 168 L 598 168 M 598 180 L 578 180" stroke="#a8402f" strokeWidth="2" />
            <rect x="600" y="156" width="84" height="36" rx="7" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
            <text x="642" y="171" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">Thread B</text>
            <text x="642" y="184" textAnchor="middle" fontSize="8.5" fill="#a8402f">waits on A</text>
            {/* Restart icon circle on right */}
            <g transform="translate(708, 162)">
              <circle r="18" fill="#a8402f" stroke="#2a2622" strokeWidth="1.8" />
              <g className={s.spinSlow}>
                <path d="M -7 -2 A 8 8 0 1 1 -5 6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
                <polygon points="-10,-1 -4,-1 -7,-7" fill="#fff" />
              </g>
            </g>

            {/* Animated packets painted before pills */}
            <circle r="6.5" fill="#76c070" stroke="#2a2622" strokeWidth="1.5">
              <animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#sd-pr-a" /></animateMotion>
            </circle>
            <circle r="6" fill="#e87a6a" stroke="#7c271b" strokeWidth="1.5">
              <animateMotion dur="1.4s" repeatCount="indefinite"><mpath href="#sd-pr-live" /></animateMotion>
            </circle>
            <circle r="5.5" fill="#f3d48a" stroke="#6b4910" strokeWidth="1.4">
              <animateMotion dur="1.8s" begin="0.5s" repeatCount="indefinite"><mpath href="#sd-pr-ready" /></animateMotion>
            </circle>

            {/* Crisp pills */}
            <g transform="translate(416, 122)">
              <rect x="-56" y="-11.5" width="112" height="22" rx="11" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.6" />
              <text x="0" y="3.5" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7c271b">/livez → 500!</text>
            </g>
            <g transform="translate(416, 178)">
              <rect x="-56" y="-11.5" width="112" height="22" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="0" y="3.5" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">/readyz → 503</text>
            </g>
            <g transform="translate(606, 232)">
              <rect x="-98" y="-12" width="196" height="23" rx="11.5" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.8" />
              <text x="0" y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">↻ Action: KILL &amp; RESTART Pod B</text>
            </g>
          </svg>
        )}

        {/* Scenario 2: Warming Cache */}
        {idx === 1 && (
          <svg className={s.svg} viewBox="0 0 760 250" role="img" aria-label="Warming cache scenario: Pod B is healthy so /livez returns 200 OK while /readyz returns 503 to hold traffic until its RAM cache finishes loading">
            <defs>
              <path id="sd-wm-a" d="M 164 132 C 254 132, 344 54, 476 54" />
              <path id="sd-wm-b" d="M 164 156 L 476 174" />
              <path id="sd-wm-live" d="M 358 106 L 476 144" />
              <path id="sd-wm-ready" d="M 358 122 L 476 184" />
            </defs>

            <use href="#sd-wm-a" fill="none" stroke="#3d6b26" strokeWidth="3.2" className={s.wireFlow} />
            <use href="#sd-wm-b" fill="none" stroke="#b7852b" strokeWidth="2.2" strokeDasharray="5 5" />
            <use href="#sd-wm-live" fill="none" stroke="#3d6b26" strokeWidth="2.8" className={s.wireFlow} />
            <use href="#sd-wm-ready" fill="none" stroke="#b7852b" strokeWidth="2.8" className={s.wireFlow} />

            {/* Users / Load Balancer */}
            <rect x="20" y="102" width="144" height="82" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="2.4" />
            <text x="92" y="132" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e3568">Users / LB</text>
            <text x="92" y="151" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3d6b26">100% → Pod A</text>
            <text x="92" y="167" textAnchor="middle" fontSize="9.8" fill="#8f6216">holds Pod B traffic</text>

            {/* Kubelet */}
            <rect x="234" y="76" width="124" height="72" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="2.4" />
            <text x="296" y="104" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#6b4910">Kubelet</text>
            <text x="296" y="121" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#8f6216">health checker</text>
            <text x="296" y="135" textAnchor="middle" fontSize="9.2" fill="#6b4910">keeps Pod B alive</text>

            {/* Pod A */}
            <rect x="476" y="20" width="260" height="68" rx="14" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2.2" />
            <text x="606" y="48" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#244019">Pod A · Serving Users ✓</text>
            <text x="606" y="67" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3d6b26">cache hot · handles live traffic</text>

            {/* Gate icon stopping user traffic on wire to Pod B */}
            <g transform="translate(260, 162)">
              <rect x="-34" y="-11" width="68" height="21" rx="10.5" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="0" y="3.5" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">⊘ HOLD</text>
            </g>

            {/* Pod B (Warming Cache with animated bar!) */}
            <rect x="476" y="118" width="260" height="90" rx="14" fill="#fffaf0" stroke="#b7852b" strokeWidth="2.6" />
            <text x="606" y="144" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#6b4910">Pod B · Healthy, Warming Up</text>
            <text x="606" y="162" textAnchor="middle" fontSize="10" fontWeight="700" fill="#8f6216">Loading hot RAM cache (20 s)…</text>
            <rect x="502" y="172" width="208" height="18" rx="9" fill="#f2efe9" stroke="#2a2622" strokeWidth="1.6" />
            <rect x="504" y="174" width="204" height="14" rx="7" fill="#b9dea0" className={s.cacheLoadBar} />
            <text x="606" y="185" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">RAM cache warming…</text>

            {/* Animated packets */}
            <circle r="6.5" fill="#76c070" stroke="#2a2622" strokeWidth="1.5">
              <animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#sd-wm-a" /></animateMotion>
            </circle>
            <circle r="6" fill="#76c070" stroke="#2a2622" strokeWidth="1.4">
              <animateMotion dur="1.5s" repeatCount="indefinite"><mpath href="#sd-wm-live" /></animateMotion>
            </circle>
            <circle r="5.8" fill="#f3d48a" stroke="#6b4910" strokeWidth="1.4">
              <animateMotion dur="1.7s" begin="0.5s" repeatCount="indefinite"><mpath href="#sd-wm-ready" /></animateMotion>
            </circle>

            {/* Pills */}
            <g transform="translate(416, 122)">
              <rect x="-58" y="-11.5" width="116" height="22" rx="11" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.6" />
              <text x="0" y="3.5" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">/livez → 200 OK</text>
            </g>
            <g transform="translate(416, 178)">
              <rect x="-58" y="-11.5" width="116" height="22" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="0" y="3.5" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">/readyz → 503</text>
            </g>
            <g transform="translate(606, 232)">
              <rect x="-112" y="-12" width="224" height="23" rx="11.5" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
              <text x="0" y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">DO NOT RESTART — wait until cache is hot!</text>
            </g>
          </svg>
        )}

        {/* Scenario 3: Shared DB Blip (Side-by-side BAD vs GOOD blast radius!) */}
        {idx === 2 && (
          <svg className={s.svg} viewBox="0 0 760 258" role="img" aria-label="Shared DB blip comparison: BAD deep /livez restarts all 40 pods simultaneously versus GOOD local /livez keeps all pods alive until DB returns">
            {/* LEFT PANEL: BAD (deep /livez checks DB) */}
            <rect x="14" y="10" width="356" height="236" rx="16" fill="#fdf6f4" stroke="#a8402f" strokeWidth="2.2" />
            <rect x="30" y="22" width="188" height="24" rx="12" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.5" />
            <text x="124" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c271b">✕ BAD: /livez runs SELECT 1</text>

            {/* Shared DB cylinder (left) */}
            <path d="M 142 74 v34 a50 11 0 0 0 100 0 v-34 Z" fill="#f3c9c2" stroke="#a8402f" strokeWidth="2.2" />
            <ellipse cx="192" cy="74" rx="50" ry="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.2" />
            <text x="192" y="95" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7c271b">Postgres DB</text>
            <text x="192" y="109" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">8 s failover!</text>

            {/* Failure fan-out lines to ALL 4 pod groups */}
            <path d="M 164 118 L 62 152" stroke="#a8402f" strokeWidth="2.2" className={s.wireFlow} />
            <path d="M 182 118 L 148 152" stroke="#a8402f" strokeWidth="2.2" className={s.wireFlow} />
            <path d="M 202 118 L 236 152" stroke="#a8402f" strokeWidth="2.2" className={s.wireFlow} />
            <path d="M 222 118 L 322 152" stroke="#a8402f" strokeWidth="2.2" className={s.wireFlow} />

            {/* 4 pod tiles ALL crashing! */}
            {[28, 114, 200, 286].map((x, pi) => (
              <g key={x}>
                <rect x={x} y="152" width="72" height="46" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                <text x={x + 36} y="172" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">
                  {pi === 3 ? "…Pod 40" : `Pod ${pi + 1}`}
                </text>
                <text x={x + 36} y="188" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">↻ RESTART!</text>
              </g>
            ))}

            <rect x="44" y="210" width="296" height="24" rx="12" fill="#a8402f" />
            <text x="192" y="226" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#fff">ALL 40 pods crash → 20 min fleet outage!</text>

            {/* RIGHT PANEL: GOOD (shallow/local /livez) */}
            <rect x="390" y="10" width="356" height="236" rx="16" fill="#f5fbf0" stroke="#3d6b26" strokeWidth="2.2" />
            <rect x="406" y="22" width="198" height="24" rx="12" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.5" />
            <text x="505" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">✓ GOOD: Local /livez only</text>

            {/* Shared DB cylinder (right) */}
            <path d="M 518 74 v34 a50 11 0 0 0 100 0 v-34 Z" fill="#d3c3f0" stroke="#2a2622" strokeWidth="2.2" />
            <ellipse cx="568" cy="74" rx="50" ry="11" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2.2" />
            <text x="568" y="95" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">Postgres DB</text>
            <text x="568" y="109" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">8 s failover!</text>

            {/* Cut barrier badge: NO /livez wire to DB */}
            <rect x="462" y="125" width="212" height="20" rx="10" fill="#fff" stroke="#3d6b26" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="568" y="138.5" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#3d6b26">✂ /livez does NOT query Postgres</text>

            {/* 4 pod tiles ALL staying alive! */}
            {[404, 490, 576, 662].map((x, pi) => (
              <g key={x}>
                <rect x={x} y="152" width="72" height="46" rx="9" fill="#e2f2d7" stroke="#3d6b26" strokeWidth="2" />
                <text x={x + 36} y="172" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">
                  {pi === 3 ? "…Pod 40" : `Pod ${pi + 1}`}
                </text>
                <text x={x + 36} y="188" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#3d6b26">200 · ALIVE</text>
              </g>
            ))}

            <rect x="420" y="210" width="296" height="24" rx="12" fill="#3d6b26" />
            <text x="568" y="226" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#fff">Pods survive blip &amp; resume in 8 s ✓</text>
          </svg>
        )}

        <div style={{ marginTop: 9, padding: "8px 11px", borderRadius: 10, background: "#f7f5f0", border: "1.4px solid #e2d6c6", fontSize: 12, fontWeight: 600 }}>
          <b style={{ color: "#2a2622" }}>Scenario:</b> {c.symptom}
        </div>
      </div>

      <div className={s.probeGrid}>
        <div className={s.probeCard} data-tone={c.live.tone}>
          <div className={s.probeHead}>
            <span className={s.probePath} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <OwnerIcon kind={idx === 2 ? "db" : "kubelet"} />
              GET /livez (Liveness)
            </span>
            <span className={s.probeVerdict}>{c.live.verdict}</span>
          </div>
          <div className={s.probeAction}>{c.live.action}</div>
          <p className={s.probeWhy}>{c.live.why}</p>
        </div>

        <div className={s.probeCard} data-tone={c.ready.tone}>
          <div className={s.probeHead}>
            <span className={s.probePath} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <OwnerIcon kind="kubelet" />
              GET /readyz (Readiness)
            </span>
            <span className={s.probeVerdict}>{c.ready.verdict}</span>
          </div>
          <div className={s.probeAction}>{c.ready.action}</div>
          <p className={s.probeWhy}>{c.ready.why}</p>
        </div>
      </div>

      <div className={s.detailCard} role="region" aria-label={`${c.label} probe checklist`}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{c.label.replace(/^\d+\s*·\s*/, "")} — Probe rule</span>
          <span className={s.detailPill} data-tone={c.id}>
            {c.tag}
          </span>
        </div>
        <div className={s.pointerGrid}>
          {c.pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}>
            <b>✓ Big win:</b> {c.pro}
          </div>
          <div className={s.conBox}>
            <b>⚠ Watch out:</b> {c.con}
          </div>
        </div>
      </div>
    </div>
  );
}
