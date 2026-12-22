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
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Icon3D name="registry" size={24} medallion />
              <b>Client-side</b>
            </span>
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
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Icon3D name="router" size={24} medallion />
              <b>Server-side</b>
            </span>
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
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Icon3D name="dns" size={24} medallion />
              <b>DNS-based</b>
            </span>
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

/** Real custom 3D clay icons stored in public/icons/service-discovery/ (53 KB total). */
type Icon3DName = "caller" | "registry" | "pod" | "dns" | "kubelet" | "router" | "database";

const ICON_3D: Record<Icon3DName, string> = {
  caller: "/icons/service-discovery/caller.jpg",
  registry: "/icons/service-discovery/registry.jpg",
  pod: "/icons/service-discovery/pod.jpg",
  dns: "/icons/service-discovery/dns.jpg",
  kubelet: "/icons/service-discovery/kubelet.jpg",
  router: "/icons/service-discovery/router.jpg",
  database: "/icons/service-discovery/database.jpg",
};

function Icon3D({ name, size = 28, medallion = false }: { name: Icon3DName; size?: number; medallion?: boolean }) {
  const img = (
    <img
      src={ICON_3D[name]}
      alt=""
      aria-hidden
      width={size}
      height={size}
      className={s.icon3d}
      style={{ width: size, height: size }}
    />
  );
  if (!medallion) return img;
  return <span className={s.iconMedallion}>{img}</span>;
}

/** 3D clay thumbnail matching the exact icons in the diagram so users link data cards to components instantly. */
function OwnerIcon({ kind }: { kind: "registry" | "checkout" | "pod" | "bad" | "kubelet" | "db" | "router" | "dns" }) {
  if (kind === "bad") {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden style={{ flexShrink: 0 }}>
        <circle cx="8" cy="8" r="6" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.5" />
        <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#7c271b" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  const map: Record<Exclude<typeof kind, "bad">, Icon3DName> = {
    registry: "registry",
    checkout: "caller",
    pod: "pod",
    kubelet: "kubelet",
    db: "database",
    router: "router",
    dns: "dns",
  };
  return <Icon3D name={map[kind]} size={17} />;
}

/** Extruded 3D SVG card node containing a floating custom 3D clay icon + crisp label & subtitle. */
function SvgCard3D({
  x,
  y,
  w,
  h,
  topFill = "#fff",
  lipFill = "#cfc7bb",
  stroke = "#2a2622",
  strokeWidth = 2.2,
  dashed = false,
  icon,
  iconSize = 40,
  title,
  titleColor = "#2a2622",
  titleSize = 13,
  sub,
  subColor = "#4f473f",
  subSize = 10,
  extra,
  dim = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  topFill?: string;
  lipFill?: string;
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
  icon: Icon3DName;
  iconSize?: number;
  title: string;
  titleColor?: string;
  titleSize?: number;
  sub?: string;
  subColor?: string;
  subSize?: number;
  extra?: string;
  dim?: boolean;
}) {
  const rx = 14;
  const depth = 6;
  const iconPad = 9;
  const textX = x + iconPad + iconSize + 10 + (w - iconPad - iconSize - 16) / 2;
  const midY = y + h / 2;
  return (
    <g opacity={dim ? 0.55 : 1}>
      {/* Extruded 3D bottom lip / cast shadow */}
      <rect x={x} y={y + depth} width={w} height={h} rx={rx} fill={lipFill} stroke={dashed ? "#b8ab9a" : stroke} strokeWidth={dashed ? 1.5 : strokeWidth - 0.3} strokeDasharray={dashed ? "5 4" : undefined} />
      {/* Front face */}
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={topFill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dashed ? "5 4" : undefined} />
      {/* Pure white icon medallion so clay icon pops cleanly */}
      <rect x={x + iconPad} y={midY - iconSize / 2 - 2} width={iconSize + 4} height={iconSize + 4} rx="10" fill="#fff" stroke="#e2d6c6" strokeWidth="1.4" />
      <image
        href={ICON_3D[icon]}
        x={x + iconPad + 2}
        y={midY - iconSize / 2}
        width={iconSize}
        height={iconSize}
        className={s.svgIcon3d}
      />
      <text x={textX} y={sub ? (extra ? midY - 12 : midY - 5) : midY + 4} textAnchor="middle" fontSize={titleSize} fontWeight="800" fill={titleColor}>
        {title}
      </text>
      {sub && (
        <text x={textX} y={extra ? midY + 5 : midY + 13} textAnchor="middle" fontSize={subSize} fontWeight="700" fill={subColor}>
          {sub}
        </text>
      )}
      {extra && (
        <text x={textX} y={midY + 20} textAnchor="middle" fontSize={subSize - 0.8} fontWeight="600" fill="#6f665c">
          {extra}
        </text>
      )}
    </g>
  );
}

const FLOW_STAGES = ["1 · Static", "2 · Crash", "3 · Register", "4 · Lookup", "5 · Call", "6 · Scale ×4"];

type JourneyNodeId = "checkout" | "registry" | "podA" | "podB" | "podC" | "podD";

interface NodeTip {
  owner: "registry" | "checkout" | "pod" | "bad";
  title: string;
  tone: "ok" | "bad" | "warn";
  desc: string;
  data: string;
}

