"use client";

/*
 * Bespoke white-stage visual scenes for Client–Server & the Request Lifecycle:
 *   1. CsPillarsScene   (Step 1, moments: 2) — Client vs Server side by side + dynamic At a glance 4-pointer card
 *   2. CsLifecycleScene (Step 2, moments: 6) — 6-phase request lifecycle (URL → DNS → TCP/TLS → HTTP → Server/DB → Render)
 *   3. CsLatencyScene   (Step 3, moments: 4) — Where time goes waterfall (95 ms, 485 ms, 165 ms, 86 ms)
 *   4. CsThinThickScene (Step 4, moments: 4) — Thin vs Thick client (SSR vs CSR) & Pull vs Push (Polling vs SSE/WebSocket)
 *   5. CsChooseScene    (Step 5, moments: 4) — 4 real-world apps + animated winning pattern
 *   6. CsInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./ClientServerScene.module.css";

/* ============================================================================
 * 1. STEP 1 — CLIENT vs SERVER OVERVIEW (moments: 2)
 * ========================================================================== */

const CS_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Client",
    icon: "/icons/client-server/client-laptop.jpg",
    badge: "1 of 2",
    meta: "Your browser or mobile app — asks for data, paints pixels, and handles clicks locally",
    heading: "Client (Browser / Mobile App) — At a glance",
    tag: "Asks & Displays · Untrusted",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A restaurant diner reading the menu and placing an order — you see the food and press buttons, but you never walk into the kitchen.",
      },
      {
        label: "Main job",
        text: "Sends HTTP (Hypertext Transfer Protocol) requests, draws HTML (Hypertext Markup Language) + CSS (Cascading Style Sheets), and runs instant UI (User Interface) clicks.",
      },
      {
        label: "What lives here",
        text: "Dropdowns, animations, form-format hints, and temporary display state — anything that makes the screen feel fast.",
      },
      {
        label: "Trust rule",
        text: "Never trust the client! Anyone can open browser DevTools and edit prices, buttons, or requests before they leave the laptop.",
      },
    ],
    pro: "Handling visual interactions (menus, sorting rows already on screen, animations) locally gives zero network wait.",
    con: "Never store secret API (Application Programming Interface) keys, passwords, or final checkout price math on the client.",
  },
  {
    id: "server" as const,
    title: "2 · Server",
    icon: "/icons/client-server/server-desk.jpg",
    badge: "2 of 2",
    meta: "The remote computer you control — enforces permissions, protects secrets, and talks to the DB (Database)",
    heading: "Server (Backend Machine) — At a glance",
    tag: "Decides & Protects · Trusted",
    pointers: [
      {
        label: "Everyday analogy",
        text: "The restaurant kitchen and cashier — checks your order, verifies prices, cooks from shared ingredients, and hands back the finished dish.",
      },
      {
        label: "Main job",
        text: "Receives requests, verifies who the user is, runs business rules, reads or writes the DB (Database), and returns a clean response.",
      },
      {
        label: "What lives here",
        text: "Shared user data, checkout totals, permission checks, payment secret keys, and DB (Database) credentials.",
      },
      {
        label: "Trust rule",
        text: "The server is the single source of truth. Even if the client checks an email or price first, the server always checks again.",
      },
    ],
    pro: "One controlled place to enforce security, share live data across millions of users, and keep secrets locked away.",
    con: "Every trip across the internet to the server adds network round-trip latency, so avoid unnecessary back-and-forth calls.",
  },
] as const;

