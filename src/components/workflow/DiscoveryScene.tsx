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
function OwnerIcon({ kind }: { kind: "registry" | "checkout" | "pod" | "bad" }) {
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

/* ---------- 2. HEARTBEAT & TTL LIFECYCLE (6 stages) ---------- */

const LIFECYCLE = [
  {
    label: "1 · Register",
    timePct: 5,
    timeText: "t = 0 s",
    tone: "good" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "alive", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "registered", tag: "ok" as const },
    ],
    callerGets: "A, B",
    missed: "0 / 3",
    window: "Fresh",
    risk: "None",
  },
  {
    label: "2 · Heartbeat",
    timePct: 33,
    timeText: "t = 5 s (beat ✓)",
    tone: "good" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "renewed · 15 s", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "renewed · 15 s", tag: "ok" as const },
    ],
    callerGets: "A, B",
    missed: "0 / 3",
    window: "Healthy",
    risk: "None",
  },
  {
    label: "3 · B Crashes!",
    timePct: 40,
    timeText: "t = 6 s (B died silently)",
    tone: "warn" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "alive", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "STILL LISTED!", tag: "bad" as const },
    ],
    callerGets: "A, B (dead!)",
    missed: "1 / 3",
    window: "Stale starts",
    risk: "Some fails",
  },
  {
    label: "4 · Stale Window",
    timePct: 72,
    timeText: "t = 12 s (2 missed beats)",
    tone: "bad" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "alive", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "STALE · 3 s left", tag: "bad" as const },
    ],
    callerGets: "A, B (dead!)",
    missed: "2 / 3",
    window: "3 s remaining",
    risk: "High!",
  },
  {
    label: "5 · TTL Expires",
    timePct: 100,
    timeText: "t = 15 s (evicted!)",
    tone: "good" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "alive", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "removed", tag: "gone" as const },
    ],
    callerGets: "A only ✓",
    missed: "3 / 3",
    window: "Closed",
    risk: "Retries cover",
  },
  {
    label: "6 · Graceful Stop",
    timePct: 0,
    timeText: "t = 0 s stale window!",
    tone: "good" as const,
    rows: [
      { addr: "10.0.0.4 (Pod A)", status: "alive", tag: "ok" as const },
      { addr: "10.0.0.5 (Pod B)", status: "self-deregistered", tag: "gone" as const },
    ],
    callerGets: "A only ✓",
    missed: "n/a",
    window: "0 s stale!",
    risk: "Zero drops",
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

      <div className={s.canvasCard}>
        <div className={s.tableGrid}>
          <div className={s.tableCard}>
            <div className={s.tableHead}>
              <span>Registry Entry: payments</span>
              <span>TTL = 15 s</span>
            </div>
            {st.rows.map((r) => (
              <div key={r.addr} className={s.regRow} data-tone={r.tag === "ok" ? "ok" : r.tag === "bad" ? "bad" : "gone"}>
                <span className={s.regAddr}>{r.addr}</span>
                <span className={s.regTag} data-tone={r.tag === "ok" ? undefined : r.tag}>
                  {r.status}
                </span>
              </div>
            ))}
          </div>

          <div className={s.tableCard}>
            <div className={s.tableHead}>
              <span>Caller Lookup Result</span>
              <span>{st.timeText}</span>
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: idx === 2 || idx === 3 ? "#a8402f" : "#244019", padding: "6px 0" }}>
              GET payments → [{st.callerGets}]
            </div>
            <div style={{ fontSize: 11.5, color: "#6f665c", lineHeight: 1.4 }}>
              {idx === 2 || idx === 3
                ? "Because a crashed pod can't say goodbye, callers briefly receive a dead IP until the TTL clock runs out."
                : idx === 5
                  ? "On a normal deploy shutdown, the pod removes itself FIRST and finishes in-flight requests—zero failed calls!"
                  : "Heartbeats run every 5 seconds. Missing 3 in a row triggers automatic removal from the registry."}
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
        <div className={s.metric} data-tone={idx === 2 || idx === 3 ? "bad" : "good"}>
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

/* ---------- 3. LIVENESS (/livez) vs READINESS (/readyz) ---------- */

const PROBE_CASES = [
  {
    id: "deadlock",
    label: "1 · Stuck deadlock",
    symptom: "Pod B's threads froze forever. Waiting longer will never recover it.",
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

      <div style={{ padding: "9px 12px", border: "1.6px solid #2a2622", borderRadius: 12, background: "#fff", fontSize: 12.5, fontWeight: 700, color: "#2a2622" }}>
        Scenario: <span style={{ fontWeight: 500 }}>{c.symptom}</span>
      </div>

      <div className={s.probeGrid}>
        <div className={s.probeCard} data-tone={c.live.tone}>
          <div className={s.probeHead}>
            <span className={s.probePath}>GET /livez (Liveness)</span>
            <span className={s.probeVerdict}>{c.live.verdict}</span>
          </div>
          <div className={s.probeAction}>{c.live.action}</div>
          <p className={s.probeWhy}>{c.live.why}</p>
        </div>

        <div className={s.probeCard} data-tone={c.ready.tone}>
          <div className={s.probeHead}>
            <span className={s.probePath}>GET /readyz (Readiness)</span>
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