const JOURNEY_STEPS: {
  label: string;
  lookupKey: string;
  healthy: string;
  failed: string;
  edits: string;
  note: string;
  tips: Record<JourneyNodeId, NodeTip>;
}[] = [
  {
    label: "1 · Fixed IPs",
    lookupKey: "hardcoded IP",
    healthy: "2 pods",
    failed: "0%",
    edits: "Manual per change",
    note: "Start here: without service discovery, Checkout stores raw IP addresses right inside its own config file. Hover or click any 3D block to inspect its live data.",
    tips: {
      checkout: {
        owner: "checkout",
        title: "Checkout · Static config.json",
        tone: "warn",
        desc: "Raw IPs are hardcoded directly inside Checkout.",
        data: `{\n  "payments_urls": [\n    "10.0.0.4:8080",\n    "10.0.0.5:8080"\n  ]\n}`,
      },
      registry: {
        owner: "registry",
        title: "Registry · Not Used Yet",
        tone: "warn",
        desc: "No central phonebook yet — every change requires editing configs by hand.",
        data: `(empty — callers memorize raw IPs)`,
      },
      podA: {
        owner: "pod",
        title: "Pod A · 10.0.0.4:8080",
        tone: "ok",
        desc: "Healthy payment server in zone us-east-1a.",
        data: `POST 10.0.0.4:8080/charge\n← 200 OK (21 ms)`,
      },
      podB: {
        owner: "pod",
        title: "Pod B · 10.0.0.5:8080",
        tone: "ok",
        desc: "Works only as long as Pod B keeps IP .5 forever!",
        data: `POST 10.0.0.5:8080/charge\n← 200 OK (22 ms)`,
      },
      podC: { owner: "pod", title: "Pod C", tone: "ok", desc: "Not started yet.", data: "(scaled out in Step 6)" },
      podD: { owner: "pod", title: "Pod D", tone: "ok", desc: "Not started yet.", data: "(scaled out in Step 6)" },
    },
  },
  {
    label: "2 · Pod B Moves!",
    lookupKey: "stale IP (.5)",
    healthy: "1 of 2",
    failed: "50%!",
    edits: "Redeploy needed",
    note: "A deploy replaced Pod B at a new IP (10.0.0.9). Checkout still dials dead .5 — half of all orders fail!",
    tips: {
      checkout: {
        owner: "bad",
        title: "Checkout · Stale config.json",
        tone: "bad",
        desc: "Still points to old IP .5 — nobody told Checkout!",
        data: `{\n  "payments_urls": [\n    "10.0.0.4:8080",\n    "10.0.0.5:8080" // ← DEAD!\n  ]\n}`,
      },
      registry: {
        owner: "registry",
        title: "Registry · Still Not Used",
        tone: "warn",
        desc: "Without a Registry, there is nowhere for the new Pod B to announce .9.",
        data: `(still disabled — 50% traffic fails)`,
      },
      podA: {
        owner: "pod",
        title: "Pod A · 10.0.0.4:8080",
        tone: "ok",
        desc: "Still healthy — the half of orders sent here succeed.",
        data: `POST 10.0.0.4:8080/charge\n← 200 OK (23 ms)`,
      },
      podB: {
        owner: "bad",
        title: "Pod B · Moved to .9!",
        tone: "bad",
        desc: "Checkout dials dead .5 and gets connection refused.",
        data: `POST 10.0.0.5:8080/charge\n✕ ECONNREFUSED (timeout!)\n\nReal pod is now at 10.0.0.9:8080`,
      },
      podC: { owner: "pod", title: "Pod C", tone: "ok", desc: "Not started yet.", data: "(scaled out in Step 6)" },
      podD: { owner: "pod", title: "Pod D", tone: "ok", desc: "Not started yet.", data: "(scaled out in Step 6)" },
    },
  },
  {
    label: "3 · Register (.9)",
    lookupKey: "service: payments",
    healthy: "2 live",
    failed: "0%",
    edits: "0 manual edits",
    note: "Flow 1 of 3: When Pod B boots at 10.0.0.9, it registers itself inside the golden Registry cylinder.",
    tips: {
      checkout: {
        owner: "checkout",
        title: "Checkout · Switched to Name",
        tone: "ok",
        desc: "No raw IPs anymore — only stores the name payments.",
        data: `"payments_service": "payments"`,
      },
      registry: {
        owner: "registry",
        title: "Inside Registry · Live Table",
        tone: "ok",
        desc: "Stores healthy IP:port pairs with a 15 s heartbeat TTL.",
        data: `"payments": [\n  { "ip": "10.0.0.4:8080", "ttl": "14s" },\n  { "ip": "10.0.0.9:8080", "ttl": "15s" }\n]`,
      },
      podA: {
        owner: "pod",
        title: "Pod A · Sending Heartbeat",
        tone: "ok",
        desc: "Refreshes its lease every 5 seconds.",
        data: `POST /registry/heartbeat\n{ "addr": "10.0.0.4:8080" }`,
      },
      podB: {
        owner: "pod",
        title: "Pod B · POST /register",
        tone: "ok",
        desc: "Announces its brand-new IP automatically on boot!",
        data: `POST /registry/register\n{\n  "service": "payments",\n  "addr": "10.0.0.9:8080",\n  "zone": "us-east-1b",\n  "ttl_sec": 15\n}`,
      },
      podC: { owner: "pod", title: "Pod C", tone: "ok", desc: "Not started yet.", data: "(scaled out in Step 6)" },
      podD: { owner: "pod", title: "Pod D", tone: "ok", desc: "Not started yet.", data: "(scaled out in Step 6)" },
    },
  },
  {
    label: "4 · Lookup Name",
    lookupKey: "payments (name)",
    healthy: "2 returned",
    failed: "0%",
    edits: "0 manual edits",
    note: "Flow 2 of 3: Checkout asks the Registry for payments and gets back the fresh list of healthy endpoints.",
    tips: {
      checkout: {
        owner: "checkout",
        title: "Checkout · GET /lookup",
        tone: "ok",
        desc: "Looks up the logical name and caches the list for 10 s.",
        data: `GET /registry/lookup?name=payments\n← 200 OK (2 ms)\n{\n  "instances": ["10.0.0.4", "10.0.0.9"],\n  "cache_ttl_sec": 10\n}`,
      },
      registry: {
        owner: "registry",
        title: "Inside Registry · Live Table",
        tone: "ok",
        desc: "Returns only UP instances across both zones.",
        data: `"payments": [\n  { "ip": "10.0.0.4:8080", "status": "UP" },\n  { "ip": "10.0.0.9:8080", "status": "UP" }\n]`,
      },
      podA: {
        owner: "pod",
        title: "Pod A · Ready",
        tone: "ok",
        desc: "Included in the lookup response.",
        data: `status: UP · zone us-east-1a`,
      },
      podB: {
        owner: "pod",
        title: "Pod B · Ready",
        tone: "ok",
        desc: "Included automatically at its new IP .9!",
        data: `status: UP · zone us-east-1b`,
      },
      podC: { owner: "pod", title: "Pod C", tone: "ok", desc: "Not started yet.", data: "(scaled out in Step 6)" },
      podD: { owner: "pod", title: "Pod D", tone: "ok", desc: "Not started yet.", data: "(scaled out in Step 6)" },
    },
  },
  {
    label: "5 · Call Pod B",
    lookupKey: "payments → .9",
    healthy: "2 live",
    failed: "0%",
    edits: "0 manual edits",
    note: "Flow 3 of 3: Checkout load-balances directly to healthy Pod B (10.0.0.9) and completes the charge cleanly!",
    tips: {
      checkout: {
        owner: "checkout",
        title: "Checkout · Cached Choice",
        tone: "ok",
        desc: "Discovery gave candidates; round-robin picked .9.",
        data: `{\n  "service": "payments",\n  "picked": "10.0.0.9:8080",\n  "strategy": "round-robin"\n}`,
      },
      registry: {
        owner: "registry",
        title: "Inside Registry · Healthy",
        tone: "ok",
        desc: "Not even hit on every call thanks to 10 s local cache.",
        data: `"payments": ["10.0.0.4", "10.0.0.9"]\n(all UP · heartbeats healthy)`,
      },
      podA: {
        owner: "pod",
        title: "Pod A · Standby Ready",
        tone: "ok",
        desc: "Takes the next round-robin request cleanly.",
        data: `status: UP · 10.0.0.4:8080`,
      },
      podB: {
        owner: "pod",
        title: "Pod B · POST /charge",
        tone: "ok",
        desc: "Charge succeeds immediately at the new IP .9!",
        data: `POST 10.0.0.9:8080/charge\n{ "order_id": 42, "amount": 1200 }\n← 200 OK (24 ms)`,
      },
      podC: { owner: "pod", title: "Pod C", tone: "ok", desc: "Not started yet.", data: "(scaled out in Step 6)" },
      podD: { owner: "pod", title: "Pod D", tone: "ok", desc: "Not started yet.", data: "(scaled out in Step 6)" },
    },
  },
  {
    label: "6 · Autoscale ×4",
    lookupKey: "payments (4 pods)",
    healthy: "4 live",
    failed: "0%",
    edits: "0 edits ever ✓",
    note: "Scale from 2 pods to 40 pods and back — Checkout only ever calls the name payments!",
    tips: {
      checkout: {
        owner: "checkout",
        title: "Checkout · Zero Config Edits!",
        tone: "ok",
        desc: "Traffic spreads automatically across all 4 pods.",
        data: `Pods C & D auto-registered (100 ms)\n→ Checkout spreads load across 4 IPs\n→ 0 redeploys needed!`,
      },
      registry: {
        owner: "registry",
        title: "Inside Registry · Auto-Updated (×4)",
        tone: "ok",
        desc: "Both brand-new flash-sale pods appear instantly.",
        data: `"payments": [\n  "10.0.0.4:8080 (UP)",\n  "10.0.0.9:8080 (UP)",\n  "10.0.0.12:8080 (NEW ✓)",\n  "10.0.0.14:8080 (NEW ✓)"\n]`,
      },
      podA: { owner: "pod", title: "Pod A · .4", tone: "ok", desc: "Handling 25% of flash-sale traffic.", data: `UP · zone us-east-1a` },
      podB: { owner: "pod", title: "Pod B · .9", tone: "ok", desc: "Handling 25% of flash-sale traffic.", data: `UP · zone us-east-1b` },
      podC: { owner: "pod", title: "Pod C · .12 (NEW)", tone: "ok", desc: "Auto-registered on boot during flash sale!", data: `POST /register → 10.0.0.12:8080\nstatus: NEW · UP ✓` },
      podD: { owner: "pod", title: "Pod D · .14 (NEW)", tone: "ok", desc: "Auto-registered on boot during flash sale!", data: `POST /register → 10.0.0.14:8080\nstatus: NEW · UP ✓` },
    },
  },
];

