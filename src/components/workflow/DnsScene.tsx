"use client";

/*
 * Bespoke white-stage visual scenes for DNS & Domain Resolution:
 *   1. DnsPillarsScene   (Step 1, moments: 2) — Name Lookup vs Caching & TTL + dynamic At a glance 4-pointer card
 *   2. DnsLookupScene    (Step 2, moments: 5) — Browser -> Resolver -> Root -> TLD -> Authoritative (100 ms / 4 queries)
 *   3. DnsTtlScene       (Step 3, moments: 4) — Browser Hit (0 ms), Resolver Hit (10 ms), Short TTL (60s), Long TTL (24h)
 *   4. DnsRecordsScene   (Step 4, moments: 4) — A/AAAA, CNAME & Alias, MX & NS, DNS vs LB
 *   5. DnsChooseScene    (Step 5, moments: 4) — Normal Site, Server Move, Global Users, Outage Failover
 *   6. DnsInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + copyable 30s pitch
 */

import { useState } from "react";
import s from "./DnsScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO IDEAS OVERVIEW: NAME LOOKUP vs CACHING & TTL (moments: 2)
 * ========================================================================== */

const DNS_PILLARS = [
  {
    id: "warn" as const,
    title: "1 · Name Lookup",
    icon: "/icons/dns/phonebook.jpg",
    badge: "1 of 2",
    meta: "Turns human-friendly names like example.com into a computer IP (Internet Protocol) address before any page loads",
    heading: "DNS (Domain Name System) Name Lookup — At a glance",
    tag: "Name → IP Address",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Your phone contacts list: you tap Mom instead of memorizing a 10-digit number — DNS (Domain Name System) turns example.com into 93.184.216.34.",
      },
      {
        label: "Why names beat raw IPs",
        text: "Server IP (Internet Protocol) addresses change when you upgrade or switch clouds; the domain name stays unchanged for every user.",
      },
      {
        label: "4-hop hierarchy",
        text: "A cold lookup walks Browser → Recursive Resolver → Root → TLD (Top-Level Domain) → Authoritative server in ~100 ms (4 queries).",
      },
      {
        label: "First step of every click",
        text: "Before your browser opens a TCP (Transmission Control Protocol) connection or sends HTTP, DNS resolves the destination address.",
      },
    ],
    pro: "Decouples human names from server IPs so teams can move data centers, add CDNs (Content Delivery Networks), or fail over without changing URLs.",
    con: "If your authoritative DNS (Domain Name System) provider goes down and caches expire, nobody can reach your healthy servers.",
  },
  {
    id: "cache" as const,
    title: "2 · Caching & TTL",
    icon: "/icons/dns/root-globe.jpg",
    badge: "2 of 2",
    meta: "Every layer saves the answer for a TTL (Time To Live) timer so repeat visits resolve in 0–10 ms instead of 100 ms",
    heading: "Caching & TTL (Time To Live) — At a glance",
    tag: "Speed vs Freshness",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Writing a friend's number on a sticky note with an expiry date — fast to read without calling directory assistance, until they move.",
      },
      {
        label: "Instant cache hits",
        text: "Browser/OS (Operating System) cache answers in 0 ms (0 queries); your ISP (Internet Service Provider) resolver cache answers in ~10 ms (1 query).",
      },
      {
        label: "TTL (Time To Live) dial",
        text: "TTL = 3,600 s (1 hour) means 24 authoritative lookups/day per resolver; 60 s gives fast changes, while 24 h (86,400 s) keeps load tiny.",
      },
      {
        label: "Migration secret",
        text: "Lower the TTL (Time To Live) to 60 s a full day before moving servers so the new IP (Internet Protocol) address spreads in a minute.",
      },
    ],
    pro: "Absorbs billions of daily lookups at browser and ISP (Internet Service Provider) caches so root and authoritative servers stay fast and resilient.",
    con: "Stale cached IPs linger until the old TTL (Time To Live) expires, so DNS alone cannot fail over a dead server in 2 seconds.",
  },
] as const;