export function CsPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CS_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = CS_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Separate what belongs on the Client (your browser or phone) from what must stay on the Server (rules, secrets, and the DB — Database).
        </span>
      </div>

      <div className={s.grid2}>
        {CS_PILLARS.map((item, i) => {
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
                <span className={s.shapeBadge} data-tone={item.id}>{item.badge}</span>
              </div>
              <img src={item.icon} alt={item.title} className={s.clayIcon} />
              <span className={s.shapeMeta}>{item.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={current.heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{current.heading}</span>
          <span className={s.detailPill} data-tone={current.id}>{current.tag}</span>
        </div>

        <div className={s.miniSvgFrame}>
          {idx === 0 ? (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level Client diagram showing Browser sending an HTTP request to Server and drawing the returned page locally">
              {/* Wires */}
              <path d="M 186 44 L 392 44" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 392 78 L 186 78" stroke="#244019" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />
              {/* Animated dots BEFORE pills */}
              <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 186 44 L 392 44" />
              </circle>
              <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 392 78 L 186 78" />
              </circle>

              {/* Wire labels */}
              <rect x="234" y="29" width="110" height="22" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
              <text x="289" y="43" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#1e3568">HTTP Request →</text>

              <rect x="234" y="67" width="110" height="22" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
              <text x="289" y="81" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">← HTML + Data</text>

              {/* Client Box (Highlighted) */}
              <rect x="16" y="16" width="170" height="86" rx="13" fill="#dfebf9" stroke="#2a2622" strokeWidth="2.2" />
              <image href="/icons/client-server/client-laptop.jpg" x="24" y="31" width="52" height="52" style={{ mixBlendMode: "multiply" }} />
              <text x="82" y="48" fontSize="11.8" fontWeight="800" fill="#1e3568">Client</text>
              <text x="82" y="64" fontSize="9.1" fontWeight="700" fill="#4f473f">Asks + Draws UI</text>
              <text x="82" y="80" fontSize="8.8" fontWeight="700" fill="#a8402f">Editable by user</text>

              {/* Server Box */}
              <rect x="392" y="16" width="134" height="86" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="459" y="52" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">Web Server</text>
              <text x="459" y="70" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Answers safely</text>

              {/* Local UI perks box */}
              <rect x="542" y="16" width="122" height="86" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="603" y="42" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">Client Jobs</text>
              <text x="603" y="59" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">• Menus &amp; clicks</text>
              <text x="603" y="75" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">• Sort 20 rows</text>
              <text x="603" y="90" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">• Charts &amp; UI</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level Server diagram showing Server checking auth and prices and talking exclusively to Cache and Database">
              {/* Wires */}
              <path d="M 150 59 L 222 59" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 432 42 L 502 34" stroke="#7b2541" strokeWidth="2" fill="none" />
              <path d="M 432 76 L 502 84" stroke="#4f3285" strokeWidth="2" fill="none" />
              {/* Animated dots BEFORE boxes */}
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 150 59 L 222 59" />
              </circle>
              <circle r="3.6" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 432 42 L 502 34" />
              </circle>
              <circle r="3.6" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 432 76 L 502 84" />
              </circle>

              {/* Client Box */}
              <rect x="16" y="24" width="134" height="70" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
              <text x="83" y="54" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Client</text>
              <text x="83" y="72" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Never touches DB</text>

              {/* Server Box (Highlighted) */}
              <rect x="222" y="14" width="210" height="90" rx="14" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2.2" />
              <image href="/icons/client-server/server-desk.jpg" x="230" y="30" width="54" height="54" style={{ mixBlendMode: "multiply" }} />
              <text x="290" y="45" fontSize="11.8" fontWeight="800" fill="#244019">Trusted Server</text>
              <text x="290" y="62" fontSize="9" fontWeight="700" fill="#244019">• Auth &amp; Permissions</text>
              <text x="290" y="76" fontSize="9" fontWeight="700" fill="#244019">• Checkout Prices</text>
              <text x="290" y="90" fontSize="9" fontWeight="700" fill="#244019">• Secret API Keys</text>

              {/* Cache */}
              <rect x="502" y="12" width="162" height="42" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
              <text x="583" y="31" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7b2541">Cache (Redis · ~1 ms)</text>
              <text x="583" y="45" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#5b534a">Fast in-memory answers</text>

              {/* DB */}
              <rect x="502" y="64" width="162" height="42" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="583" y="83" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#4f3285">Database (~10 ms)</text>
              <text x="583" y="97" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#5b534a">Permanent shared data</text>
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
 * 2. STEP 2 — REQUEST LIFECYCLE (moments: 6)
 * ========================================================================== */

const LIFECYCLE_STEPS = [
  {
    pill: "1 · Type URL",
    state: "Parse web address",
    tone: "info" as const,
    wireLabel: "https://shop.com/orders",
    note: "You type a URL (Uniform Resource Locator) like https://shop.com/orders. The browser splits it into protocol (HTTPS — Hypertext Transfer Protocol Secure), domain name (shop.com), and path (/orders) before touching the network.",
    anchor: { x: 115, y: 22 },
  },
  {
    pill: "2 · Find IP",
    state: "DNS lookup · 0–20 ms",
    tone: "warn" as const,
    wireLabel: "shop.com → 93.184.216.34",
    note: "Computers dial numbers, not names. DNS (Domain Name System) acts like the internet's phonebook, translating shop.com into an IP (Internet Protocol) address such as 93.184.216.34 — usually cached locally in 0–20 ms (milliseconds).",
    anchor: { x: 340, y: 22 },
  },
  {
    pill: "3 · Connect",
    state: "TCP + TLS · 2 round trips",
    tone: "warn" as const,
    wireLabel: "TCP (SYN/ACK) + TLS 1.3 Keys",
    note: "Before sending any page data, the browser opens a reliable pipe via a TCP (Transmission Control Protocol) 3-way handshake (1 round trip) and locks it with encryption keys via TLS (Transport Layer Security) 1.3 (1 more round trip).",
    anchor: { x: 565, y: 22 },
  },
  {
    pill: "4 · Send Request",
    state: "HTTP GET /orders",
    tone: "info" as const,
    wireLabel: "GET /orders + Headers + Cookies",
    note: "Only now does the browser send the HTTP (Hypertext Transfer Protocol) request: method (GET), path (/orders), headers, and login cookies travel through the encrypted pipe to the server.",
    anchor: { x: 565, y: 240 },
  },
  {
    pill: "5 · Build Reply",
    state: "App (~5 ms) + DB (~10 ms)",
    tone: "db" as const,
    wireLabel: "Auth → Cache/DB → 200 OK",
    note: "Inside the server (~5 ms) and DB (Database, ~10 ms): the backend parses the request, verifies permissions, fetches orders from a cache or database, and packs a status code (200 OK) plus HTML (Hypertext Markup Language).",
    anchor: { x: 340, y: 240 },
  },
  {
    pill: "6 · Draw Page",
    state: "Render + fetch assets",
    tone: "ok" as const,
    wireLabel: "Paint HTML · Fetch CSS, JS, Images",
    note: "The browser receives 200 OK, paints the HTML (Hypertext Markup Language) onto your screen, and fetches extra CSS (Cascading Style Sheets), JS (JavaScript), and images — often from a nearby CDN (Content Delivery Network).",
    anchor: { x: 115, y: 240 },
  },
] as const;

export function CsLifecycleScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [viewMode, setViewMode] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LIFECYCLE_STEPS.length - 1);
  const cur = LIFECYCLE_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const activePath =
    idx === 0
      ? "M 212 61 L 243 61"
      : idx === 1
        ? "M 212 61 L 243 61"
        : idx === 2
          ? "M 437 61 L 468 61"
          : idx === 3
            ? "M 565 100 L 565 158"
            : idx === 4
              ? "M 468 199 L 437 199"
              : "M 243 199 L 212 199";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Trace every hop of one web request in order: URL (Uniform Resource Locator) → DNS (Domain Name System) → TCP (Transmission Control Protocol) + TLS (Transport Layer Security) → HTTP (Hypertext Transfer Protocol) → Server + DB (Database) → Draw Page.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Request Lifecycle · Step {idx + 1} of 6</span>
            <span className={s.stageBadge} data-tone={cur.tone === "ok" ? "server" : cur.tone === "info" ? "client" : cur.tone}>
              {cur.state}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "step"} onClick={() => setViewMode("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "all"} onClick={() => setViewMode("all")}>
              See all steps
            </button>
          </div>
        </div>

        {viewMode === "step" ? (
          <svg
            className={s.svg}
            viewBox="0 0 680 264"
            role="img"
            aria-label={`Request lifecycle diagram highlighting phase ${idx + 1}: ${cur.pill}`}
          >
            {/* Zero-overlap PanelLink anchor: top row on top rim (y=22), bottom row on bottom rim (y=240) */}
            <rect x={cur.anchor.x} y={cur.anchor.y} width="2" height="2" fill="none" data-point-now="" />

            {/* Connecting snake wires */}
            <path d="M 212 61 L 243 61" stroke={idx >= 1 ? "#2a2622" : "#d6cfc4"} strokeWidth={idx === 1 ? "2.5" : "1.8"} fill="none" />
            <path d="M 437 61 L 468 61" stroke={idx >= 2 ? "#2a2622" : "#d6cfc4"} strokeWidth={idx === 2 ? "2.5" : "1.8"} fill="none" />
            <path d="M 565 100 L 565 158" stroke={idx >= 3 ? "#1e3568" : "#d6cfc4"} strokeWidth={idx === 3 ? "2.5" : "1.8"} fill="none" />
            <path d="M 468 199 L 437 199" stroke={idx >= 4 ? "#4f3285" : "#d6cfc4"} strokeWidth={idx === 4 ? "2.5" : "1.8"} fill="none" />
            <path d="M 243 199 L 212 199" stroke={idx >= 5 ? "#244019" : "#d6cfc4"} strokeWidth={idx === 5 ? "2.5" : "1.8"} fill="none" />

            {/* Animated packet dot BEFORE boxes */}
            <circle r="4.5" fill={idx >= 5 ? "#3d6b26" : idx >= 3 ? "#1e3568" : "#b7852b"} stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" path={activePath} />
            </circle>

            {/* Phase 1: Type URL */}
            <g opacity={idx === 0 ? 1 : idx > 0 ? 0.65 : 0.4} onClick={() => pick(0)} style={{ cursor: "pointer" }}>
              <rect x="18" y="22" width="194" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth={idx === 0 ? "2.4" : "1.5"} />
              <text x="115" y="47" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">1 · Type URL</text>
              <text x="115" y="66" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">https://shop.com/orders</text>
              <text x="115" y="83" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3568">Browser splits address</text>
            </g>

            {/* Phase 2: Find IP (DNS) */}
            <g opacity={idx === 1 ? 1 : idx > 1 ? 0.65 : 0.4} onClick={() => pick(1)} style={{ cursor: "pointer" }}>
              <rect x="243" y="22" width="194" height="78" rx="14" fill="#fff3d6" stroke="#2a2622" strokeWidth={idx === 1 ? "2.4" : "1.5"} />
              <text x="340" y="47" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">2 · Find IP (DNS)</text>
              <text x="340" y="66" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">shop.com → 93.184.216.34</text>
              <text x="340" y="83" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">Phonebook · 0–20 ms</text>
            </g>

            {/* Phase 3: Connect (TCP + TLS) */}
            <g opacity={idx === 2 ? 1 : idx > 2 ? 0.65 : 0.4} onClick={() => pick(2)} style={{ cursor: "pointer" }}>
              <rect x="468" y="22" width="194" height="78" rx="14" fill="#fee6cc" stroke="#2a2622" strokeWidth={idx === 2 ? "2.4" : "1.5"} />
              <text x="565" y="47" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7a4414">3 · Connect (TCP+TLS)</text>
              <text x="565" y="66" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">Handshake + Encrypt keys</text>
              <text x="565" y="83" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7a4414">2 round trips before data</text>
            </g>

            {/* Center live wire status ribbon */}
            <rect x="148" y="114" width="384" height="30" rx="15" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.5" />
            <text x="340" y="133" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">
              On the wire now: {cur.wireLabel}
            </text>

            {/* Phase 6: Draw Page (bottom left) */}
            <g opacity={idx === 5 ? 1 : 0.45} onClick={() => pick(5)} style={{ cursor: "pointer" }}>
              <rect x="18" y="158" width="194" height="82" rx="14" fill="#e2f2d7" stroke="#2a2622" strokeWidth={idx === 5 ? "2.4" : "1.5"} />
              <text x="115" y="183" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">6 · Draw Page</text>
              <text x="115" y="202" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Render HTML + fetch CSS/JS</text>
              <text x="115" y="220" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Static files via CDN</text>
            </g>

            {/* Phase 5: Build Reply (bottom middle) */}
            <g opacity={idx === 4 ? 1 : idx > 4 ? 0.65 : 0.4} onClick={() => pick(4)} style={{ cursor: "pointer" }}>
              <rect x="243" y="158" width="194" height="82" rx="14" fill="#f2eaf9" stroke="#2a2622" strokeWidth={idx === 4 ? "2.4" : "1.5"} />
              <text x="340" y="183" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">5 · Build Reply</text>
              <text x="340" y="202" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Auth + Logic (5 ms) + DB (10 ms)</text>
              <text x="340" y="220" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f3285">Packs 200 OK + HTML</text>
            </g>

            {/* Phase 4: Send Request (bottom right) */}
            <g opacity={idx === 3 ? 1 : idx > 3 ? 0.65 : 0.4} onClick={() => pick(3)} style={{ cursor: "pointer" }}>
              <rect x="468" y="158" width="194" height="82" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth={idx === 3 ? "2.4" : "1.5"} />
              <text x="565" y="183" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">4 · Send Request</text>
              <text x="565" y="202" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">HTTP GET /orders + Cookies</text>
              <text x="565" y="220" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3568">First real app bytes!</text>
            </g>
          </svg>
        ) : (
          <div className={s.storyboardGrid}>
            {LIFECYCLE_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button
                  type="button"
                  className={s.playStepBtn}
                  onClick={() => {
                    pick(i);
                    setViewMode("step");
                  }}
                >
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}

        <div className={s.footerBar}>
          <div className={s.pillRowSingle} role="group" aria-label="Request lifecycle phases">
            {LIFECYCLE_STEPS.map((st, i) => (
              <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                {st.pill}
              </button>
            ))}
          </div>
          <div className={s.stepNote}>{cur.note}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. STEP 3 — WHERE TIME GOES WATERFALL (moments: 4)
 * ========================================================================== */

const LATENCY_CASES = [
  {
    pill: "1 · Nearby (95 ms)",
    state: "95 ms · 20 ms RTT",
    tone: "ok" as const,
    rtt: "20 ms (same country)",
    trips: "3 round trips",
    total: 95,
    phases: [
      { label: "DNS (Domain Name System)", ms: 20, color: "#fff3d6", stroke: "#b7852b", text: "#6b4910", tag: "20 ms" },
      { label: "TCP (Transmission Control Protocol)", ms: 20, color: "#fee6cc", stroke: "#b86b25", text: "#7a4414", tag: "20 ms" },
      { label: "TLS (Transport Layer Security)", ms: 20, color: "#fde9ef", stroke: "#b55273", text: "#7b2541", tag: "20 ms" },
      { label: "HTTP (Hypertext Transfer Protocol)", ms: 20, color: "#dfebf9", stroke: "#3b66b0", text: "#1e3568", tag: "20 ms" },
      { label: "Server Work (Auth + Logic)", ms: 5, color: "#e2f2d7", stroke: "#4a7c31", text: "#244019", tag: "5 ms" },
      { label: "DB (Database) Query", ms: 10, color: "#f2eaf9", stroke: "#714cb0", text: "#4f3285", tag: "10 ms" },
    ],
    note: "Nearby user baseline (illustrative 20 ms RTT — Round-Trip Time): DNS 20 + TCP 20 + TLS 20 + HTTP 20 + Server 5 + DB 10 = 95 ms. Notice that 80 ms is network travel and only 15 ms is server + database work!",
    anchor: { x: 560, y: 18 },
  },
  {
    pill: "2 · Far Away (485 ms)",
    state: "485 ms · 150 ms RTT",
    tone: "bad" as const,
    rtt: "150 ms (cross-continent)",
    trips: "3 round trips",
    total: 485,
    phases: [
      { label: "DNS (Domain Name System)", ms: 20, color: "#fff3d6", stroke: "#b7852b", text: "#6b4910", tag: "20 ms (local)" },
      { label: "TCP (Transmission Control Protocol)", ms: 150, color: "#fce0dc", stroke: "#a8402f", text: "#7c271b", tag: "150 ms (7.5×!)" },
      { label: "TLS (Transport Layer Security)", ms: 150, color: "#fce0dc", stroke: "#a8402f", text: "#7c271b", tag: "150 ms (7.5×!)" },
      { label: "HTTP (Hypertext Transfer Protocol)", ms: 150, color: "#fce0dc", stroke: "#a8402f", text: "#7c271b", tag: "150 ms (7.5×!)" },
      { label: "Server Work (Auth + Logic)", ms: 5, color: "#e2f2d7", stroke: "#4a7c31", text: "#244019", tag: "5 ms" },
      { label: "DB (Database) Query", ms: 10, color: "#f2eaf9", stroke: "#714cb0", text: "#4f3285", tag: "10 ms" },
    ],
    note: "Move the user to another continent (150 ms RTT — Round-Trip Time): DNS stays 20 ms (local resolver), but TCP + TLS + HTTP jump to 150 ms each → 485 ms total! Speed-of-light distance multiplies every single round trip.",
    anchor: { x: 118, y: 18 },
  },
  {
    pill: "3 · Reuse Pipe (165 ms)",
    state: "165 ms · Saved 320 ms!",
    tone: "warn" as const,
    rtt: "150 ms (cross-continent)",
    trips: "1 round trip (Keep-Alive)",
    total: 165,
    phases: [
      { label: "DNS (Domain Name System)", ms: 0, color: "#e2f2d7", stroke: "#4a7c31", text: "#244019", tag: "0 ms · Skipped!" },
      { label: "TCP (Transmission Control Protocol)", ms: 0, color: "#e2f2d7", stroke: "#4a7c31", text: "#244019", tag: "0 ms · Reused!" },
      { label: "TLS (Transport Layer Security)", ms: 0, color: "#e2f2d7", stroke: "#4a7c31", text: "#244019", tag: "0 ms · Reused!" },
      { label: "HTTP (Hypertext Transfer Protocol)", ms: 150, color: "#dfebf9", stroke: "#3b66b0", text: "#1e3568", tag: "150 ms (1 trip)" },
      { label: "Server Work (Auth + Logic)", ms: 5, color: "#e2f2d7", stroke: "#4a7c31", text: "#244019", tag: "5 ms" },
      { label: "DB (Database) Query", ms: 10, color: "#f2eaf9", stroke: "#714cb0", text: "#4f3285", tag: "10 ms" },
    ],
    note: "Same far-away user (150 ms RTT), now with HTTP Keep-Alive (reusing the open connection): DNS, TCP, and TLS drop to 0 ms, cutting total time from 485 ms down to 165 ms — saving 320 ms without moving a single server!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Cached (86 ms)",
    state: "86 ms · Cache Hit (1 ms)",
    tone: "ok" as const,
    rtt: "20 ms (same country)",
    trips: "3 round trips",
    total: 86,
    phases: [
      { label: "DNS (Domain Name System)", ms: 20, color: "#fff3d6", stroke: "#b7852b", text: "#6b4910", tag: "20 ms" },
      { label: "TCP (Transmission Control Protocol)", ms: 20, color: "#fee6cc", stroke: "#b86b25", text: "#7a4414", tag: "20 ms" },
      { label: "TLS (Transport Layer Security)", ms: 20, color: "#fde9ef", stroke: "#b55273", text: "#7b2541", tag: "20 ms" },
      { label: "HTTP (Hypertext Transfer Protocol)", ms: 20, color: "#dfebf9", stroke: "#3b66b0", text: "#1e3568", tag: "20 ms" },
      { label: "Server Work (Auth + Logic)", ms: 5, color: "#e2f2d7", stroke: "#4a7c31", text: "#244019", tag: "5 ms" },
      { label: "Cache Hit (Redis in RAM)", ms: 1, color: "#fde9ef", stroke: "#7b2541", text: "#7b2541", tag: "1 ms (was 10 ms)" },
    ],
    note: "Nearby user with an in-memory Cache hit (1 ms instead of a 10 ms Database disk query): 20 + 20 + 20 + 20 + 5 + 1 = 86 ms. Combine all three levers — CDN (Content Delivery Network), Keep-Alive, and Cache — for the fastest pages.",
    anchor: { x: 560, y: 18 },
  },
] as const;

export function CsLatencyScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [viewMode, setViewMode] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LATENCY_CASES.length - 1);
  const cur = LATENCY_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See why network round trips dominate page load time — and how the 3 big levers (closer CDN — Content Delivery Network, Keep-Alive connection reuse, and Caching) shrink 485 ms down to under 100 ms.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Where Time Goes · Waterfall</span>
            <span className={s.stageBadge} data-tone={cur.tone === "ok" ? "server" : cur.tone}>
              {cur.state}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "step"} onClick={() => setViewMode("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "all"} onClick={() => setViewMode("all")}>
              See all steps
            </button>
          </div>
        </div>

        {viewMode === "step" ? (
          <svg
            className={s.svg}
            viewBox="0 0 680 264"
            role="img"
            aria-label={`Request timing waterfall for ${cur.pill}: total ${cur.total} ms`}
          >
            {/* Top-half PanelLink anchor flush on top rim of active summary card */}
            <rect x={cur.anchor.x} y={cur.anchor.y} width="2" height="2" fill="none" data-point-now="" />

            {/* Top 3 KPI cards (y=18, h=46) */}
            <rect x="18" y="18" width="200" height="46" rx="11" fill={idx === 1 ? "#fce0dc" : "#dfebf9"} stroke={idx === 1 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 1 ? "2.1" : "1.5"} />
            <text x="118" y="36" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#5b534a">ROUND-TRIP TIME (RTT)</text>
            <text x="118" y="54" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={idx === 1 ? "#a8402f" : "#1e3568"}>{cur.rtt}</text>

            <rect x="240" y="18" width="200" height="46" rx="11" fill={idx === 2 ? "#e2f2d7" : "#fff3d6"} stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.1" : "1.5"} />
            <text x="340" y="36" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#5b534a">NETWORK TRIPS</text>
            <text x="340" y="54" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={idx === 2 ? "#244019" : "#6b4910"}>{cur.trips}</text>

            <rect x="462" y="18" width="200" height="46" rx="11" fill={cur.total > 300 ? "#fce0dc" : cur.total > 100 ? "#fff3d6" : "#e2f2d7"} stroke="#2a2622" strokeWidth={idx === 0 || idx === 3 ? "2.1" : "1.5"} />
            <text x="562" y="36" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#5b534a">TOTAL PAGE TIME</text>
            <text x="562" y="54" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={cur.total > 300 ? "#a8402f" : cur.total > 100 ? "#6b4910" : "#244019"}>
              {cur.total} ms
            </text>

            {/* Waterfall frame */}
            <rect x="18" y="76" width="644" height="176" rx="14" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.4" />

            {/* 6 phase rows (scale: max 150 ms → 310px bar width) */}
            {cur.phases.map((p, i) => {
              const rowY = 86 + i * 26;
              const barW = p.ms === 0 ? 12 : Math.max(16, Math.round((p.ms / 150) * 290));
              return (
                <g key={p.label}>
                  <text x="32" y={rowY + 15} fontSize="10.2" fontWeight="700" fill="#2a2622">
                    {p.label}
                  </text>
                  <rect x="248" y={rowY + 3} width="296" height="16" rx="8" fill="#f1ece3" />
                  <rect
                    x="248"
                    y={rowY + 3}
                    width={barW}
                    height="16"
                    rx="8"
                    fill={p.color}
                    stroke={p.stroke}
                    strokeWidth="1.4"
                  />
                  {p.ms > 0 && (
                    <circle r="3" fill={p.stroke}>
                      <animateMotion
                        dur="1.8s"
                        repeatCount="indefinite"
                        begin={`-${i * 0.25}s`}
                        path={`M 254 ${rowY + 11} L ${248 + barW - 5} ${rowY + 11}`}
                      />
                    </circle>
                  )}
                  <text x="556" y={rowY + 15} fontSize="10.2" fontWeight="800" fill={p.text}>
                    {p.tag}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <div className={s.storyboardGrid}>
            {LATENCY_CASES.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button
                  type="button"
                  className={s.playStepBtn}
                  onClick={() => {
                    pick(i);
                    setViewMode("step");
                  }}
                >
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}

        <div className={s.footerBar}>
          <div className={s.pillRowSingle} role="group" aria-label="Latency scenarios">
            {LATENCY_CASES.map((st, i) => (
              <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                {st.pill}
              </button>
            ))}
          </div>
          <div className={s.stepNote}>{cur.note}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. STEP 4 — CLIENT WORK (THIN vs THICK) & PUSH (PULL vs PUSH) (moments: 4)
 * ========================================================================== */

const THIN_THICK_STEPS = [
  {
    pill: "1 · Thin Client",
    state: "SSR · Server builds HTML",
    tone: "ok" as const,
    clientSub: "Shows finished page",
    serverSub: "Builds full HTML page",
    topLabel: "GET /article →",
    botLabel: "← Ready HTML (Fast 1st load!)",
    note: "Thin Client / SSR (Server-Side Rendering): the server builds complete HTML (Hypertext Markup Language) and sends it ready to display. Great first-page speed, strong SEO (Search Engine Optimization), and light on slow phones — ideal for blogs, news, and shops.",
    anchor: { x: 571, y: 48 },
  },
  {
    pill: "2 · Thick Client",
    state: "CSR · Browser runs app",
    tone: "info" as const,
    clientSub: "Runs JS app + draws UI",
    serverSub: "Sends tiny JSON data",
    topLabel: "GET /api/data →",
    botLabel: "← Small JSON (Instant clicks!)",
    note: "Thick Client / CSR (Client-Side Rendering): the browser downloads the JS (JavaScript) app once, then only fetches lightweight JSON (JavaScript Object Notation) data. Slower first load, but subsequent clicks feel instant — ideal for dashboards, editors, and offline-friendly apps.",
    anchor: { x: 109, y: 48 },
  },
  {
    pill: "3 · Pull",
    state: "HTTP Polling · Ask often",
    tone: "warn" as const,
    clientSub: "Asks every 5 seconds",
    serverSub: "Replies Yes or Empty",
    topLabel: "Any new messages? (Repeat!)",
    botLabel: "← No... No... No... Yes!",
    note: "Pull (Short Polling & Long Polling): standard HTTP (Hypertext Transfer Protocol) only lets the client ask first. Short polling asks every few seconds (simple, but wastes empty requests); long polling holds the request open until news arrives.",
    anchor: { x: 340, y: 74 },
  },
  {
    pill: "4 · Push",
    state: "SSE & WebSocket · Live",
    tone: "db" as const,
    clientSub: "Listens on open pipe",
    serverSub: "Pushes instant events",
    topLabel: "1 Open Pipe (SSE 1-way / WS 2-way)",
    botLabel: "← Instant Live Update!",
    note: "Push via SSE (Server-Sent Events) for one-way live feeds (scores, stock prices) or WebSocket for two-way real-time traffic (chat, multiplayer games). One persistent connection delivers updates immediately without repeated polling.",
    anchor: { x: 340, y: 190 },
  },
] as const;

export function CsThinThickScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [viewMode, setViewMode] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), THIN_THICK_STEPS.length - 1);
  const cur = THIN_THICK_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const clientHeavy = idx === 1;
  const serverHeavy = idx === 0;
  const isPush = idx === 3;
  const isPull = idx === 2;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Compare Thin vs Thick Clients (SSR — Server-Side Rendering vs CSR — Client-Side Rendering) and Pull vs Push (HTTP Polling vs SSE — Server-Sent Events &amp; WebSocket).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Client Work &amp; Live Updates</span>
            <span className={s.stageBadge} data-tone={cur.tone === "ok" ? "server" : cur.tone === "info" ? "client" : cur.tone}>
              {cur.state}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "step"} onClick={() => setViewMode("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={viewMode === "all"} onClick={() => setViewMode("all")}>
              See all steps
            </button>
          </div>
        </div>

        {viewMode === "step" ? (
          <svg
            className={s.svg}
            viewBox="0 0 680 248"
            role="img"
            aria-label={`Diagram illustrating ${cur.pill}: ${cur.state}`}
          >
            {/* Zero-overlap PanelLink anchor */}
            <rect x={cur.anchor.x} y={cur.anchor.y} width="2" height="2" fill="none" data-point-now="" />

            {/* Top wire (Client → Server) */}
            <path
              d="M 198 92 L 482 92"
              stroke={isPull ? "#b7852b" : isPush ? "#4f3285" : "#1e3568"}
              strokeWidth={isPull || isPush ? "2.5" : "2.1"}
              strokeDasharray={isPull ? "5 4" : undefined}
              fill="none"
            />
            {/* Bottom wire (Server → Client) */}
            <path
              d="M 482 168 L 198 168"
              stroke={isPush ? "#4f3285" : "#244019"}
              strokeWidth={isPush || serverHeavy ? "2.6" : "2.1"}
              fill="none"
            />

            {/* Animated dots painted BEFORE pills */}
            <circle r="4.3" fill={isPull ? "#b7852b" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur={isPull ? "1.1s" : "1.7s"} repeatCount="indefinite" path="M 198 92 L 482 92" />
            </circle>
            {isPull && (
              <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.55s" path="M 198 92 L 482 92" />
              </circle>
            )}
            <circle r="4.5" fill={isPush ? "#4f3285" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur={isPush ? "1.2s" : "1.8s"} repeatCount="indefinite" begin="-0.6s" path="M 482 168 L 198 168" />
            </circle>

            {/* Wire pills */}
            <rect x="228" y="74" width="224" height="26" rx="13" fill={isPull ? "#fff3d6" : isPush ? "#f2eaf9" : "#dfebf9"} stroke="#2a2622" strokeWidth="1.5" />
            <text x="340" y="91" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={isPull ? "#6b4910" : isPush ? "#4f3285" : "#1e3568"}>
              {cur.topLabel}
            </text>

            <rect x="228" y="160" width="224" height="30" rx="15" fill={isPush ? "#f2eaf9" : "#e2f2d7"} stroke="#2a2622" strokeWidth="1.5" />
            <text x="340" y="179" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={isPush ? "#4f3285" : "#244019"}>
              {cur.botLabel}
            </text>

            {/* Left Box: Client */}
            <rect
              x="20"
              y="48"
              width="178"
              height="156"
              rx="16"
              fill={clientHeavy ? "#dfebf9" : "#f7f4ee"}
              stroke="#2a2622"
              strokeWidth={clientHeavy ? "2.4" : "1.6"}
            />
            <image href="/icons/client-server/client-laptop.jpg" x="74" y="60" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
            <text x="109" y="148" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#1e3568">
              {clientHeavy ? "Thick Client (CSR)" : serverHeavy ? "Thin Client (SSR)" : "Client"}
            </text>
            <text x="109" y="166" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
              {cur.clientSub}
            </text>
            <rect x="44" y="176" width="130" height="20" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
            <text x="109" y="189" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">
              {clientHeavy ? "Heavy JS · Light Server" : serverHeavy ? "Light Phone · Good SEO" : isPush ? "Zero Empty Polls" : "Simple HTTP"}
            </text>

            {/* Right Box: Server */}
            <rect
              x="482"
              y="48"
              width="178"
              height="156"
              rx="16"
              fill={serverHeavy ? "#e2f2d7" : isPush ? "#f2eaf9" : "#f7f4ee"}
              stroke="#2a2622"
              strokeWidth={serverHeavy || isPush ? "2.4" : "1.6"}
            />
            <image href="/icons/client-server/server-desk.jpg" x="536" y="60" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
            <text x="571" y="148" textAnchor="middle" fontSize="12.2" fontWeight="800" fill={isPush ? "#4f3285" : "#244019"}>
              Server
            </text>
            <text x="571" y="166" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
              {cur.serverSub}
            </text>
            <rect x="506" y="176" width="130" height="20" rx="10" fill="#fff" stroke={isPush ? "#c5afe8" : "#9ec57f"} strokeWidth="1.2" />
            <text x="571" y="189" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={isPush ? "#4f3285" : "#244019"}>
              {serverHeavy ? "Builds Every Page" : clientHeavy ? "JSON API Only" : isPush ? "Holds Open Pipes" : "Stateless Replies"}
            </text>
          </svg>
        ) : (
          <div className={s.storyboardGrid}>
            {THIN_THICK_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button
                  type="button"
                  className={s.playStepBtn}
                  onClick={() => {
                    pick(i);
                    setViewMode("step");
                  }}
                >
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}

        <div className={s.footerBar}>
          <div className={s.pillRowSingle} role="group" aria-label="Client and push patterns">
            {THIN_THICK_STEPS.map((st, i) => (
              <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                {st.pill}
              </button>
            ))}
          </div>
          <div className={s.stepNote}>{cur.note}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. STEP 5 — CHOOSE THE RIGHT ARCHITECTURE (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "blog",
    title: "1 · Simple Blog",
    signal: "Articles found on Google — fast first read and SEO (Search Engine Optimization) matter most",
    winner: "ssr" as const,
    winnerTone: "server" as const,
    winnerLabel: "Thin / SSR + CDN",
    winnerTools: "Server HTML · Edge CDN Cache",
    why: "Readers want instant text on the first click and search crawlers love ready HTML (Hypertext Markup Language). Serving pre-built pages from a nearby CDN (Content Delivery Network) keeps total load under 90 ms.",
    watchOut: "Avoid shipping a huge 3 MB JS (JavaScript) bundle just to display static blog paragraphs.",
    ssrNote: "Winner! Instant HTML + great SEO + CDN cached ✓",
    thickNote: "Overkill: slow first load waiting for JS download",
    pushNote: "Unneeded: blog posts do not change every second",
    trustNote: "Good baseline, though public posts need no auth",
  },
  {
    id: "chat",
    title: "2 · Live Chat",
    signal: "Friends typing back and forth — both sides need messages in milliseconds",
    winner: "push" as const,
    winnerTone: "db" as const,
    winnerLabel: "WebSocket Push",
    winnerTools: "Two-Way WebSocket · Keep-Alive",
    why: "Chat is two-way and real-time. A single persistent WebSocket pipe lets both the client and server push messages instantly without wasting thousands of empty HTTP (Hypertext Transfer Protocol) polling requests.",
    watchOut: "Open WebSocket pipes are stateful, so you need sticky routing or a Pub/Sub (Publish/Subscribe) layer behind your servers.",
    ssrNote: "Too slow: reloading full HTML for every message",
    thickNote: "Needed for UI, but still needs a live push pipe",
    pushNote: "Winner! Two-way open pipe, instant delivery ✓",
    trustNote: "Server still checks room permissions on connect",
  },
  {
    id: "maps",
    title: "3 · Offline Maps",
    signal: "Driving through a tunnel with zero signal — pan, zoom, and route must keep working",
    winner: "thick" as const,
    winnerTone: "client" as const,
    winnerLabel: "Thick Client",
    winnerTools: "Local App · Cached Map Tiles",
    why: "A Thick Client downloads map tiles and routing logic onto the phone ahead of time. Panning, zooming, and recalculating turns run locally with 0 ms network wait even when completely offline.",
    watchOut: "Sync updates back to the server gently once signal returns, and watch phone storage and battery limits.",
    ssrNote: "Breaks immediately in a tunnel with no network!",
    thickNote: "Winner! Runs smoothly offline with local data ✓",
    pushNote: "Helpful for live traffic only when online",
    trustNote: "Public map tiles do not require server secrets",
  },
  {
    id: "bank",
    title: "4 · Bank Ledger",
    signal: "Money transfers & checkout totals — tampering must be impossible",
    winner: "trust" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Server-Only Trust",
    winnerTools: "HTTPS (TLS) · Server Auth & DB",
    why: "Never trust the client with money! The server must verify identity, compute final amounts, check balances in the DB (Database), and use idempotency keys so retried POST requests never charge a card twice.",
    watchOut: "Still show helpful client-side form checks for speed, but always re-validate every single rule on the server.",
    ssrNote: "Fine for UI, but security lives in backend rules",
    thickNote: "Dangerous if price or balance math runs in browser!",
    pushNote: "Optional for instant receipt notifications",
    trustNote: "Winner! All auth, prices & DB writes on server ✓",
  },
] as const;

export function CsChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "ssr",
      label: "Thin Client (SSR + CDN)",
      icon: "/icons/client-server/server-desk.jpg",
      y: 12,
      note: c.ssrNote,
      path: "M 164 114 L 246 114 L 246 34 L 316 34",
      isWin: c.winner === "ssr",
    },
    {
      key: "push",
      label: "Two-Way Push (WebSocket)",
      icon: "/icons/client-server/server-desk.jpg",
      y: 64,
      note: c.pushNote,
      path: "M 164 114 L 246 114 L 246 86 L 316 86",
      isWin: c.winner === "push",
    },
    {
      key: "thick",
      label: "Thick Client (Local App / CSR)",
      icon: "/icons/client-server/client-laptop.jpg",
      y: 116,
      note: c.thickNote,
      path: "M 164 114 L 246 114 L 246 138 L 316 138",
      isWin: c.winner === "thick",
    },
    {
      key: "trust",
      label: "Strict Server-Only Trust (Auth + DB)",
      icon: "/icons/client-server/server-desk.jpg",
      y: 168,
      note: c.trustNote,
      path: "M 164 114 L 246 114 L 246 190 L 316 190",
      isWin: c.winner === "trust",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 everyday apps to the winning Client–Server architecture: Thin Client (SSR — Server-Side Rendering), Thick Client (CSR — Client-Side Rendering), WebSocket Push, or Strict Server-Only Trust.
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

        <svg className={s.svg} viewBox="0 0 680 226" role="img" aria-label={`Comparing client-server architectures for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="74" width="148" height="80" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="108" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="128" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pick →</text>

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
          <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="316"
                y={lane.y}
                width="348"
                height="44"
                rx="11"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image href={lane.icon} x="325" y={lane.y + 5} width="34" height="34" style={{ mixBlendMode: "multiply" }} />
              <text x="368" y={lane.y + 19} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="368" y={lane.y + 34} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 11} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="627" y={lane.y + 25} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick?</b> {c.why}</div>
          <div className={s.conBox}><b>⚠ Watch out:</b> {c.watchOut}</div>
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
    say: "Point at the Client → Server Hub: Every web request splits cleanly into Client (untrusted UI) and Server (trusted rules + DB — Database). Walk the 6 hops in order, name the 3 latency levers, and match Thin/Thick + Pull/Push to the product.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Lifecycle",
    say: "Point at Branch 1 (Request Lifecycle): Type URL (Uniform Resource Locator) → DNS (Domain Name System) resolves the IP (Internet Protocol) address → TCP (Transmission Control Protocol) + TLS (Transport Layer Security) handshakes open an encrypted pipe → HTTP (Hypertext Transfer Protocol) GET hits the server and DB (Database) → Browser renders HTML (Hypertext Markup Language) and fetches assets from a CDN (Content Delivery Network).",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Latency",
    say: "Point at Branch 2 (Latency Levers): Most page load time is network round trips, not server code. Shrink it with 3 levers: move closer using a CDN (Content Delivery Network) or regional servers, cut round trips with HTTP Keep-Alive and TLS 1.3, and cache hot reads in RAM (~1 ms vs ~10 ms DB query).",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Thin vs Thick",
    say: "Point at Branch 3 (Thin vs Thick Client): Pick Thin Client / SSR (Server-Side Rendering) for fast first load and SEO (Search Engine Optimization) on blogs and shops; pick Thick Client / CSR (Client-Side Rendering) for rich interactive dashboards or offline apps; many modern apps render the first page on the server and hydrate on the client.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Pull vs Push",
    say: "Point at Branch 3 wire (Pull vs Push): Standard HTTP (Hypertext Transfer Protocol) is client-initiated. Use Polling for slow-changing reports, SSE (Server-Sent Events) for one-way live feeds like scores or stock prices, and WebSocket for two-way real-time chat or games.",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What happens when you type a URL?",
    a: "DNS (Domain Name System) → TCP (Transmission Control Protocol) → TLS (Transport Layer Security) → HTTP (Hypertext Transfer Protocol) → Server + DB (Database) → Render HTML + CDN assets.",
  },
  {
    tab: 2,
    q: "Q2 · Where does most request latency go?",
    a: "Network round trips! Fix it with 3 levers: closer CDN (Content Delivery Network), Keep-Alive connection reuse, and in-memory caching.",
  },
  {
    tab: 3,
    q: "Q3 · Thin Client (SSR) vs Thick Client (CSR)?",
    a: "SSR (Server-Side Rendering) wins first-load speed and SEO (Search Engine Optimization); CSR (Client-Side Rendering) wins instant clicks and offline apps.",
  },
  {
    tab: 4,
    q: "Q4 · Polling vs SSE vs WebSocket?",
    a: "Poll for slow updates, SSE (Server-Sent Events) for one-way live feeds, and WebSocket for two-way live chat or multiplayer games.",
  },
] as const;

const PITCH_30S =
  "When you type a URL (Uniform Resource Locator), the browser first asks DNS (Domain Name System) for the server's IP (Internet Protocol) address, then opens a reliable TCP (Transmission Control Protocol) connection and secures it with a TLS (Transport Layer Security) handshake. Next, it sends an HTTP (Hypertext Transfer Protocol) GET request to the server, which checks auth, runs business rules, reads from a cache or DB (Database), and returns 200 OK with HTML (Hypertext Markup Language) for the browser to render alongside CDN (Content Delivery Network) assets. Because network round trips dominate latency, I optimize with closer regions or a CDN, Keep-Alive connection reuse, and caching. Finally, I keep secrets and permissions strictly on the server, pick SSR (Server-Side Rendering) vs CSR (Client-Side Rendering) based on SEO and interactivity, and choose SSE (Server-Sent Events) for one-way feeds or WebSocket for two-way chat.";

const MEMORY_PILLS = [
  "Client Asks · Server Decides (Never Trust Client)",
  "DNS → TCP → TLS → HTTP → Server/DB → Render",
  "3 Speed Levers: CDN · Keep-Alive · Cache",
  "SSR (Fast 1st Load + SEO) vs CSR (Instant Clicks)",
  "SSE = 1-Way Push · WebSocket = 2-Way Push",
  "GET/PUT/DELETE = Idempotent · POST Needs Key",
];

export function CsInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showLifecycle = idx === 0 || idx === 1;
  const showLatency = idx === 0 || idx === 2;
  const showPatterns = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Ace &ldquo;What happens when you type a URL (Uniform Resource Locator)?&rdquo; on one whiteboard: Request Lifecycle, Latency Levers, and Client Work + Pull vs Push.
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
          aria-label="Interview whiteboard connecting Client and Server to Request Lifecycle, Latency Levers, and Thin versus Thick plus Pull versus Push"
        >
          {/* Zero-overlap PanelLink anchor (top-half on top rim, bottom-half on bottom rim) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Client → Server Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/client-server/client-laptop.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Client → Server</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Asks · Trusted Rules</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showLifecycle ? "#b7852b" : "#d6cfc4"} strokeWidth={showLifecycle ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showLatency ? "#244019" : "#d6cfc4"} strokeWidth={showLatency ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#4f3285" : showPatterns ? "#1e3568" : "#d6cfc4"}
            strokeWidth={showPatterns ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showLifecycle && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showLatency && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showPatterns && idx !== 4 && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Pull vs Push pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="200" y="202" width="144" height="24" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="272" y="217" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#4f3285">
                SSE 1-way · WS 2-way ✓
              </text>
            </g>
          )}

          {/* Branch 1: Request Lifecycle */}
          <g opacity={showLifecycle ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/client-server/client-laptop.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#6b4910">1 · Request Lifecycle</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">DNS → TCP → TLS → HTTP → Render</text>
          </g>

          {/* Branch 2: Latency Levers */}
          <g opacity={showLatency ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/client-server/server-desk.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#244019">2 · 3 Latency Levers</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">Closer (CDN) · Reuse · Cache</text>
          </g>

          {/* Branch 3: Client Work & Push */}
          <g opacity={showPatterns ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 || idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/client-server/server-desk.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#4f3285">3 · Client Work &amp; Push</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">SSR vs CSR · Polling vs SSE / WS</text>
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
          <small>Step 1 · Walk the Hops</small>
          <span>Trace DNS → TCP → TLS → HTTP → Server/DB → Render in order.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Cut Round Trips</small>
          <span>Name CDN (Content Delivery Network), Keep-Alive, and Caching.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Match the Pattern</small>
          <span>Keep trust on the server; match SSR/CSR and SSE/WebSocket to the app.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Most page load latency comes from network round trips — DNS (Domain Name System), TCP (Transmission Control Protocol), and TLS (Transport Layer Security) — so I optimize with a CDN (Content Delivery Network), Keep-Alive reuse, and caching, while keeping auth and prices strictly on the server.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;The browser talks straight to the database, and we can just poll every second for live chat.&rdquo;
        </div>
      </div>
    </div>
  );
}