/** Clean true-isometric 3D extruded diamond slab matching Monolith Step 2 / scene.ts aesthetic. */
function IsoSlab({
  cx,
  cy,
  hw = 58,
  hh = 30,
  depth = 20,
  top,
  left,
  right,
  stroke = "#2a2622",
  dashed = false,
  dim = false,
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
  dashed?: boolean;
  dim?: boolean;
  active?: boolean;
  pointNow?: boolean;
  accent?: string;
  icon: Icon3DName;
  title: string;
  sub: string;
  titleColor?: string;
  subColor?: string;
  onHover: () => void;
  onLeave: () => void;
  onClick: () => void;
  ariaLabel: string;
}) {
  const topP = `M ${cx} ${cy - hh} L ${cx + hw} ${cy} L ${cx} ${cy + hh} L ${cx - hw} ${cy} Z`;
  const leftP = `M ${cx - hw} ${cy} L ${cx} ${cy + hh} L ${cx} ${cy + hh + depth} L ${cx - hw} ${cy + depth} Z`;
  const rightP = `M ${cx} ${cy + hh} L ${cx + hw} ${cy} L ${cx + hw} ${cy + depth} L ${cx} ${cy + hh + depth} Z`;
  const sil = `M ${cx} ${cy - hh} L ${cx + hw} ${cy} L ${cx + hw} ${cy + depth} L ${cx} ${cy + hh + depth} L ${cx - hw} ${cy + depth} L ${cx - hw} ${cy} Z`;
  const shadow = `M ${cx} ${cy - hh + depth + 11} L ${cx + hw + 2} ${cy + depth + 11} L ${cx} ${cy + hh + depth + 11} L ${cx - hw - 2} ${cy + depth + 11} Z`;

  return (
    <g
      className={s.isoNode}
      data-focused={active ? "true" : undefined}
      opacity={dim ? 0.55 : 1}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onPointerEnter={onHover}
      onPointerLeave={onLeave}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onFocus={onHover}
      onBlur={onLeave}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <path d={shadow} fill="rgba(42,38,34,0.10)" />
      {active && (
        <ellipse cx={cx} cy={cy + depth + 4} rx={hw + 9} ry={hh + 7} fill="none" stroke={accent} strokeWidth="2.4" className={s.pulseHalo} />
      )}
      <path d={leftP} fill={left} />
      <path d={rightP} fill={right} />
      <path d={topP} fill={top} />
      <path
        d={`M ${cx - hw + 5} ${cy} L ${cx} ${cy - hh + 3} L ${cx + hw - 5} ${cy}`}
        fill="none"
        stroke="rgba(255,255,255,0.78)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d={sil} fill="none" stroke={stroke} strokeWidth={active ? 2.6 : 2} strokeLinejoin="round" strokeDasharray={dashed ? "5 4" : undefined} />
      {/* Tiny crisp 3D clay icon floating right on the top diamond face */}
      <image href={ICON_3D[icon]} x={cx - 14} y={cy - 19} width="28" height="28" className={s.svgIcon3d} />
      {/* Clean label directly underneath slab */}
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

/** True isometric 3D stacked cylinder for the Service Registry. */
function IsoCylinder({
  cx,
  cy,
  rx = 52,
  ry = 18,
  h = 40,
  active = false,
  pointNow = false,
  enabled = true,
  title,
  sub,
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
  enabled?: boolean;
  title: string;
  sub: string;
  onHover: () => void;
  onLeave: () => void;
  onClick: () => void;
}) {
  const stroke = enabled ? "#2a2622" : "#b8ab9a";
  return (
    <g
      className={s.isoNode}
      data-focused={active ? "true" : undefined}
      opacity={enabled ? 1 : 0.62}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onPointerEnter={onHover}
      onPointerLeave={onLeave}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      role="button"
      tabIndex={0}
      aria-label={`Inspect ${title}`}
      onFocus={onHover}
      onBlur={onLeave}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <ellipse cx={cx} cy={cy + h + 11} rx={rx + 2} ry={ry} fill="rgba(42,38,34,0.10)" />
      {active && (
        <ellipse cx={cx} cy={cy + h + 4} rx={rx + 9} ry={ry + 6} fill="none" stroke="#8f6216" strokeWidth="2.5" className={s.pulseHalo} />
      )}
      <path
        d={`M ${cx - rx} ${cy} v${h} a${rx} ${ry} 0 0 0 ${rx * 2} 0 v-${h} Z`}
        fill={enabled ? "#f3d48a" : "#ece8e1"}
        stroke={stroke}
        strokeWidth={active ? 2.6 : 2}
        strokeDasharray={enabled ? undefined : "5 4"}
      />
      <ellipse
        data-point-now={pointNow ? "" : undefined}
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={enabled ? "#fff3d6" : "#f7f5f0"}
        stroke={stroke}
        strokeWidth={active ? 2.6 : 2}
        strokeDasharray={enabled ? undefined : "5 4"}
      />
      <image href={ICON_3D.registry} x={cx - 15} y={cy - 15} width="30" height="30" className={s.svgIcon3d} />
      <text x={cx} y={cy + h + ry + 15} textAnchor="middle" fontSize="12" fontWeight="800" fill={enabled ? "#6b4910" : "#8b8176"}>
        {title}
      </text>
      <text x={cx} y={cy + h + ry + 28} textAnchor="middle" fontSize="9.8" fontWeight="700" fill={enabled ? "#8f6216" : "#8b8176"}>
        {sub}
      </text>
    </g>
  );
}

/** Coordinates for clean tooltip placement inside the white stage card (in % of card width/height). */
const TIP_POS: Record<JourneyNodeId, { left: string; top: string }> = {
  checkout: { left: "3%", top: "14%" },
  registry: { left: "58%", top: "10%" },
  podA: { left: "36%", top: "10%" },
  podB: { left: "36%", top: "40%" },
  podC: { left: "18%", top: "42%" },
  podD: { left: "38%", top: "42%" },
};

export function DiscoveryJourneyScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [hovered, setHovered] = useState<JourneyNodeId | null>(null);
  const [pinned, setPinned] = useState<JourneyNodeId | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), JOURNEY_STEPS.length - 1);
  const st = JOURNEY_STEPS[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    setPinned(null);
    onPick?.(i);
  };

  const hasReg = idx >= 2;
  const isBroken = idx === 1;
  const isScaled = idx === 5;
  // Pinned tooltip ALWAYS wins over hover so moving the mouse never flickers or swaps a pinned card!
  const activeTipId = pinned ?? hovered;
  const activeTip = activeTipId ? st.tips[activeTipId] : null;

  return (
    <div className={s.wrap}>
      {/* Open borderless isometric 3D stage matching Monolith Step 2 */}
      <div className={s.openStage} onClick={() => setPinned(null)}>
        {/* Top-left metrics inside the diagram header + subtle hover hint */}
        <div className={s.stageTopRow}>
          <dl className={s.headerMetrics}>
            <div className={s.headerMetric}><dt>Lookup key</dt><dd>{st.lookupKey}</dd></div>
            <div className={s.headerMetric} data-tone={isBroken ? "warn" : "good"}><dt>Healthy pods</dt><dd>{st.healthy}</dd></div>
            <div className={s.headerMetric} data-tone={isBroken ? "bad" : "good"}><dt>Failed calls</dt><dd>{st.failed}</dd></div>
            <div className={s.headerMetric} data-tone={hasReg ? "good" : "warn"}><dt>Config edits</dt><dd>{st.edits}</dd></div>
          </dl>
          <span className={s.stageHint}>Hover/click any block for data</span>
        </div>

        {/* Clean Isometric 3D Stage (mirrors Monolith Step 2 look + hover tooltips!) */}
        <div className={s.isoStageWrap}>
          <svg
            className={s.svg}
            viewBox="0 0 760 374"
            role="img"
            aria-label="Clean isometric 3D service discovery diagram — hover or click Checkout, Registry, or Pods to inspect live JSON payloads"
          >
            <defs>
              {/* Soft isometric floor grid diamond lines for subtle 3D stage feel */}
              <path id="sd-iso-a" d="M 192 178 C 280 202, 412 198, 550 78" />
              <path id="sd-iso-b" d="M 194 184 L 548 172" />
              <path id="sd-iso-b-rev" d="M 548 172 L 194 184" />
              <path id="sd-iso-lookup" d="M 184 166 C 234 128, 266 96, 316 86" />
              <path id="sd-iso-lookup-rev" d="M 316 86 C 266 96, 234 128, 184 166" />
              <path id="sd-iso-reg-a" d="M 548 72 L 420 76" />
              <path id="sd-iso-reg-b" d="M 552 152 C 492 122, 456 96, 418 90" />
              <path id="sd-iso-c" d="M 192 198 C 262 252, 312 280, 368 282" />
              <path id="sd-iso-d" d="M 192 192 C 314 248, 468 250, 560 280" />
            </defs>

            {/* Subtle ambient isometric floor guide lines */}
            <path d="M 80 186 L 380 32 L 690 186 L 380 320 Z" fill="rgba(247,245,240,0.65)" stroke="#e6dfd3" strokeWidth="1.2" strokeDasharray="4 6" />

            {/* Connecting wires */}
            {hasReg && <use href="#sd-iso-reg-a" fill="none" stroke="#c9b27a" strokeWidth="1.9" className={s.wireFlow} />}
            <use
              href="#sd-iso-lookup"
              fill="none"
              stroke={idx === 3 ? "#3d6b26" : hasReg ? "#8f6216" : "#d6cfc4"}
              strokeWidth={idx === 3 ? 3.2 : 2.1}
              className={idx === 3 ? s.wireFlow : undefined}
              strokeDasharray={hasReg ? undefined : "4 5"}
            />
            <use
              href="#sd-iso-a"
              fill="none"
              stroke={idx === 0 || idx === 1 || idx === 5 ? "#2f4f9a" : "#c7beb2"}
              strokeWidth={idx === 0 || idx === 5 ? 2.8 : 1.9}
              className={idx === 0 || idx === 1 || idx === 5 ? s.wireFlow : undefined}
            />
            <use
              href="#sd-iso-b"
              fill="none"
              stroke={isBroken ? "#a8402f" : idx === 4 || idx === 5 ? "#3d6b26" : "#2f4f9a"}
              strokeWidth={isBroken || idx === 4 ? 3.4 : 2.3}
              className={idx === 0 || isBroken || idx === 4 || idx === 5 ? s.wireFlow : undefined}
            />
            <use
              href="#sd-iso-reg-b"
              fill="none"
              stroke={idx === 2 ? "#3d6b26" : hasReg ? "#8f6216" : "#d6cfc4"}
              strokeWidth={idx === 2 ? 3.2 : 2.1}
              className={idx >= 2 ? s.wireFlow : undefined}
              strokeDasharray={hasReg ? undefined : "4 5"}
            />
            {isScaled && (
              <>
                <use href="#sd-iso-c" fill="none" stroke="#3d6b26" strokeWidth="2.4" className={s.wireFlow} />
                <use href="#sd-iso-d" fill="none" stroke="#3d6b26" strokeWidth="2.2" className={s.wireFlow} />
              </>
            )}

            {/* Animated packets (painted before status pills so pills stay razor crisp) */}
            {(idx === 0 || idx === 1 || idx === 5) && (
              <circle r="6" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.4">
                <animateMotion dur="1.9s" repeatCount="indefinite"><mpath href="#sd-iso-a" /></animateMotion>
              </circle>
            )}
            {idx === 0 && (
              <circle r="6" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.4">
                <animateMotion dur="1.9s" begin="-0.9s" repeatCount="indefinite"><mpath href="#sd-iso-b" /></animateMotion>
              </circle>
            )}
            {isBroken && (
              <>
                <circle r="6.8" fill="#e87a6a" stroke="#7c271b" strokeWidth="1.5">
                  <animateMotion dur="1.5s" repeatCount="indefinite" keyPoints="0;0.78;0.78" keyTimes="0;0.7;1" calcMode="linear"><mpath href="#sd-iso-b" /></animateMotion>
                </circle>
                <circle r="6.2" fill="#e87a6a" stroke="#7c271b" strokeWidth="1.5">
                  <animateMotion dur="1.5s" begin="-0.75s" repeatCount="indefinite" keyPoints="0;0.78;0.78" keyTimes="0;0.7;1" calcMode="linear"><mpath href="#sd-iso-b" /></animateMotion>
                </circle>
              </>
            )}
            {idx >= 2 && (
              <circle r="6.2" fill={idx === 2 ? "#76c070" : "#f3d48a"} stroke="#2a2622" strokeWidth="1.4">
                <animateMotion dur={idx === 2 ? "1.4s" : "2.3s"} repeatCount="indefinite"><mpath href="#sd-iso-reg-b" /></animateMotion>
              </circle>
            )}
            {hasReg && (
              <circle r="5" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="2.5s" begin="-1.1s" repeatCount="indefinite"><mpath href="#sd-iso-reg-a" /></animateMotion>
              </circle>
            )}
            {idx === 3 && (
              <>
                <circle r="6.5" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.4">
                  <animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#sd-iso-lookup" /></animateMotion>
                </circle>
                <circle r="6.5" fill="#76c070" stroke="#2a2622" strokeWidth="1.4">
                  <animateMotion dur="1.7s" begin="-0.85s" repeatCount="indefinite"><mpath href="#sd-iso-lookup-rev" /></animateMotion>
                </circle>
              </>
            )}
            {idx === 4 && (
              <>
                <circle r="6.6" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.4">
                  <animateMotion dur="1.9s" repeatCount="indefinite"><mpath href="#sd-iso-b" /></animateMotion>
                </circle>
                <circle r="6.6" fill="#76c070" stroke="#2a2622" strokeWidth="1.4">
                  <animateMotion dur="1.9s" begin="-0.95s" repeatCount="indefinite"><mpath href="#sd-iso-b-rev" /></animateMotion>
                </circle>
              </>
            )}
            {isScaled && (
              <>
                <circle r="5.8" fill="#76c070" stroke="#2a2622" strokeWidth="1.4">
                  <animateMotion dur="1.7s" begin="-0.4s" repeatCount="indefinite"><mpath href="#sd-iso-c" /></animateMotion>
                </circle>
                <circle r="5.8" fill="#76c070" stroke="#2a2622" strokeWidth="1.4">
                  <animateMotion dur="1.9s" begin="-0.8s" repeatCount="indefinite"><mpath href="#sd-iso-d" /></animateMotion>
                </circle>
              </>
            )}

            {/* TRUE Isometric 3D Blocks — active node carries data-point-now so PanelLink ALWAYS connects cleanly into the right panel */}
            <IsoSlab
              cx={134}
              cy={178}
              hw={60}
              hh={30}
              depth={22}
              top="#dfebf9"
              left="#bcd3ef"
              right="#9fbce2"
              accent="#2f4f9a"
              icon="caller"
              title="Checkout svc"
              sub={idx < 2 ? "config: [.4, .5]" : "calls payments"}
              titleColor="#1e3568"
              subColor={isBroken ? "#a8402f" : "#2f4f9a"}
              active={activeTipId === "checkout"}
              pointNow={idx === 0}
              ariaLabel="Inspect Checkout service live data"
              onHover={() => setHovered("checkout")}
              onLeave={() => setHovered(null)}
              onClick={() => setPinned((p) => (p === "checkout" ? null : "checkout"))}
            />

            <IsoCylinder
              cx={368}
              cy={62}
              rx={52}
              ry={18}
              h={38}
              enabled={hasReg}
              active={activeTipId === "registry" || idx === 2 || idx === 3}
              pointNow={idx === 2 || idx === 3}
              title="Registry"
              sub={hasReg ? (isScaled ? "4 live IPs" : ".4, .9 UP") : "(not used yet)"}
              onHover={() => setHovered("registry")}
              onLeave={() => setHovered(null)}
              onClick={() => setPinned((p) => (p === "registry" ? null : "registry"))}
            />

            <IsoSlab
              cx={608}
              cy={66}
              hw={56}
              hh={26}
              depth={18}
              top="#e2f2d7"
              left="#c3e1b2"
              right="#a7cf92"
              accent="#3d6b26"
              icon="pod"
              title="Pod A · .4"
              sub="UP · zone 1a"
              titleColor="#244019"
              subColor="#3d6b26"
              active={activeTipId === "podA"}
              ariaLabel="Inspect Pod A live data"
              onHover={() => setHovered("podA")}
              onLeave={() => setHovered(null)}
              onClick={() => setPinned((p) => (p === "podA" ? null : "podA"))}
            />

            <IsoSlab
              cx={608}
              cy={168}
              hw={56}
              hh={26}
              depth={18}
              top={isBroken ? "#fce0dc" : idx === 4 ? "#cfe5b8" : "#e2f2d7"}
              left={isBroken ? "#f3b7ae" : idx === 4 ? "#b0d594" : "#c3e1b2"}
              right={isBroken ? "#e4968a" : idx === 4 ? "#93c072" : "#a7cf92"}
              stroke={isBroken ? "#a8402f" : "#2a2622"}
              accent={isBroken ? "#a8402f" : "#3d6b26"}
              icon="pod"
              title={idx === 0 ? "Pod B · .5" : "Pod B · .9"}
              sub={isBroken ? "old .5 dead!" : idx === 2 ? "registered ✓" : "UP · zone 1b"}
              titleColor={isBroken ? "#7c271b" : "#244019"}
              subColor={isBroken ? "#a8402f" : "#3d6b26"}
              active={activeTipId === "podB" || isBroken || idx === 4}
              pointNow={idx === 1 || idx === 4}
              ariaLabel="Inspect Pod B live data"
              onHover={() => setHovered("podB")}
              onLeave={() => setHovered(null)}
              onClick={() => setPinned((p) => (p === "podB" ? null : "podB"))}
            />

            {isScaled && (
              <g className={s.podEnter}>
                <IsoSlab
                  cx={418}
                  cy={284}
                  hw={48}
                  hh={21}
                  depth={15}
                  top="#cfe5b8"
                  left="#b0d594"
                  right="#93c072"
                  stroke="#3d6b26"
                  accent="#3d6b26"
                  icon="pod"
                  title="Pod C · .12"
                  sub="NEW · UP ✓"
                  titleColor="#244019"
                  subColor="#3d6b26"
                  active={activeTipId === "podC"}
                  pointNow={idx === 5}
                  ariaLabel="Inspect Pod C live data"
                  onHover={() => setHovered("podC")}
                  onLeave={() => setHovered(null)}
                  onClick={() => setPinned((p) => (p === "podC" ? null : "podC"))}
                />
                <IsoSlab
                  cx={608}
                  cy={284}
                  hw={48}
                  hh={21}
                  depth={15}
                  top="#cfe5b8"
                  left="#b0d594"
                  right="#93c072"
                  stroke="#3d6b26"
                  accent="#3d6b26"
                  icon="pod"
                  title="Pod D · .14"
                  sub="NEW · UP ✓"
                  titleColor="#244019"
                  subColor="#3d6b26"
                  active={activeTipId === "podD"}
                  ariaLabel="Inspect Pod D live data"
                  onHover={() => setHovered("podD")}
                  onLeave={() => setHovered(null)}
                  onClick={() => setPinned((p) => (p === "podD" ? null : "podD"))}
                />
              </g>
            )}

            {/* Status pills painted LAST over wires */}
            {hasReg && (
              <g transform="translate(242, 114)">
                <rect x="-54" y="-11" width="108" height="22" rx="11" fill={idx === 3 ? "#cfe5b8" : "#fff3d6"} stroke="#2a2622" strokeWidth="1.5" />
                <text x="0" y="3.5" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                  {idx === 3 ? "2. GET /lookup ✓" : "GET payments"}
                </text>
              </g>
            )}
            {idx >= 2 && (
              <g transform="translate(490, 120)">
                <rect x="-52" y="-11" width="104" height="22" rx="11" fill={idx === 2 ? "#cfe5b8" : "#fff3d6"} stroke="#2a2622" strokeWidth="1.5" />
                <text x="0" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2a2622">
                  {idx === 2 ? "1. POST /reg" : "heartbeat 5 s"}
                </text>
              </g>
            )}
            {isBroken && (
              <g transform="translate(368, 178)">
                <rect x="-74" y="-12" width="148" height="24" rx="12" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.8" />
                <text x="0" y="4" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">✕ .5 refused (50% fail)</text>
              </g>
            )}
            {idx === 4 && (
              <g transform="translate(368, 178)">
                <rect x="-78" y="-12" width="156" height="24" rx="12" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.8" />
                <text x="0" y="4" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">3. POST .9 → 200 OK ✓</text>
              </g>
            )}
          </svg>

          {/* Clean Hover / Click Data Tooltip Popover (saves huge vertical space!) */}
          {activeTip && activeTipId && (
            <div
              className={s.isoTooltip}
              data-owner={activeTip.owner}
              style={{ ...TIP_POS[activeTipId], pointerEvents: pinned ? "auto" : "none" }}
              onClick={(e) => e.stopPropagation()}
              role="tooltip"
            >
              <div className={s.isoTipHead}>
                <span className={s.isoTipTitle}>
                  <OwnerIcon kind={activeTip.owner} />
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
      </div>

      {/* 6 scenario pills moved BELOW the diagram (matches Monolith Step 2 footer bar!) */}
      <div className={s.footerBar}>
        <div className={s.pillGroup} role="group" aria-label="End-to-end discovery step">
          {JOURNEY_STEPS.map((item, i) => (
            <button
              key={item.label}
              type="button"
              className={s.footerPill}
              data-tone={i === 1 ? "bad" : i >= 4 ? "good" : undefined}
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
        <span><i className={s.legDot} style={{ background: "#5c86d6" }} />request</span>
        <span><i className={s.legDot} style={{ background: "#f3d48a" }} />heartbeat / lookup</span>
        <span><i className={s.legDot} style={{ background: "#76c070" }} />register / healthy</span>
        <span><i className={s.legDot} style={{ background: "#e87a6a" }} />failed call</span>
      </div>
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

      <div className={s.canvasCard}>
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

          {/* Checkout Caller — 3D card + clay icon */}
          <SvgCard3D
            x={16}
            y={90}
            w={152}
            h={86}
            topFill="#dfebf9"
            lipFill="#a9c2e6"
            icon="caller"
            iconSize={34}
            title="Checkout"
            titleColor="#1e3568"
            titleSize={13.5}
            sub={`gets: [${st.callerGets}]`}
            subColor={isStale ? "#a8402f" : "#2f4f9a"}
            subSize={9.8}
            extra={isStale ? "retries Pod A" : isGraceful ? "0 failed orders!" : "calls payments"}
          />

          {/* Pulsing halo on Registry during Register / Stale / Graceful */}
          {(idx === 0 || isStale || isGraceful) && (
            <rect
              x="262"
              y="14"
              width="166"
              height="104"
              rx="20"
              fill="none"
              stroke={isStale ? "#b7852b" : isGraceful ? "#2f4f9a" : "#3d6b26"}
              strokeWidth="2.6"
              className={s.pulseHalo}
            />
          )}

          {/* Registry — 3D card + clay cylinder icon */}
          <SvgCard3D
            x={268}
            y={22}
            w={154}
            h={88}
            topFill="#fff3d6"
            lipFill="#e4be6c"
            icon="registry"
            iconSize={44}
            title="Registry"
            titleColor="#6b4910"
            titleSize={13.5}
            sub={isEvicted || isGraceful ? "list: [A]" : "list: [A, B]"}
            subColor={isStale ? "#a8402f" : "#6b4910"}
            subSize={10}
            extra={`B TTL: ${st.ttlLeft}`}
          />

          {/* Pod A — always healthy */}
          <SvgCard3D
            x={508}
            y={20}
            w={232}
            h={68}
            topFill="#e2f2d7"
            lipFill="#aacf94"
            icon="pod"
            iconSize={36}
            title="Pod A · 10.0.0.4"
            titleColor="#244019"
            titleSize={12.8}
            sub={isEvicted || isGraceful ? "♥ UP · 100% traffic" : "♥ UP · beats every 5 s"}
            subColor="#3d6b26"
            subSize={9.8}
          />

          {/* Pulsing halo on Pod B when crashing / stale / graceful */}
          {(isStale || isGraceful) && (
            <rect
              x="500"
              y="128"
              width="248"
              height="94"
              rx="18"
              fill="none"
              stroke={isStale ? "#a8402f" : "#2f4f9a"}
              strokeWidth="2.8"
              className={s.pulseHalo}
            />
          )}

          {/* Pod B (transforms per lifecycle stage!) */}
          <SvgCard3D
            x={508}
            y={136}
            w={232}
            h={76}
            topFill={isStale ? "#fce0dc" : isEvicted ? "#f2efe9" : isGraceful ? "#dfebf9" : "#e2f2d7"}
            lipFill={isStale ? "#e49e93" : isEvicted ? "#d8d1c6" : isGraceful ? "#a9c2e6" : "#aacf94"}
            stroke={isStale ? "#a8402f" : isEvicted ? "#b8ab9a" : isGraceful ? "#2f4f9a" : "#2a2622"}
            strokeWidth={isEvicted ? 2 : 2.5}
            dashed={isEvicted}
            dim={isEvicted}
            icon="pod"
            iconSize={38}
            title="Pod B · 10.0.0.5"
            titleColor={isStale ? "#7c271b" : isEvicted ? "#8b8176" : isGraceful ? "#1e3568" : "#244019"}
            titleSize={12.8}
            sub={
              idx === 0
                ? "Booted → registering"
                : idx === 1
                  ? "♥ beat every 5 s"
                  : idx === 2
                    ? "✕ CRASHED (silent)"
                    : idx === 3
                      ? "✕ DEAD · 2 missed!"
                      : idx === 4
                        ? "Evicted ✓"
                        : "Draining → exit"
            }
            subColor={isStale ? "#a8402f" : isEvicted ? "#8b8176" : isGraceful ? "#2f4f9a" : "#3d6b26"}
            subSize={10}
            extra={
              isStale
                ? "can't say goodbye!"
                : isGraceful
                  ? "deregistered first!"
                  : undefined
            }
          />

          {/* Small status text directly below diagram */}
          <text x="380" y="238" textAnchor="middle" fontSize="11" fontWeight="700" fill={isStale ? "#a8402f" : "#6f665c"}>
            {idx === 0 && "TTL lease = 15 s (3 × 5 s heartbeat interval)"}
            {idx === 1 && "Each beat resets the countdown back to 15 s so healthy pods stay listed"}
            {idx === 2 && "Because Pod B vanished silently, Registry has NOT removed it yet!"}
            {idx === 3 && "Stale window = gap between real crash (t=6s) and TTL expiry (t=15s)"}
            {idx === 4 && "At t = 15 s, TTL hits 0 → Registry removes dead .5 automatically"}
            {idx === 5 && "Planned shutdown skips the stale window completely (0 s!)"}
          </text>

          {/* Precise SVG anchor so PanelLink ALWAYS plugs cleanly into the right-side bubble on all 6 substeps! */}
          {(idx === 0 || idx === 1 || idx === 4) && (
            <rect data-point-now="" x="344" y="16" width="2" height="2" fill="transparent" />
          )}
          {(idx === 2 || idx === 3 || idx === 5) && (
            <rect data-point-now="" x="623" y="220" width="2" height="2" fill="transparent" />
          )}

          {/* Animated packet dots painted BEFORE pills so labels stay crisp */}
          <circle r="5.2" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.3">
            <animateMotion dur="2.6s" begin="-0.8s" repeatCount="indefinite">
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
                <animateMotion dur="2.1s" begin="-0.6s" repeatCount="indefinite">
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
                <animateMotion dur="1.5s" begin="-0.75s" repeatCount="indefinite" keyPoints="0;0.82;0.82" keyTimes="0;0.72;1" calcMode="linear">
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

            {/* Users / Load Balancer — 3D card + router clay icon */}
            <SvgCard3D
              x={16}
              y={100}
              w={148}
              h={84}
              topFill="#dfebf9"
              lipFill="#a9c2e6"
              icon="router"
              iconSize={34}
              title="Users / LB"
              titleColor="#1e3568"
              titleSize={12.8}
              sub="100% → Pod A"
              subColor="#3d6b26"
              subSize={9.8}
              extra="skips Pod B"
            />

            {/* Kubelet — 3D card + health probe shield icon */}
            <SvgCard3D
              x={216}
              y={74}
              w={144}
              h={74}
              topFill="#fff3d6"
              lipFill="#e4be6c"
              icon="kubelet"
              iconSize={36}
              title="Kubelet"
              titleColor="#6b4910"
              titleSize={12.8}
              sub="health probe"
              subColor="#8f6216"
              subSize={9.6}
              extra="every 5 s"
            />

            {/* Pod A (healthy) */}
            <SvgCard3D
              x={476}
              y={18}
              w={260}
              h={68}
              topFill="#e2f2d7"
              lipFill="#aacf94"
              icon="pod"
              iconSize={36}
              title="Pod A · Serving ✓"
              titleColor="#244019"
              titleSize={13}
              sub="/livez 200 · /readyz 200"
              subColor="#3d6b26"
              subSize={10}
            />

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
              <animateMotion dur="1.8s" begin="-0.5s" repeatCount="indefinite"><mpath href="#sd-pr-ready" /></animateMotion>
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

            {/* Users / Load Balancer — 3D card + router icon */}
            <SvgCard3D
              x={16}
              y={100}
              w={148}
              h={84}
              topFill="#dfebf9"
              lipFill="#a9c2e6"
              icon="router"
              iconSize={34}
              title="Users / LB"
              titleColor="#1e3568"
              titleSize={12.8}
              sub="100% → Pod A"
              subColor="#3d6b26"
              subSize={9.8}
              extra="holds Pod B"
            />

            {/* Kubelet — 3D card + health probe shield icon */}
            <SvgCard3D
              x={216}
              y={74}
              w={144}
              h={74}
              topFill="#fff3d6"
              lipFill="#e4be6c"
              icon="kubelet"
              iconSize={36}
              title="Kubelet"
              titleColor="#6b4910"
              titleSize={12.8}
              sub="health probe"
              subColor="#8f6216"
              subSize={9.6}
              extra="keeps B alive"
            />

            {/* Pod A */}
            <SvgCard3D
              x={476}
              y={18}
              w={260}
              h={68}
              topFill="#e2f2d7"
              lipFill="#aacf94"
              icon="pod"
              iconSize={36}
              title="Pod A · Serving ✓"
              titleColor="#244019"
              titleSize={13}
              sub="cache hot · live traffic"
              subColor="#3d6b26"
              subSize={10}
            />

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
              <animateMotion dur="1.7s" begin="-0.5s" repeatCount="indefinite"><mpath href="#sd-wm-ready" /></animateMotion>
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

            {/* Shared DB 3D card + clay cylinder icon (left) */}
            <SvgCard3D
              x={116}
              y={52}
              w={154}
              h={62}
              topFill="#fce0dc"
              lipFill="#e49e93"
              stroke="#a8402f"
              icon="database"
              iconSize={34}
              title="Postgres DB"
              titleColor="#7c271b"
              titleSize={11.8}
              sub="8 s failover!"
              subColor="#a8402f"
              subSize={9.4}
            />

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

            {/* Shared DB 3D card + clay cylinder icon (right) */}
            <SvgCard3D
              x={492}
              y={52}
              w={154}
              h={62}
              topFill="#f2eaf9"
              lipFill="#c3afe4"
              icon="database"
              iconSize={34}
              title="Postgres DB"
              titleColor="#2a2622"
              titleSize={11.8}
              sub="8 s failover!"
              subColor="#a8402f"
              subSize={9.4}
            />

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

/* ---------- 4. BESPOKE 3D CHOOSE SCENE FOR SERVICE DISCOVERY (Step 5) ---------- */

const SD_CHOOSE = [
  {
    id: "static",
    num: "Case 1",
    icon: "dns" as const,
    title: "3 static internal servers",
    signal: "IPs rarely change",
    bestFit: "Simple DNS / config",
    plainWhy: "If servers barely ever move or restart, setting up a whole Registry cluster is like buying a tour bus just to drive 2 friends to dinner. A plain DNS name or config file works great!",
    switchWhen: "Switch to platform discovery once services start deploying daily or autoscaling.",
    chain: ["Caller", "DNS name (30 s TTL)", "3 calm servers"],
  },
  {
    id: "k8s",
    num: "Case 2",
    icon: "router" as const,
    title: "Kubernetes with autoscaling",
    signal: "Pods scale 4 → 40 daily",
    bestFit: "Server-side K8s Svc",
    plainWhy: "Your app just calls one easy name (payments:8080). Kubernetes tracks every booting or dying pod, checks /readyz, and routes only to healthy pods — zero SDKs in your code!",
    switchWhen: "If traffic spans multiple clouds/clusters, add a gateway or service mesh on top.",
    chain: ["Caller", "K8s Svc (router)", "Ready pods only ✓"],
  },
  {
    id: "multi",
    num: "Case 3",
    icon: "registry" as const,
    title: "Multi-region, 20 teams",
    signal: "Fast churn · low latency",
    bestFit: "Client-side Registry",
    plainWhy: "When you need absolute minimum latency with no middle router hop across different clouds, callers ask Consul/Eureka directly and dial the fastest healthy pod.",
    switchWhen: "If everyone consolidates into Kubernetes, use its built-in server-side discovery instead.",
    chain: ["Caller", "1. Ask Registry", "2. Direct call (0 hop)"],
  },
  {
    id: "outage",
    num: "Case 4",
    icon: "kubelet" as const,
    title: "Registry goes down (2 min)!",
    signal: "Discovery outage!",
    bestFit: "Cached last-known list",
    plainWhy: "Even if the phonebook vanishes for 2 minutes, the friends (pods) are still alive! Keep calling the list you saved 40 seconds ago + retry in the background so shoppers feel nothing.",
    switchWhen: "If the saved list is hours old and many pods moved, fail fast with a circuit breaker.",
    chain: ["Registry DOWN ✕", "Use 40 s Cache", "Traffic keeps flowing ✓"],
  },
] as const;

export function DiscoveryChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SD_CHOOSE.length - 1);
  const ch = SD_CHOOSE[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.chooseGrid} role="group" aria-label="Choose a service discovery scenario">
        {SD_CHOOSE.map((c, i) => (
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
              <Icon3D name={c.icon} size={30} medallion />
              <span className={s.chooseNum}>{c.num}</span>
            </div>
            <div className={s.chooseTitle}>{c.title}</div>
            <div className={s.chooseFit}>→ {c.bestFit}</div>
          </button>
        ))}
      </div>

      <div className={s.canvasCard}>
        {/* Case flow tracker */}
        <div className={s.journeyStrip}>
          <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#8b8176", marginRight: 2 }}>
            Winner:
          </span>
          {ch.chain.map((step, si) => (
            <span key={step} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span
                className={s.journeyChip}
                data-state={ch.id === "outage" && si === 0 ? "bad" : si === ch.chain.length - 1 ? "active" : "done"}
              >
                {step}
              </span>
              {si < ch.chain.length - 1 && <span className={s.journeyArrow} aria-hidden>→</span>}
            </span>
          ))}
        </div>

        {/* Custom animated 3D SVG for EACH case */}
        {ch.id === "static" && (
          <svg className={s.svg} viewBox="0 0 760 176" role="img" aria-label="Simple DNS lookup pointing to 3 stable internal servers">
            <defs>
              <path id="sd-ch-st-1" d="M 190 88 L 288 88" />
              <path id="sd-ch-st-2" d="M 472 88 L 548 88" />
            </defs>
            <use href="#sd-ch-st-1" stroke="#8f6216" strokeWidth="2.8" className={s.wireFlow} />
            <use href="#sd-ch-st-2" stroke="#3d6b26" strokeWidth="2.8" className={s.wireFlow} />
            <circle r="6" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.8s" repeatCount="indefinite"><mpath href="#sd-ch-st-1" /></animateMotion></circle>
            <circle r="6" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.6s" begin="-0.5s" repeatCount="indefinite"><mpath href="#sd-ch-st-2" /></animateMotion></circle>
            <SvgCard3D x={20} y={48} w={170} h={80} topFill="#dfebf9" lipFill="#a9c2e6" icon="caller" iconSize={38} title="Caller app" titleColor="#1e3568" titleSize={13} sub="reports.internal" subColor="#2f4f9a" subSize={10} />
            <SvgCard3D x={288} y={44} w={184} h={88} topFill="#fff3d6" lipFill="#e4be6c" icon="dns" iconSize={44} title="Plain DNS" titleColor="#6b4910" titleSize={13} sub="TTL: 30 s" subColor="#8f6216" subSize={10} extra="no registry needed!" />
            <SvgCard3D x={548} y={14} w={192} h={44} topFill="#e2f2d7" lipFill="#aacf94" icon="pod" iconSize={24} title="Report VM 1" titleColor="#244019" titleSize={11.5} sub="10.0.1.10" subSize={9} />
            <SvgCard3D x={548} y={66} w={192} h={44} topFill="#e2f2d7" lipFill="#aacf94" icon="pod" iconSize={24} title="Report VM 2" titleColor="#244019" titleSize={11.5} sub="10.0.1.11" subSize={9} />
            <SvgCard3D x={548} y={118} w={192} h={44} topFill="#e2f2d7" lipFill="#aacf94" icon="pod" iconSize={24} title="Report VM 3" titleColor="#244019" titleSize={11.5} sub="10.0.1.12" subSize={9} />
          </svg>
        )}

        {ch.id === "k8s" && (
          <svg className={s.svg} viewBox="0 0 760 176" role="img" aria-label="Server-side Kubernetes Service router forwarding to ready pods and skipping unready pod">
            <defs>
              <path id="sd-ch-k-in" d="M 190 88 L 280 88" />
              <path id="sd-ch-k-1" d="M 476 74 L 548 42" />
              <path id="sd-ch-k-2" d="M 476 92 L 548 92" />
              <path id="sd-ch-k-3" d="M 476 110 L 548 142" />
            </defs>
            <use href="#sd-ch-k-in" stroke="#2f4f9a" strokeWidth="3" className={s.wireFlow} />
            <use href="#sd-ch-k-1" stroke="#3d6b26" strokeWidth="2.8" className={s.wireFlow} />
            <use href="#sd-ch-k-2" stroke="#3d6b26" strokeWidth="2.8" className={s.wireFlow} />
            <use href="#sd-ch-k-3" stroke="#cdbfab" strokeWidth="2" strokeDasharray="4 4" />
            <circle r="6.2" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#sd-ch-k-in" /></animateMotion></circle>
            <circle r="5.8" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.4s" begin="-0.3s" repeatCount="indefinite"><mpath href="#sd-ch-k-1" /></animateMotion></circle>
            <circle r="5.8" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.4s" begin="-0.8s" repeatCount="indefinite"><mpath href="#sd-ch-k-2" /></animateMotion></circle>
            <SvgCard3D x={20} y={48} w={170} h={80} topFill="#dfebf9" lipFill="#a9c2e6" icon="caller" iconSize={38} title="Checkout" titleColor="#1e3568" titleSize={13} sub="payments:8080" subColor="#2f4f9a" subSize={10} extra="0 SDKs needed!" />
            <SvgCard3D x={280} y={44} w={196} h={88} topFill="#fee6cc" lipFill="#e4ae7c" icon="router" iconSize={44} title="K8s Service" titleColor="#7a3b0e" titleSize={13} sub="picks ready pods" subColor="#9a4f17" subSize={10} extra="auto-updated" />
            <SvgCard3D x={548} y={14} w={192} h={46} topFill="#e2f2d7" lipFill="#aacf94" icon="pod" iconSize={26} title="Pod A · Ready" titleColor="#244019" titleSize={11.5} sub="200 OK" subColor="#3d6b26" subSize={9.2} />
            <SvgCard3D x={548} y={68} w={192} h={46} topFill="#e2f2d7" lipFill="#aacf94" icon="pod" iconSize={26} title="Pod B · Ready" titleColor="#244019" titleSize={11.5} sub="200 OK" subColor="#3d6b26" subSize={9.2} />
            <SvgCard3D x={548} y={122} w={192} h={44} topFill="#fce0dc" lipFill="#e49e93" stroke="#a8402f" dashed dim icon="pod" iconSize={24} title="Pod C · Warming" titleColor="#7c271b" titleSize={11} sub="skipped (503)" subColor="#a8402f" subSize={9} />
          </svg>
        )}

        {ch.id === "multi" && (
          <svg className={s.svg} viewBox="0 0 760 176" role="img" aria-label="Client-side discovery: caller queries replicated Registry then connects directly to the nearest healthy pod">
            <defs>
              <path id="sd-ch-m-q" d="M 192 70 C 232 70, 238 44, 286 44" />
              <path id="sd-ch-m-d" d="M 192 108 L 538 118" />
            </defs>
            <use href="#sd-ch-m-q" fill="none" stroke="#8f6216" strokeWidth="2.4" className={s.wireFlow} />
            <use href="#sd-ch-m-d" fill="none" stroke="#3d6b26" strokeWidth="3.2" className={s.wireFlow} />
            <circle r="5.5" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#sd-ch-m-q" /></animateMotion></circle>
            <circle r="6.5" fill="#76c070" stroke="#2a2622" strokeWidth="1.5"><animateMotion dur="1.6s" begin="-0.4s" repeatCount="indefinite"><mpath href="#sd-ch-m-d" /></animateMotion></circle>
            <SvgCard3D x={20} y={48} w={172} h={84} topFill="#dfebf9" lipFill="#a9c2e6" icon="caller" iconSize={38} title="Caller SDK" titleColor="#1e3568" titleSize={13} sub="caches + picks" subColor="#2f4f9a" subSize={9.8} extra="0 proxy hop!" />
            <SvgCard3D x={286} y={14} w={194} h={74} topFill="#fff3d6" lipFill="#e4be6c" icon="registry" iconSize={40} title="Consul / etcd" titleColor="#6b4910" titleSize={12.8} sub="1. list live IPs" subColor="#8f6216" subSize={9.8} extra="multi-region" />
            <g transform="translate(370, 120)">
              <rect x="-78" y="-12" width="156" height="23" rx="11.5" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.6" />
              <text x="0" y="3.5" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">2. direct call (fastest ✓)</text>
            </g>
            <SvgCard3D x={538} y={84} w={202} h={70} topFill="#e2f2d7" lipFill="#aacf94" icon="pod" iconSize={38} title="Nearest Pod" titleColor="#244019" titleSize={12.8} sub="us-east · 4 ms" subColor="#3d6b26" subSize={10} />
          </svg>
        )}

        {ch.id === "outage" && (
          <svg className={s.svg} viewBox="0 0 760 184" role="img" aria-label="Registry outage fallback: Registry is unreachable, so Checkout serves safely from its 40-second cached list">
            <defs>
              <path id="sd-ch-o-r" d="M 192 78 C 232 78, 238 48, 286 48" />
              <path id="sd-ch-o-c" d="M 192 122 L 538 122" />
            </defs>
            <use href="#sd-ch-o-r" fill="none" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 4" />
            <use href="#sd-ch-o-c" fill="none" stroke="#3d6b26" strokeWidth="3.2" className={s.wireFlow} />
            <circle r="6.4" fill="#76c070" stroke="#2a2622" strokeWidth="1.5"><animateMotion dur="1.5s" repeatCount="indefinite"><mpath href="#sd-ch-o-c" /></animateMotion></circle>
            <SvgCard3D x={20} y={56} w={172} h={92} topFill="#dfebf9" lipFill="#a9c2e6" icon="caller" iconSize={38} title="Checkout" titleColor="#1e3568" titleSize={13} sub="Local Cache ✓" subColor="#3d6b26" subSize={10} extra="40 s old list" />
            <SvgCard3D x={286} y={14} w={194} h={72} topFill="#fce0dc" lipFill="#e49e93" stroke="#a8402f" dashed dim icon="registry" iconSize={38} title="Registry DOWN" titleColor="#7c271b" titleSize={12.4} sub="timeout (2 min)" subColor="#a8402f" subSize={9.6} />
            <g transform="translate(370, 122)">
              <rect x="-88" y="-12" width="176" height="24" rx="12" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.8" />
              <text x="0" y="4" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">keeps calling cached IPs ✓</text>
            </g>
            <SvgCard3D x={538} y={48} w={202} h={58} topFill="#e2f2d7" lipFill="#aacf94" icon="pod" iconSize={32} title="Pod A (.4)" titleColor="#244019" titleSize={12.2} sub="still healthy ✓" subColor="#3d6b26" subSize={9.6} />
            <SvgCard3D x={538} y={118} w={202} h={58} topFill="#e2f2d7" lipFill="#aacf94" icon="pod" iconSize={32} title="Pod B (.9)" titleColor="#244019" titleSize={12.2} sub="still healthy ✓" subColor="#3d6b26" subSize={9.6} />
          </svg>
        )}

        <div className={s.chooseVerdict}>
          <div className={s.verdictBox} data-tone="good">
            <small>Why pick {ch.bestFit}?</small>
            {ch.plainWhy}
          </div>
          <div className={s.verdictBox} data-tone="warn">
            <small>When to switch later</small>
            {ch.switchWhen}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 5. BESPOKE INTERACTIVE WHITEBOARD INTERVIEW ANSWER SCENE (Step 6) ---------- */

type WbMode = "full" | "stale" | "probes" | "db" | "outage";

const WB_MODES: { id: WbMode; label: string; tone?: "bad" | "warn"; say: string }[] = [
  {
    id: "full",
    label: "Full flow (①→④)",
    say: "Start on the left: “Checkout calls one stable name (payments). Pods register & beat into Registry (①), router gets only ready pods (②–③), and Kubelet skips warming Pod C (④).”",
  },
  {
    id: "stale",
    label: "Q1 · Stale window",
    tone: "warn",
    say: "Point at Pod B → Registry: “If Pod B crashes silently, Registry still lists it until the 15 s TTL hits 0. So Checkout uses short timeouts and retries on healthy Pod A!”",
  },
  {
    id: "probes",
    label: "Q2 · /livez vs /readyz",
    tone: "warn",
    say: "Point at Kubelet → Pod C: “/livez asks ‘are you stuck?’ (fail = restart). /readyz asks ‘ready for users?’ (fail = pause traffic while warming cache, do NOT restart!).”",
  },
  {
    id: "db",
    label: "Q3 · DB in /livez?",
    tone: "bad",
    say: "Point at the red cut line above Postgres: “NEVER check Postgres inside /livez! One 8 s DB hiccup would fail every pod together and restart the entire fleet at once.”",
  },
  {
    id: "outage",
    label: "Q4 · Registry down!",
    tone: "warn",
    say: "Point at the green bypass arrow: “If Registry disappears for 2 minutes, Checkout keeps calling healthy Pods A & B from its 40 s local cache — zero outage!”",
  },
];

const SD_STORY = [
  { step: "1", badge: "Step 1 · Problem", title: "IPs keep changing", body: "In the cloud, servers restart with new IP addresses. Hardcoding them breaks your app fast." },
  { step: "2", badge: "Step 2 · Phonebook", title: "Call by NAME, not IP", body: "Every pod registers in Registry and sends heartbeats. Callers just ask for payments." },
  { step: "3", badge: "Step 3 · Stay safe", title: "Probes + Local cache", body: "Liveness restarts stuck apps; Readiness holds traffic. Cache keeps traffic flowing if Registry blips!" },
] as const;

const SD_PITCH =
  "Think of service discovery like your phone's contacts list. In the cloud, pods restart with new IP addresses every day, so services never memorize raw IPs—they call a stable name like 'payments'. Each pod signs into a Registry and taps a heartbeat every 5 seconds to prove it's alive. If a pod crashes silently, there's a short stale window until its TTL expires, which callers survive using timeouts and retries. In Kubernetes, I pick server-side discovery so callers stay simple. For health checks, /livez restarts a frozen app, /readyz just pauses traffic while warming up—and I never check the database inside /livez, or one small DB hiccup could restart the entire fleet!";

const SD_FOLLOWUPS: { mode: WbMode; tag: string; q: string; a: string }[] = [
  {
    mode: "stale",
    tag: "Q1 · Stale window",
    q: "If a pod crashes right now, does the Registry know immediately?",
    a: "Not right away! A crashed pod can't say goodbye, so it stays listed until its TTL timer runs out (15 s). Callers absorb that with short timeouts and retry on Pod A.",
  },
  {
    mode: "probes",
    tag: "Q2 · Health checks",
    q: "How would you explain /livez vs /readyz to a beginner?",
    a: "Liveness (/livez) asks 'Are you completely frozen?' — fail = restart. Readiness (/readyz) asks 'Can you take guests now?' — fail = pause traffic while warming up or draining.",
  },
  {
    mode: "db",
    tag: "Q3 · Big trap",
    q: "Should /livez run SELECT 1 on Postgres?",
    a: "No! If Postgres pauses for 8 seconds, EVERY pod fails /livez together and Kubernetes restarts your entire fleet at once — turning a tiny blip into a huge outage.",
  },
  {
    mode: "outage",
    tag: "Q4 · Backup plan",
    q: "What if the Service Registry itself goes down?",
    a: "Run multiple copies of the Registry (Raft quorum), AND have callers keep using their last saved list of healthy IPs (local cache) until the Registry recovers.",
  },
];

export function DiscoveryInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  // 1-to-1 sync with Step 6 right-panel moments: 0 = Full flow, 1..4 = Q1..Q4!
  const modeIdx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), WB_MODES.length - 1);
  const mode: WbMode = WB_MODES[modeIdx].id;
  const modeMeta = WB_MODES[modeIdx];

  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(SD_PITCH);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const selectMode = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const selectQa = (qi: number) => {
    // Q1..Q4 map to whiteboard/moment indices 1..4
    selectMode(qi + 1);
  };

  const isFull = mode === "full";
  const isStale = mode === "stale";
  const isProbes = mode === "probes";
  const isDb = mode === "db";
  const isOutage = mode === "outage";

  return (
    <div className={s.wrap}>
      {/* 1. Open Isometric Interactive Whiteboard Diagram (highlights every Q&A right inside the drawing!) */}
      <div className={s.openStage}>
        <div className={s.stageTopRow} style={{ alignItems: "center" }}>
          <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase", color: "#6f665c" }}>
            Interview Whiteboard — click a question to spotlight it
          </span>
          <div className={s.wbTabs} role="group" aria-label="Spotlight interview scenario on whiteboard">
            {WB_MODES.map((m, mi) => (
              <button
                key={m.id}
                type="button"
                className={s.wbTab}
                data-tone={m.tone}
                aria-pressed={mode === m.id}
                onClick={() => selectMode(mi)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <svg
          className={s.svg}
          viewBox="0 0 760 340"
          role="img"
          aria-label="Full end-to-end interactive interview whiteboard for Service Discovery linking Checkout, payments Service, Registry, Kubelet, Postgres DB, and Pods A, B, and C"
        >
          <defs>
            <path id="wb-c-svc" d="M 152 146 L 238 146" />
            <path id="wb-reg-svc" d="M 358 84 C 318 96, 304 108, 294 118" />
            <path id="wb-svc-a" d="M 350 132 C 420 104, 468 74, 540 58" />
            <path id="wb-svc-b" d="M 352 150 L 540 150" />
            <path id="wb-svc-c" d="M 350 166 C 420 198, 468 226, 540 242" />
            <path id="wb-a-reg" d="M 540 48 C 482 44, 456 50, 412 56" />
            <path id="wb-b-reg" d="M 540 138 C 482 114, 452 84, 410 72" />
            <path id="wb-k-c" d="M 416 250 L 540 254" />
            <path id="wb-retry-a" d="M 148 122 C 254 14, 428 14, 542 42" />
            <path id="wb-cache-ab" d="M 148 176 C 244 218, 418 214, 542 162" />
          </defs>

          {/* Subtle isometric floor guide */}
          <path d="M 46 156 L 380 18 L 714 156 L 380 302 Z" fill="rgba(247,245,240,0.6)" stroke="#e6dfd3" strokeWidth="1.2" strokeDasharray="4 6" />

          {/* Wires: dimmed subtly when another Q&A scenario is spotlighted */}
          <use href="#wb-c-svc" stroke={isOutage ? "#cdbfab" : "#2f4f9a"} strokeWidth={isFull ? 2.8 : 2} opacity={isFull || isStale ? 1 : 0.35} className={isFull || isStale ? s.wireFlow : undefined} />
          <use href="#wb-reg-svc" fill="none" stroke={isOutage ? "#a8402f" : "#8f6216"} strokeWidth="2.2" opacity={isFull || isStale ? 1 : 0.25} className={isFull ? s.wireFlow : undefined} strokeDasharray={isOutage ? "4 5" : undefined} />
          <use href="#wb-svc-a" fill="none" stroke="#3d6b26" strokeWidth={isFull || isStale ? 2.8 : 2} opacity={isFull || isStale ? 1 : 0.3} className={isFull || isStale ? s.wireFlow : undefined} />
          <use href="#wb-svc-b" stroke={isStale ? "#a8402f" : "#3d6b26"} strokeWidth={isStale ? 3 : 2.5} opacity={isFull || isStale ? 1 : 0.28} className={isFull || isStale ? s.wireFlow : undefined} />
          <use href="#wb-svc-c" fill="none" stroke="#cdbfab" strokeWidth="2" strokeDasharray="4 5" opacity={isFull || isProbes ? 1 : 0.25} />
          <use href="#wb-a-reg" fill="none" stroke="#c9b27a" strokeWidth="1.9" opacity={isFull || isStale ? 1 : 0.22} className={isFull ? s.wireFlow : undefined} />
          <use href="#wb-b-reg" fill="none" stroke={isStale ? "#a8402f" : "#8f6216"} strokeWidth={isStale ? 2.6 : 2} strokeDasharray={isStale ? "4 5" : undefined} opacity={isFull || isStale ? 1 : 0.25} className={isFull ? s.wireFlow : undefined} />
          <use href="#wb-k-c" stroke={isProbes ? "#b7852b" : "#8f6216"} strokeWidth={isProbes ? 3.2 : 2.2} opacity={isFull || isProbes ? 1 : 0.28} className={isFull || isProbes ? s.wireFlow : undefined} />

          {/* Special Q1 retry arc + Q4 cache bypass arc */}
          {isStale && <use href="#wb-retry-a" fill="none" stroke="#3d6b26" strokeWidth="3" className={s.wireFlow} />}
          {isOutage && <use href="#wb-cache-ab" fill="none" stroke="#3d6b26" strokeWidth="3.4" className={s.wireFlow} />}

          {/* Animated packet dots */}
          {isFull && (
            <>
              <circle r="5.6" fill="#5c86d6" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#wb-c-svc" /></animateMotion></circle>
              <circle r="5.4" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.6s" begin="-0.3s" repeatCount="indefinite"><mpath href="#wb-svc-a" /></animateMotion></circle>
              <circle r="5.4" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.6s" begin="-0.9s" repeatCount="indefinite"><mpath href="#wb-svc-b" /></animateMotion></circle>
              <circle r="5" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.3"><animateMotion dur="2s" begin="-0.6s" repeatCount="indefinite"><mpath href="#wb-b-reg" /></animateMotion></circle>
              <circle r="5" fill="#f3d48a" stroke="#6b4910" strokeWidth="1.3"><animateMotion dur="1.6s" begin="-0.4s" repeatCount="indefinite"><mpath href="#wb-k-c" /></animateMotion></circle>
            </>
          )}
          {isStale && (
            <>
              <circle r="6.5" fill="#e87a6a" stroke="#7c271b" strokeWidth="1.5"><animateMotion dur="1.4s" repeatCount="indefinite" keyPoints="0;0.82;0.82" keyTimes="0;0.72;1" calcMode="linear"><mpath href="#wb-svc-b" /></animateMotion></circle>
              <circle r="6" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.8s" begin="-0.5s" repeatCount="indefinite"><mpath href="#wb-retry-a" /></animateMotion></circle>
            </>
          )}
          {isProbes && (
            <>
              <circle r="6" fill="#76c070" stroke="#2a2622" strokeWidth="1.4"><animateMotion dur="1.5s" repeatCount="indefinite"><mpath href="#wb-k-c" /></animateMotion></circle>
              <circle r="5.6" fill="#f3d48a" stroke="#6b4910" strokeWidth="1.4"><animateMotion dur="1.5s" begin="-0.75s" repeatCount="indefinite"><mpath href="#wb-k-c" /></animateMotion></circle>
            </>
          )}
          {isOutage && (
            <circle r="6.5" fill="#76c070" stroke="#2a2622" strokeWidth="1.5"><animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#wb-cache-ab" /></animateMotion></circle>
          )}

          {/* Q3 Cut barrier between Kubelet and Postgres DB */}
          <g opacity={isDb ? 1 : 0.45}>
            <line x1="254" y1="254" x2="314" y2="254" stroke={isDb ? "#a8402f" : "#b8ab9a"} strokeWidth={isDb ? 2.6 : 1.6} strokeDasharray="5 4" />
            <rect x="216" y="236" width="106" height="22" rx="11" fill={isDb ? "#f3c9c2" : "#faf9f6"} stroke={isDb ? "#a8402f" : "#cdbfab"} strokeWidth="1.5" />
            <text x="269" y="250.5" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={isDb ? "#7c271b" : "#6f665c"}>
              {isDb ? "✂ NO DB in /livez!" : "✂ separate"}
            </text>
          </g>

          {/* Nodes (with real 3D clay icons!) */}
          <SvgCard3D x={22} y={114} w={132} h={64} topFill="#dfebf9" lipFill="#a9c2e6" icon="caller" iconSize={30} title="Checkout" titleColor="#1e3568" titleSize={11.8} sub={isOutage ? "40 s cache ✓" : "calls name"} subColor={isOutage ? "#3d6b26" : "#2f4f9a"} subSize={9.2} dim={isDb || isProbes} />
          <SvgCard3D x={238} y={114} w={122} h={64} topFill="#fee6cc" lipFill="#e4ae7c" icon="router" iconSize={28} title="Svc Router" titleColor="#7a3b0e" titleSize={11} sub="payments:8080" subColor="#9a4f17" subSize={8.8} dim={isDb || isOutage || isProbes} />
          <SvgCard3D x={306} y={24} w={138} h={62} topFill={isOutage ? "#fce0dc" : "#fff3d6"} lipFill={isOutage ? "#e49e93" : "#e4be6c"} stroke={isOutage ? "#a8402f" : "#2a2622"} dashed={isOutage} icon="registry" iconSize={30} title={isOutage ? "Registry ✕" : "Registry"} titleColor={isOutage ? "#7c271b" : "#6b4910"} titleSize={11.4} sub={isStale ? "lists B (15s TTL)" : isOutage ? "DOWN (2 min)" : "beats + TTL"} subColor={isOutage || isStale ? "#a8402f" : "#8f6216"} subSize={8.8} dim={isDb || isProbes} />

          {/* Bottom row: Postgres DB (Q3) + Kubelet (Q2) */}
          <SvgCard3D x={88} y={228} w={134} h={62} topFill={isDb ? "#fce0dc" : "#f2eaf9"} lipFill={isDb ? "#e49e93" : "#c3afe4"} stroke={isDb ? "#a8402f" : "#2a2622"} icon="database" iconSize={30} title="Postgres DB" titleColor={isDb ? "#7c271b" : "#2a2622"} titleSize={11.2} sub={isDb ? "8 s failover!" : "app data only"} subColor={isDb ? "#a8402f" : "#5b3b96"} subSize={8.8} dim={isStale || isOutage} />
          <SvgCard3D x={312} y={228} w={122} h={62} topFill="#fff3d6" lipFill="#e4be6c" stroke={isProbes || isDb ? "#3d6b26" : "#2a2622"} icon="kubelet" iconSize={30} title="Kubelet" titleColor="#6b4910" titleSize={11.4} sub={isDb ? "local ping ✓" : "/livez · /readyz"} subColor={isDb ? "#3d6b26" : "#8f6216"} subSize={8.8} dim={isStale || isOutage} />

          {/* Right column: Pods A, B, C */}
          <SvgCard3D x={540} y={24} w={196} h={62} topFill="#e2f2d7" lipFill="#aacf94" icon="pod" iconSize={32} title="Pod A · .4" titleColor="#244019" titleSize={12} sub={isDb ? "survives blip ✓" : "/readyz 200 ✓"} subColor="#3d6b26" subSize={9.4} dim={isProbes} />
          <SvgCard3D x={540} y={118} w={196} h={64} topFill={isStale ? "#fce0dc" : "#e2f2d7"} lipFill={isStale ? "#e49e93" : "#aacf94"} stroke={isStale ? "#a8402f" : "#2a2622"} icon="pod" iconSize={32} title="Pod B · .9" titleColor={isStale ? "#7c271b" : "#244019"} titleSize={12} sub={isStale ? "✕ silent crash!" : isDb ? "survives blip ✓" : "/readyz 200 ✓"} subColor={isStale ? "#a8402f" : "#3d6b26"} subSize={9.4} dim={isProbes} />
          <SvgCard3D x={540} y={214} w={196} h={66} topFill={isProbes ? "#fffaf0" : "#f2efe9"} lipFill={isProbes ? "#e4be6c" : "#d8d1c6"} stroke={isProbes ? "#b7852b" : "#b8ab9a"} dashed={!isProbes} icon="pod" iconSize={32} title="Pod C (warming)" titleColor="#6b4910" titleSize={11.8} sub={isProbes ? "/livez 200 · /readyz 503" : "skipped (503)"} subColor="#8f6216" subSize={9} dim={isStale || isOutage} />

          {/* Numbered whiteboard step badges (Full flow) OR spotlight pills (Q1–Q4) */}
          {isFull && (
            <>
              <g transform="translate(468, 92)"><circle r="11" fill="#cfe5b8" stroke="#2a2622" strokeWidth="1.6" /><text y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">1</text></g>
              <g transform="translate(306, 98)"><circle r="11" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.6" /><text y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">2</text></g>
              <g transform="translate(196, 134)"><circle r="11" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.6" /><text y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">3</text></g>
              <g transform="translate(476, 238)"><circle r="11" fill="#fee6cc" stroke="#2a2622" strokeWidth="1.6" /><text y="3.8" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7a3b0e">4</text></g>
            </>
          )}
          {isStale && (
            <>
              <g transform="translate(220, 22)"><rect x="-78" y="-11" width="156" height="22" rx="11" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.6" /><text y="3.5" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">timeout + retry → Pod A ✓</text></g>
              <g transform="translate(476, 96)"><rect x="-54" y="-11" width="108" height="21" rx="10.5" fill="#f3c9c2" stroke="#a8402f" strokeWidth="1.5" /><text y="3.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#7c271b">✕ no beat (2/3)</text></g>
            </>
          )}
          {isProbes && (
            <g transform="translate(478, 224)"><rect x="-62" y="-11" width="124" height="22" rx="11" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.5" /><text y="3.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">keep alive · hold traffic</text></g>
          )}
          {isDb && (
            <g transform="translate(380, 308)"><rect x="-132" y="-11" width="264" height="22" rx="11" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.6" /><text y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">✓ Local /livez saves all 40 pods during DB blip</text></g>
          )}
          {isOutage && (
            <g transform="translate(352, 200)"><rect x="-102" y="-11" width="204" height="22" rx="11" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="1.6" /><text y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">local 40 s cache bypasses Registry ✓</text></g>
          )}

          {/* Dynamic anchor: ALWAYS points straight to the exact component explained in the right panel! */}
          {isFull && <rect data-point-now="" x="638" y="20" width="2" height="2" fill="transparent" />}
          {isStale && <rect data-point-now="" x="738" y="150" width="2" height="2" fill="transparent" />}
          {isProbes && <rect data-point-now="" x="738" y="247" width="2" height="2" fill="transparent" />}
          {isDb && <rect data-point-now="" x="155" y="298" width="2" height="2" fill="transparent" />}
          {isOutage && <rect data-point-now="" x="375" y="20" width="2" height="2" fill="transparent" />}
        </svg>

        <div className={s.wbSayBar} data-tone={modeMeta.tone}>
          <b>Say while pointing:</b> {modeMeta.say}
        </div>
      </div>

      {/* 2. Interactive 4 Q&A cards — clicking ANY card ALSO spotlights it on the whiteboard above! */}
      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase", color: "#6f665c", marginTop: 2 }}>
        Tap any interview question to see the answer &amp; highlight it on the whiteboard
      </div>
      <div className={s.qaGrid}>
        {SD_FOLLOWUPS.map((f, i) => {
          const isActive = mode === f.mode;
          const isRevealed = isActive || i + 1 <= modeIdx;
          return (
            <button
              key={f.q}
              type="button"
              className={s.qaCard}
              data-active={isActive}
              onClick={() => selectQa(i)}
            >
              <span className={s.qaTag}>{f.tag}</span>
              <span className={s.qaQ}>{f.q}</span>
              {isRevealed ? <span className={s.qaA}>{f.a}</span> : <span className={s.qaHint}>Tap to reveal &amp; spotlight diagram</span>}
            </button>
          );
        })}
      </div>

      {/* 3. Speakable 30-second plain-English answer */}
      <div className={s.intPitch}>
        <div className={s.intPitchHead}>
          <span className={s.intPitchLabel}>Say this out loud in 30 seconds (fresher-friendly)</span>
          <button type="button" className={s.copyBtn} onClick={handleCopy}>
            {copied ? "Copied!" : "Copy answer"}
          </button>
        </div>
        <p className={s.intPitchText}>“{SD_PITCH}”</p>
        <div className={s.kwRow}>
          {["name, not IP", "heartbeat & TTL", "stale window", "client vs server vs DNS", "/livez vs /readyz", "cached fallback"].map((kw) => (
            <span key={kw} className={s.kwPill}>{kw}</span>
          ))}
        </div>
      </div>

      {/* 4. Compact 3-step story framework */}
      <div className={s.storyGrid}>
        {SD_STORY.map((st) => (
          <div key={st.step} className={s.storyCard} data-step={st.step}>
            <span className={s.storyBadge}>{st.badge}</span>
            <b>{st.title}</b>
            <span>{st.body}</span>
          </div>
        ))}
      </div>

      {/* 5. Say this vs Avoid this */}
      <div className={s.signalGrid}>
        <div className={`${s.signalBox} ${s.signalGood}`}>
          <h4>Say this (easy wins)</h4>
          <ul>
            <li>“Discovery finds live IPs; Load Balancing picks which one gets my request.”</li>
            <li>“/livez restarts frozen apps; /readyz just holds traffic while warming up.”</li>
            <li>“Callers keep a cached list of healthy IPs so a Registry blip doesn’t stop checkout.”</li>
          </ul>
        </div>
        <div className={`${s.signalBox} ${s.signalBad}`}>
          <h4>Avoid this (common traps)</h4>
          <ul>
            <li>Checking Postgres inside /livez (one DB blip restarts all 40 pods together!).</li>
            <li>Assuming DNS updates instantly (OS/JVM caches ignore changes until TTL ends).</li>
            <li>Letting every request fail hard the second the Registry drops for a minute.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