export function DnsPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DNS_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = DNS_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the two core ideas behind DNS (Domain Name System): turning domain names into IP (Internet Protocol) addresses via a 4-hop lookup, and caching answers with TTL (Time To Live) for speed vs freshness.
        </span>
      </div>

      <div className={s.grid2}>
        {DNS_PILLARS.map((item, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Browser asks DNS phonebook for example.com and receives IP 93.184.216.34 to connect to the web server">
              {/* Wires */}
              <path d="M 164 59 L 252 59" stroke="#6b4910" strokeWidth="2.2" fill="none" />
              <path d="M 428 59 L 516 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              {/* Animated dots BEFORE cards */}
              <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 164 59 L 252 59" />
              </circle>
              <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 428 59 L 516 59" />
              </circle>

              {/* Browser */}
              <rect x="16" y="22" width="148" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="90" y="51" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Browser</text>
              <text x="90" y="70" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Types example.com</text>

              {/* DNS Phonebook */}
              <rect x="252" y="18" width="176" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
              <text x="340" y="46" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">DNS Phonebook</text>
              <text x="340" y="64" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">example.com → 93.184.216.34</text>
              <text x="340" y="81" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">IP (Internet Protocol) address</text>

              {/* Web Server */}
              <rect x="516" y="22" width="148" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="590" y="51" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">Web Server</text>
              <text x="590" y="70" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Connects to 93.184.216.34</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="DNS cache check splits into a fast cache hit in 0 to 10 milliseconds versus a cold cache miss taking 100 milliseconds">
              {/* Wires */}
              <path d="M 164 59 L 236 59" stroke="#7b2541" strokeWidth="2.1" fill="none" />
              <path d="M 382 59 L 444 33" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 382 59 L 444 85" stroke="#b7852b" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />
              {/* Animated dots BEFORE cards */}
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 382 59 L 444 33" />
              </circle>
              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.0s" repeatCount="indefinite" begin="-0.9s" path="M 382 59 L 444 85" />
              </circle>

              {/* Browser Request */}
              <rect x="16" y="24" width="148" height="70" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="90" y="53" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Lookup Request</text>
              <text x="90" y="71" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">example.com?</text>

              {/* Cache Check */}
              <rect x="236" y="24" width="146" height="70" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
              <text x="309" y="53" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7b2541">TTL Cache Check</text>
              <text x="309" y="71" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">Not expired yet?</text>

              {/* Cache Hit */}
              <rect x="444" y="10" width="220" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="458" y="29" fontSize="10.6" fontWeight="800" fill="#244019">Cache Hit · 0 ms / 10 ms</text>
              <text x="458" y="44" fontSize="9" fontWeight="700" fill="#4f473f">Browser (0 ms) or Resolver (10 ms)</text>

              {/* Cache Miss */}
              <rect x="444" y="64" width="220" height="44" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="458" y="83" fontSize="10.6" fontWeight="800" fill="#6b4910">Cache Miss · 100 ms (4 hops)</text>
              <text x="458" y="98" fontSize="9" fontWeight="700" fill="#5b534a">Walk hierarchy, then save for TTL</text>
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
 * 2. STEP 2 — THE LOOKUP: 4-HOP RESOLUTION WALKTHROUGH (moments: 5)
 * ========================================================================== */

const LOOKUP_STEPS = [
  {
    pill: "1 · Browser Check",
    state: "0 ms · Local cache",
    tone: "info" as const,
    latency: "0 ms · 0 queries",
    badgeTone: "client" as const,
    note: "First, your browser and OS (Operating System) check their own local memory cache. If you visited example.com recently and the TTL (Time To Live) has not expired, the lookup finishes right here in 0 ms.",
    anchor: { x: 82, y: 94 },
  },
  {
    pill: "2 · Resolver",
    state: "10 ms · Query 1",
    tone: "warn" as const,
    latency: "10 ms · 1 query",
    badgeTone: "warn" as const,
    note: "Cache miss locally! Your laptop sends one recursive query (usually over UDP — User Datagram Protocol — port 53) to your Recursive Resolver (your ISP — Internet Service Provider — or 8.8.8.8). The resolver promises to chase down the final IP.",
    anchor: { x: 292, y: 94 },
  },
  {
    pill: "3 · Root Server",
    state: "40 ms · Query 2",
    tone: "warn" as const,
    latency: "40 ms · 2 queries",
    badgeTone: "warn" as const,
    note: "The resolver asks one of the 13 Root Server addresses (replicated worldwide via Anycast). Root does not know example.com — it replies iteratively: ask the .com TLD (Top-Level Domain) servers instead.",
    anchor: { x: 561, y: 18 },
  },
  {
    pill: "4 · TLD Server",
    state: "70 ms · Query 3",
    tone: "db" as const,
    latency: "70 ms · 3 queries",
    badgeTone: "db" as const,
    note: "Next, the resolver asks the .com TLD (Top-Level Domain) server: who owns example.com? The TLD server points to the domain's authoritative NS (Name Server), ns1.example.com.",
    anchor: { x: 561, y: 100 },
  },
  {
    pill: "5 · Authoritative (100 ms)",
    state: "100 ms · 4 queries",
    tone: "ok" as const,
    latency: "100 ms · 4 queries",
    badgeTone: "server" as const,
    note: "Finally, the Authoritative Name Server holds the real zone records and returns 93.184.216.34 with a TTL (Time To Live) of 3,600 s (1 hour). Total cold lookup: 10 + 30 + 30 + 30 = 100 ms across 4 queries!",
    anchor: { x: 561, y: 248 },
  },
] as const;

export function DnsLookupScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LOOKUP_STEPS.length - 1);
  const step = LOOKUP_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const wireBrowser = idx >= 1;
  const wireRoot = idx >= 2;
  const wireTld = idx >= 3;
  const wireAuth = idx >= 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Trace every hop of a cold DNS (Domain Name System) lookup from Browser to Authoritative Server — recursive from Browser to Resolver, then iterative across Root, TLD (Top-Level Domain), and Authoritative (100 ms, 4 queries).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Cold DNS Lookup: example.com → 93.184.216.34</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>{step.latency}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 5 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="DNS resolution diagram from Browser to Recursive Resolver to Root, TLD, and Authoritative servers">
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires */}
              <path
                d="M 144 132 L 214 132"
                stroke={wireBrowser ? "#1e3568" : "#d6cfc4"}
                strokeWidth={idx === 1 ? "2.6" : wireBrowser ? "2.1" : "1.5"}
                fill="none"
              />
              <path
                d="M 370 112 L 416 112 L 416 51 L 462 51"
                stroke={wireRoot ? "#b7852b" : "#d6cfc4"}
                strokeWidth={idx === 2 ? "2.6" : wireRoot ? "2" : "1.5"}
                fill="none"
              />
              <path
                d="M 370 132 L 462 132"
                stroke={wireTld ? "#4f3285" : "#d6cfc4"}
                strokeWidth={idx === 3 ? "2.6" : wireTld ? "2" : "1.5"}
                fill="none"
              />
              <path
                d="M 370 152 L 416 152 L 416 215 L 462 215"
                stroke={wireAuth ? "#244019" : "#d6cfc4"}
                strokeWidth={idx === 4 ? "2.6" : wireAuth ? "2" : "1.5"}
                fill="none"
              />

              {/* Animated packet on active hop (painted BEFORE cards/pills) */}
              {idx === 1 && (
                <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.4s" repeatCount="indefinite" path="M 144 132 L 214 132" />
                </circle>
              )}
              {idx === 2 && (
                <circle r="4.5" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" path="M 370 112 L 416 112 L 416 51 L 462 51" />
                </circle>
              )}
              {idx === 3 && (
                <circle r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.4s" repeatCount="indefinite" path="M 370 132 L 462 132" />
                </circle>
              )}
              {idx === 4 && (
                <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" path="M 370 152 L 416 152 L 416 215 L 462 215" />
                </circle>
              )}

              {/* Hop type labels */}
              <rect x="20" y="20" width="146" height="24" rx="12" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.2" />
              <text x="93" y="35" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#5b534a">
                {idx === 0 ? "Local Cache Check" : idx === 1 ? "Recursive (1 call)" : "Iterative Hops (+30 ms)"}
              </text>

              {/* Browser */}
              <g opacity={idx === 0 || wireBrowser ? 1 : 0.4}>
                <rect
                  x="20"
                  y="94"
                  width="124"
                  height="76"
                  rx="14"
                  fill="#dfebf9"
                  stroke={idx === 0 ? "#1e3568" : "#2a2622"}
                  strokeWidth={idx === 0 ? "2.4" : "1.6"}
                />
                <text x="82" y="122" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Browser / OS</text>
                <text x="82" y="140" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">example.com?</text>
                <text x="82" y="156" textAnchor="middle" fontSize="8.6" fontWeight="800" fill={idx === 0 ? "#1e3568" : "#6f665c"}>
                  {idx === 0 ? "Cache miss → ask" : "Waiting…"}
                </text>
              </g>

              {/* Recursive Resolver */}
              <g opacity={idx >= 1 ? 1 : 0.35}>
                <rect
                  x="214"
                  y="94"
                  width="156"
                  height="76"
                  rx="14"
                  fill="#fff3d6"
                  stroke={idx === 1 ? "#b7852b" : "#2a2622"}
                  strokeWidth={idx === 1 ? "2.4" : "1.6"}
                />
                <text x="292" y="120" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Recursive Resolver</text>
                <text x="292" y="138" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">ISP / 8.8.8.8 (UDP 53)</text>
                <text x="292" y="155" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#6b4910">
                  {idx === 1 ? "Query 1 · +10 ms" : idx >= 4 ? "Caches IP for TTL ✓" : "Does legwork →"}
                </text>
              </g>

              {/* Root Server */}
              <g opacity={idx >= 2 ? 1 : 0.35}>
                <rect
                  x="462"
                  y="18"
                  width="198"
                  height="66"
                  rx="14"
                  fill="#fee6cc"
                  stroke={idx === 2 ? "#7a4414" : "#2a2622"}
                  strokeWidth={idx === 2 ? "2.4" : "1.6"}
                />
                <text x="561" y="42" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7a4414">Root Server (.)</text>
                <text x="561" y="59" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">13 Anycast clusters</text>
                <text x="561" y="74" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#7a4414">
                  Query 2 (+30 ms) → Ask .com
                </text>
              </g>

              {/* TLD Server */}
              <g opacity={idx >= 3 ? 1 : 0.35}>
                <rect
                  x="462"
                  y="100"
                  width="198"
                  height="66"
                  rx="14"
                  fill="#f2eaf9"
                  stroke={idx === 3 ? "#4f3285" : "#2a2622"}
                  strokeWidth={idx === 3 ? "2.4" : "1.6"}
                />
                <text x="561" y="124" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">.com TLD Server</text>
                <text x="561" y="141" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Top-Level Domain</text>
                <text x="561" y="156" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#4f3285">
                  Query 3 (+30 ms) → ns1.example
                </text>
              </g>

              {/* Authoritative Server */}
              <g opacity={idx >= 4 ? 1 : 0.35}>
                <rect
                  x="462"
                  y="182"
                  width="198"
                  height="66"
                  rx="14"
                  fill="#e2f2d7"
                  stroke={idx === 4 ? "#244019" : "#2a2622"}
                  strokeWidth={idx === 4 ? "2.4" : "1.6"}
                />
                <text x="561" y="206" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Authoritative Server</text>
                <text x="561" y="223" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">93.184.216.34 · TTL 3,600 s</text>
                <text x="561" y="238" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">
                  Query 4 (+30 ms) · 100 ms total ✓
                </text>
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="DNS lookup hops">
                {LOOKUP_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Browser / OS</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Recursive Resolver</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fee6cc" }} />Root</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />TLD (.com)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Authoritative</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {LOOKUP_STEPS.map((st, i) => (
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
 * 3. STEP 3 — CACHING & TTL: SPEED vs FRESHNESS (moments: 4)
 * ========================================================================== */

const TTL_STEPS = [
  {
    pill: "1 · Browser Hit (0 ms)",
    state: "0 ms · 0 queries",
    tone: "ok" as const,
    badge: "0 ms · 0 queries",
    badgeTone: "server" as const,
    note: "When example.com is already in your Browser or OS (Operating System) cache, DNS (Domain Name System) never touches the network — 0 ms latency and 0 queries. Most repeat page clicks finish right here.",
    anchor: { x: 110, y: 24 },
  },
  {
    pill: "2 · Resolver Hit (10 ms)",
    state: "10 ms · 1 query",
    tone: "info" as const,
    badge: "10 ms · 1 query",
    badgeTone: "client" as const,
    note: "Even if your laptop cache is empty, someone else on your ISP (Internet Service Provider) probably visited example.com already. Your Recursive Resolver returns its cached IP (Internet Protocol) address in ~10 ms (1 query), skipping Root, TLD (Top-Level Domain), and Authoritative.",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "3 · Short TTL (60s)",
    state: "1,440 auth/day · Fast switch",
    tone: "warn" as const,
    badge: "TTL = 60 s · Fast Spread",
    badgeTone: "warn" as const,
    note: "A short TTL (Time To Live) of 60 seconds means IP (Internet Protocol) changes spread in ~1 minute — essential for failover or server migrations. Trade-off: each resolver re-asks your authoritative server up to 1,440 times/day (versus 24/day at TTL = 3,600 s).",
    anchor: { x: 174, y: 20 },
  },
  {
    pill: "4 · Long TTL (24h)",
    state: "1 auth/day · Slow switch",
    tone: "bad" as const,
    badge: "TTL = 24 h · Tiny Load",
    badgeTone: "db" as const,
    note: "A long TTL (Time To Live) of 24 hours (86,400 s) drops authoritative load to 1 query/day per resolver and keeps cache hits near 100%. Trade-off: if you change the IP, old cached answers linger for up to a full day!",
    anchor: { x: 506, y: 20 },
  },
] as const;

export function DnsTtlScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TTL_STEPS.length - 1);
  const step = TTL_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const isHitView = idx <= 1;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Compare DNS (Domain Name System) cache hit speeds (0 ms browser, 10 ms resolver, 100 ms cold miss) and learn how TTL (Time To Live) trades authoritative query load (24/day at 1 h) against change propagation speed.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{isHitView ? "Where DNS Caches Stop the Lookup" : "Short TTL (60 s) vs Long TTL (24 h)"}</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>{step.badge}</span>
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

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="DNS caching latency and TTL trade-off diagram">
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {isHitView ? (
                <>
                  {/* Wires between cache tiers */}
                  <path d="M 200 62 L 250 62" stroke={idx === 1 ? "#1e3568" : "#d6cfc4"} strokeWidth={idx === 1 ? "2.4" : "1.5"} fill="none" />
                  <path d="M 430 62 L 480 62" stroke="#d6cfc4" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />

                  {/* Animated packet painted BEFORE cards */}
                  {idx === 1 && (
                    <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.4s" repeatCount="indefinite" path="M 200 62 L 250 62" />
                    </circle>
                  )}

                  {/* Tier 1: Browser Cache */}
                  <g opacity={idx === 0 ? 1 : 0.65}>
                    <rect
                      x="20"
                      y="24"
                      width="180"
                      height="76"
                      rx="14"
                      fill="#e2f2d7"
                      stroke={idx === 0 ? "#244019" : "#2a2622"}
                      strokeWidth={idx === 0 ? "2.4" : "1.5"}
                    />
                    <text x="110" y="50" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">Browser / OS Cache</text>
                    <text x="110" y="68" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">0 ms · 0 queries</text>
                    <text x="110" y="84" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                      {idx === 0 ? "HIT! Stops here ✓" : "Miss → asks Resolver"}
                    </text>
                  </g>

                  {/* Tier 2: Resolver Cache */}
                  <g opacity={idx === 1 ? 1 : 0.45}>
                    <rect
                      x="250"
                      y="24"
                      width="180"
                      height="76"
                      rx="14"
                      fill="#dfebf9"
                      stroke={idx === 1 ? "#1e3568" : "#2a2622"}
                      strokeWidth={idx === 1 ? "2.4" : "1.5"}
                    />
                    <text x="340" y="50" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">ISP Resolver Cache</text>
                    <text x="340" y="68" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">10 ms · 1 query</text>
                    <text x="340" y="84" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                      {idx === 1 ? "HIT! Shared by ISP users ✓" : "Not needed"}
                    </text>
                  </g>

                  {/* Tier 3: Cold 4-Hop Hierarchy */}
                  <g opacity={0.35}>
                    <rect x="480" y="24" width="180" height="76" rx="14" fill="#fff3d6" stroke="#cdbfab" strokeWidth="1.5" />
                    <text x="570" y="50" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Root → TLD → Auth</text>
                    <text x="570" y="68" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#5b534a">100 ms · 4 queries</text>
                    <text x="570" y="84" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6f665c">Skipped on cache hit!</text>
                  </g>

                  {/* Bottom Latency Comparison Chart */}
                  <rect x="20" y="124" width="640" height="122" rx="14" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.4" />
                  <text x="36" y="146" fontSize="10.8" fontWeight="800" fill="#2a2622">Lookup Time &amp; Query Comparison</text>

                  {/* Bar 1: Browser Hit */}
                  <text x="36" y="174" fontSize="10" fontWeight="800" fill="#244019">Browser Hit</text>
                  <rect x="148" y="160" width="22" height="18" rx="6" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="180" y="173" fontSize="9.8" fontWeight="800" fill="#244019">0 ms (0 queries) — instant</text>

                  {/* Bar 2: Resolver Hit */}
                  <text x="36" y="204" fontSize="10" fontWeight="800" fill="#1e3568">Resolver Hit</text>
                  <rect x="148" y="190" width="64" height="18" rx="6" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="222" y="203" fontSize="9.8" fontWeight="800" fill="#1e3568">10 ms (1 query) — 10× faster than cold</text>

                  {/* Bar 3: Cold Miss */}
                  <text x="36" y="234" fontSize="10" fontWeight="800" fill="#6b4910">Cold Lookup</text>
                  <rect x="148" y="220" width="350" height="18" rx="6" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="508" y="233" fontSize="9.8" fontWeight="800" fill="#6b4910">100 ms (4 queries)</text>
                </>
              ) : (
                <>
                  {/* Short TTL card */}
                  <g opacity={idx === 2 ? 1 : 0.45}>
                    <rect
                      x="20"
                      y="20"
                      width="308"
                      height="152"
                      rx="14"
                      fill="#fff3d6"
                      stroke={idx === 2 ? "#b7852b" : "#cdbfab"}
                      strokeWidth={idx === 2 ? "2.4" : "1.5"}
                    />
                    <text x="174" y="46" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#6b4910">Short TTL (60 seconds)</text>
                    <text x="174" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">Change spreads in: ~1 minute</text>
                    <text x="174" y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill="#a8402f">Auth load: 1,440 queries/day per resolver</text>
                    <rect x="42" y="106" width="264" height="48" rx="10" fill="#fff" stroke="#e2c179" strokeWidth="1.3" />
                    <text x="174" y="126" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Best for: Failover &amp; Migrations</text>
                    <text x="174" y="143" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Lower TTL to 60 s a day before moving servers</text>
                  </g>

                  {/* Long TTL card */}
                  <g opacity={idx === 3 ? 1 : 0.45}>
                    <rect
                      x="352"
                      y="20"
                      width="308"
                      height="152"
                      rx="14"
                      fill="#f2eaf9"
                      stroke={idx === 3 ? "#4f3285" : "#cdbfab"}
                      strokeWidth={idx === 3 ? "2.4" : "1.5"}
                    />
                    <text x="506" y="46" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#4f3285">Long TTL (24 hours / 86,400 s)</text>
                    <text x="506" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#a8402f">Change spreads in: up to 24 hours</text>
                    <text x="506" y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill="#244019">Auth load: 1 query/day per resolver</text>
                    <rect x="374" y="106" width="264" height="48" rx="10" fill="#fff" stroke="#c5afe8" strokeWidth="1.3" />
                    <text x="506" y="126" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">Best for: Stable Records (MX, NS)</text>
                    <text x="506" y="143" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Nearly 100% cache hit rate, lowest DNS cost</text>
                  </g>

                  {/* Bottom Baseline Formula Strip */}
                  <rect x="20" y="190" width="640" height="56" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="340" y="213" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    Baseline Rule: Auth Queries/Day = 86,400 ÷ TTL (seconds)
                  </text>
                  <text x="340" y="232" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                    TTL 60 s → 1,440/day · TTL 300 s → 288/day · TTL 3,600 s (1 h) → 24/day · TTL 86,400 s (24 h) → 1/day
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Caching and TTL moments">
                {TTL_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Browser Hit (0 ms)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Resolver Hit (10 ms)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Short TTL (60 s)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Long TTL (24 h)</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {TTL_STEPS.map((st, i) => (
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
 * 4. STEP 4 — RECORDS & FAILOVER: ZONE RECORDS + DNS vs LB (moments: 4)
 * ========================================================================== */

const RECORD_STEPS = [
  {
    pill: "1 · A / AAAA",
    state: "Name → IPv4 / IPv6",
    tone: "info" as const,
    badge: "Direct IP Mapping",
    badgeTone: "client" as const,
    note: "An A record maps a domain name straight to an IPv4 (Internet Protocol version 4) address like 93.184.216.34; an AAAA record maps it to an IPv6 (Internet Protocol version 6) address. Fastest lookup because no extra alias hop is needed.",
    anchor: { x: 451, y: 20 },
  },
  {
    pill: "2 · CNAME & Alias",
    state: "Name → Another Name",
    tone: "warn" as const,
    badge: "Alias Indirection",
    badgeTone: "warn" as const,
    note: "A CNAME (Canonical Name) record points one name to another name — e.g. www.example.com → example.cdn.net — so your CDN (Content Delivery Network) can rotate its own IPs safely. Standard CNAME cannot sit on the bare apex domain (example.com), where cloud providers offer ALIAS / ANAME records.",
    anchor: { x: 451, y: 100 },
  },
  {
    pill: "3 · MX & NS",
    state: "Email & Authority",
    tone: "db" as const,
    badge: "Zone Infrastructure",
    badgeTone: "db" as const,
    note: "MX (Mail Exchange) records list which mail servers receive email for your domain (in priority order), while NS (Name Server) records declare which authoritative servers own the DNS zone. TXT (Text) records sit alongside them for domain verification.",
    anchor: { x: 451, y: 246 },
  },
  {
    pill: "4 · DNS vs LB",
    state: "Region vs Server",
    tone: "ok" as const,
    badge: "2-Layer Routing",
    badgeTone: "server" as const,
    note: "DNS (Domain Name System) picks the Region in minutes (GeoDNS, Weighted, Failover — limited by TTL caches). A LB (Load Balancer) inside that region sees every live request and pulls a dead server out of rotation in 2 seconds.",
    anchor: { x: 340, y: 242 },
  },
] as const;

export function DnsRecordsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), RECORD_STEPS.length - 1);
  const step = RECORD_STEPS[idx];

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
          Know the essential DNS (Domain Name System) record types — A/AAAA, CNAME (Canonical Name), MX (Mail Exchange), and NS (Name Server) — and never confuse DNS region routing with a LB (Load Balancer).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{idx < 3 ? "Inside a DNS Zone File: example.com" : "Layer 1 (DNS) vs Layer 2 (Load Balancer)"}</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>{step.badge}</span>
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

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="DNS zone records and DNS versus Load Balancer comparison">
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {idx < 3 ? (
                <>
                  {/* Wires */}
                  <path d="M 170 102 L 206 102 L 206 53 L 242 53" stroke={idx === 0 ? "#1e3568" : "#d6cfc4"} strokeWidth={idx === 0 ? "2.4" : "1.5"} fill="none" />
                  <path d="M 170 133 L 242 133" stroke={idx === 1 ? "#b7852b" : "#d6cfc4"} strokeWidth={idx === 1 ? "2.4" : "1.5"} fill="none" />
                  <path d="M 170 164 L 206 164 L 206 213 L 242 213" stroke={idx === 2 ? "#4f3285" : "#d6cfc4"} strokeWidth={idx === 2 ? "2.4" : "1.5"} fill="none" />

                  {/* Animated dot painted BEFORE cards */}
                  {idx === 0 && (
                    <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.5s" repeatCount="indefinite" path="M 170 102 L 206 102 L 206 53 L 242 53" />
                    </circle>
                  )}
                  {idx === 1 && (
                    <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.4s" repeatCount="indefinite" path="M 170 133 L 242 133" />
                    </circle>
                  )}
                  {idx === 2 && (
                    <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.5s" repeatCount="indefinite" path="M 170 164 L 206 164 L 206 213 L 242 213" />
                    </circle>
                  )}

                  {/* Left Zone Box */}
                  <rect x="20" y="54" width="150" height="156" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/dns/phonebook.jpg" x="61" y="68" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="95" y="156" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#2a2622">DNS Zone File</text>
                  <text x="95" y="174" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">example.com</text>
                  <text x="95" y="191" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6f665c">Authoritative records</text>

                  {/* Row 1: A / AAAA */}
                  <g opacity={idx === 0 ? 1 : 0.36}>
                    <rect x="242" y="20" width="418" height="66" rx="14" fill="#dfebf9" stroke={idx === 0 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 0 ? "2.4" : "1.5"} />
                    <text x="260" y="45" fontSize="11.8" fontWeight="800" fill="#1e3568">A / AAAA Records (Address)</text>
                    <text x="260" y="63" fontSize="9.6" fontWeight="700" fill="#2a2622">example.com → 93.184.216.34 (IPv4) or 2606:2800::1 (IPv6)</text>
                    <text x="260" y="77" fontSize="8.6" fontWeight="700" fill="#4f473f">Direct IP mapping — works on bare apex domains</text>
                  </g>

                  {/* Row 2: CNAME & Alias */}
                  <g opacity={idx === 1 ? 1 : 0.36}>
                    <rect x="242" y="100" width="418" height="66" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.4" : "1.5"} />
                    <text x="260" y="125" fontSize="11.8" fontWeight="800" fill="#6b4910">CNAME (Canonical Name) &amp; ALIAS</text>
                    <text x="260" y="143" fontSize="9.6" fontWeight="700" fill="#2a2622">www.example.com → example.cdn.net (CDN rotates IPs safely)</text>
                    <text x="260" y="157" fontSize="8.6" fontWeight="700" fill="#5b534a">No CNAME at root apex — use cloud ALIAS / ANAME instead</text>
                  </g>

                  {/* Row 3: MX & NS */}
                  <g opacity={idx === 2 ? 1 : 0.36}>
                    <rect x="242" y="180" width="418" height="66" rx="14" fill="#f2eaf9" stroke={idx === 2 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 2 ? "2.4" : "1.5"} />
                    <text x="260" y="205" fontSize="11.8" fontWeight="800" fill="#4f3285">MX (Mail Exchange) · NS (Name Server) · TXT</text>
                    <text x="260" y="223" fontSize="9.6" fontWeight="700" fill="#2a2622">MX → mail.example.com (priority 10) · NS → ns1.example.com</text>
                    <text x="260" y="237" fontSize="8.6" fontWeight="700" fill="#4f473f">Long TTL (24 h) — rarely moves; TXT stores domain proofs</text>
                  </g>
                </>
              ) : (
                <>
                  {/* Vertical connecting wire */}
                  <path d="M 340 112 L 340 148" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 340 112 L 340 148" />
                  </circle>

                  {/* Layer 1: DNS */}
                  <rect x="20" y="22" width="640" height="90" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="40" y="48" fontSize="12.2" fontWeight="800" fill="#6b4910">Layer 1 · DNS (Domain Name System) — Picks the Region</text>
                  <text x="40" y="69" fontSize="9.8" fontWeight="700" fill="#2a2622">
                    GeoDNS (Mumbai vs Virginia), Weighted canaries (5% / 95%), and whole-region Failover
                  </text>
                  <text x="40" y="89" fontSize="9.2" fontWeight="800" fill="#a8402f">
                    Reacts in MINUTES (cached until TTL expires) · Blind to individual HTTP requests
                  </text>

                  {/* Layer 2: Load Balancer */}
                  <rect x="20" y="148" width="640" height="94" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2.3" />
                  <text x="40" y="175" fontSize="12.2" fontWeight="800" fill="#244019">Layer 2 · LB (Load Balancer) — Picks the Healthy Server</text>
                  <text x="40" y="196" fontSize="9.8" fontWeight="700" fill="#2a2622">
                    Spreads traffic evenly across 10 app servers, holds sticky WebSockets, runs active health checks
                  </text>
                  <text x="40" y="216" fontSize="9.2" fontWeight="800" fill="#244019">
                    Reacts in SECONDS (drops a crashed box in ~2 s) · Sees every live connection ✓
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="DNS record and failover moments">
                {RECORD_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />A / AAAA</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />CNAME / DNS Layer</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />MX / NS</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Load Balancer Layer</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {RECORD_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT DNS SETUP (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "normal",
    title: "1 · Normal Site",
    signal: "Stable marketing site & blog — IPs almost never change",
    winner: "long" as const,
    winnerTone: "client" as const,
    winnerLabel: "Long TTL + A/CNAME",
    winnerTools: "TTL 1 h – 24 h · CNAME to CDN",
    why: "When server IPs rarely change, a 1 h (3,600 s = 24 auth queries/day) to 24 h TTL (Time To Live) keeps cache hit rates near 100%, cuts latency to 0–10 ms, and slashes authoritative DNS bills.",
    watchOut: "Point www via a CNAME (Canonical Name) to your CDN (Content Delivery Network) so edge IP changes never require manual zone edits.",
    longNote: "Winner! Fast 0–10 ms cache hits & tiny DNS load ✓",
    moveNote: "Unnecessary query churn when nothing is moving",
    geoNote: "Overkill for a single-region brochure site",
  },
  {
    id: "move",
    title: "2 · Server Move",
    signal: "Migrating from an old data center to a new cloud region",
    winner: "move" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Pre-Lower TTL + Weighted",
    winnerTools: "TTL 60 s (24h early) · 5% Canary",
    why: "Drop the TTL (Time To Live) to 60 s a full day BEFORE migration so old 24 h caches flush out cleanly. Then use Weighted DNS (5% → 25% → 100%) to shift traffic gradually.",
    watchOut: "Some stubborn resolvers ignore short TTLs — keep the old servers running for a few hours after the switch, then raise TTL back up.",
    longNote: "Trap! Users stay stuck on the dead old IP for 24 h",
    moveNote: "Winner! 1-minute cutover + safe 5% canary ✓",
    geoNote: "GeoDNS routes by geography, not migration %",
  },
  {
    id: "global",
    title: "3 · Global Users",
    signal: "Users in Mumbai, Frankfurt, and Virginia need low latency",
    winner: "geo" as const,
    winnerTone: "server" as const,
    winnerLabel: "GeoDNS + Regional LB",
    winnerTools: "GeoDNS · Regional Load Balancers",
    why: "GeoDNS inspects the resolver's location and returns the nearest region's LB (Load Balancer) IP — sending Indian users to Mumbai and US users to Virginia, shaving 150+ ms off every round trip.",
    watchOut: "GeoDNS guesses location from the user's Recursive Resolver, not their phone GPS — pair it with a regional LB inside each region.",
    longNote: "Static single IP forces Mumbai users across oceans",
    moveNote: "Weighted split ignores which continent the user is on",
    geoNote: "Winner! Nearest region via GeoDNS + local LB ✓",
  },
  {
    id: "outage",
    title: "4 · Outage Failover",
    signal: "An entire cloud region goes dark — reroute traffic automatically",
    winner: "geo" as const,
    winnerTone: "bad" as const,
    winnerLabel: "Short TTL + Failover + 2 NS",
    winnerTools: "TTL 60 s · Health Failover · Dual DNS",
    why: "Active DNS Failover stops returning the dead region's IP and answers with the backup region instead. Pairing a 60 s TTL with two DNS (Domain Name System) providers protects against both region and DNS-provider outages.",
    watchOut: "DNS failover takes minutes (waiting out TTL), not seconds — use a regional LB (Load Balancer) for 2-second single-server recovery.",
    longNote: "Disaster: users hit the dead region for hours!",
    moveNote: "Manual weighted shift is too slow for sudden outages",
    geoNote: "Winner! Auto region failover + dual DNS providers ✓",
  },
] as const;

export function DnsChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "long",
      label: "Long TTL (1 h–24 h) + A / CNAME",
      icon: "/icons/dns/phonebook.jpg",
      y: 18,
      note: c.longNote,
      path: "M 164 91 L 256 91 L 256 44 L 326 44",
      isWin: c.winner === "long",
    },
    {
      key: "move",
      label: "Pre-Lower TTL (60 s) + Weighted",
      icon: "/icons/dns/root-globe.jpg",
      y: 74,
      note: c.moveNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "move",
    },
    {
      key: "geo",
      label: "GeoDNS / Failover + Regional LB",
      icon: "/icons/dns/root-globe.jpg",
      y: 130,
      note: c.geoNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "geo",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Pick the right DNS (Domain Name System) configuration — TTL (Time To Live), record type, GeoDNS, and LB (Load Balancer) pairing — for 4 classic production scenarios.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing DNS strategies for ${c.title}`}>
          {/* Left scenario box */}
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
          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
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
              <text x="382" y={lane.y + 21} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="382" y={lane.y + 37} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="602" y={lane.y + 13} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="629" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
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
    say: "Point at the DNS (Domain Name System) Hub: Every web request starts by turning a name into an IP (Internet Protocol) address — check Browser/OS cache (0 ms), ask the Recursive Resolver (10 ms), then walk Root → TLD (Top-Level Domain) → Authoritative (100 ms, 4 queries), caching the answer everywhere for its TTL (Time To Live).",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · 4 Hops",
    say: "Point at Branch 1 (4-Hop Resolution): The browser sends one recursive query (UDP port 53) to the ISP (Internet Service Provider) Resolver. The resolver then runs three iterative hops — Root (Anycast) → .com TLD (Top-Level Domain) → Authoritative Name Server — returning the IP and TTL.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · TTL Trade-off",
    say: "Point at Branch 2 (Caching & TTL): TTL (Time To Live) trades DNS load against change speed. A long TTL (24 h) keeps authoritative load tiny (1 query/day per resolver) but delays IP changes; a short TTL (60 s) spreads changes in a minute. Before a migration, lower TTL a day early, switch, then raise it back.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · A vs CNAME",
    say: "Point at Branch 3 (Records, GeoDNS & LB): An A record maps a name directly to an IPv4 address (works at root apex); a CNAME (Canonical Name) points one name to another name (great for CDNs — Content Delivery Networks — so they can rotate IPs), while MX (Mail Exchange) routes email and NS (Name Server) declares zone authority.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · DNS vs LB",
    say: "Point at Branch 3 wire (Layer It): DNS (Domain Name System) picks the nearest Region in minutes via GeoDNS and Failover, bounded by TTL caches. A LB (Load Balancer) inside that region sees every live request, balances evenly across servers, and drops a dead server in seconds.",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Walk me through what happens during a cold DNS lookup.",
    a: "Browser/OS cache miss → Recursive Resolver (UDP 53) → Root → .com TLD (Top-Level Domain) → Authoritative server returns IP + TTL (Time To Live).",
  },
  {
    tab: 2,
    q: "Q2 · How do you choose a TTL and plan a zero-downtime server move?",
    a: "Long TTL (1 h–24 h) for stable records, short TTL (60 s) for failover. Lower TTL to 60 s a day before migrating, switch IPs, keep old servers up briefly, then raise TTL.",
  },
  {
    tab: 3,
    q: "Q3 · When do you use an A record vs a CNAME record?",
    a: "A/AAAA maps directly to an IP (Internet Protocol) address and works on the bare apex; CNAME (Canonical Name) aliases to another hostname like a CDN (Content Delivery Network).",
  },
  {
    tab: 4,
    q: "Q4 · Why can't DNS round-robin replace a Load Balancer?",
    a: "DNS caches hold old IPs until TTL expires (minutes) and DNS never sees live requests; a LB (Load Balancer) health-checks every server and reacts in seconds.",
  },
] as const;

const PITCH_30S =
  "When a user types example.com, the browser and OS (Operating System) first check their local caches. On a miss, the browser sends one recursive query over UDP (User Datagram Protocol) port 53 to a Recursive Resolver like your ISP (Internet Service Provider) or 8.8.8.8. If uncached there, the resolver walks iteratively: a Root server points to the .com TLD (Top-Level Domain) server, which points to the domain's Authoritative Name Server, which returns the IP (Internet Protocol) address and a TTL (Time To Live). Every layer caches that answer for the TTL — we use short TTLs (60 s) before migrations or for failover, and long TTLs for stable records like MX (Mail Exchange) and NS (Name Server). In system design, I layer it: GeoDNS picks the nearest region, a regional LB (Load Balancer) picks the exact healthy server in seconds, and then the browser opens a TCP (Transmission Control Protocol) connection to that IP.";

const MEMORY_PILLS = [
  "Browser → Resolver → Root → TLD → Auth",
  "Recursive (Client) vs Iterative (Resolver)",
  "0 ms Browser · 10 ms Resolver · 100 ms Cold",
  "Lower TTL (60 s) 24h Before Migrating",
  "A = Direct IP · CNAME = Alias to CDN",
  "DNS = Region (Mins) · LB = Server (Secs)",
];

export function DnsInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
      navigator.clipboard.writeText(PITCH_30S).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }).catch(() => {});
    }
  };

  const showHops = idx === 0 || idx === 1;
  const showTtl = idx === 0 || idx === 2;
  const showRec = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect the DNS (Domain Name System) Hub to 4-Hop Resolution, Caching &amp; TTL (Time To Live), and Records, GeoDNS &amp; LB (Load Balancer).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting DNS Hub to 4-Hop Resolution, Caching and TTL, and Records, GeoDNS and Load Balancer">
          {/* Zero-overlap PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: DNS Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/dns/phonebook.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">DNS Hub</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Name → IP Phonebook</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showHops ? "#1e3568" : "#d6cfc4"} strokeWidth={showHops ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showTtl ? "#7b2541" : "#d6cfc4"} strokeWidth={showTtl ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#244019" : showRec ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showRec ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE pills & boxes */}
          {showHops && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showTtl && (
            <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showRec && idx !== 4 && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 DNS + LB pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="200" y="202" width="144" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="272" y="217" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                DNS Region + LB Server ✓
              </text>
            </g>
          )}

          {/* Branch 1: 4-Hop Resolution */}
          <g opacity={showHops ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/dns/root-globe.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · 4-Hop Resolution</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Resolver → Root → TLD → Auth (100 ms)</text>
          </g>

          {/* Branch 2: Caching & TTL */}
          <g opacity={showTtl ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fde9ef" stroke={idx === 2 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/dns/phonebook.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#7b2541">2 · Caching &amp; TTL</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">0 ms Browser · 10 ms Resolver · 60 s vs 24 h</text>
          </g>

          {/* Branch 3: Records, GeoDNS & LB */}
          <g opacity={showRec ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 || idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/dns/root-globe.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#4f3285">3 · Records, GeoDNS &amp; LB</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">A / CNAME / MX / NS · Region vs Server</text>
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
          <small>Step 1 · Trace the Hops</small>
          <span>Browser/OS cache → Recursive Resolver → Root → TLD → Authoritative.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Explain TTL</small>
          <span>Balance cache hit speed vs freshness; lower TTL 24 h before a move.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Layer DNS + LB</small>
          <span>GeoDNS picks the region in minutes; a regional LB picks the server in seconds.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;DNS (Domain Name System) resolves names via a cached 4-hop hierarchy and routes users to the nearest region with GeoDNS; inside that region, a LB (Load Balancer) handles second-by-second health checks and even server distribution.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will use DNS round-robin as our load balancer and expect DNS failover to kick out a crashed server in 2 seconds.&rdquo;
        </div>
      </div>
    </div>
  );
}
