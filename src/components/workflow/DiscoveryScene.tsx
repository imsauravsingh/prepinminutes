"use client";

/*
 * Bespoke interactive visual scenes for Service Discovery & Health Checking:
 *   - DiscoveryStylesScene:    3 side-by-side styles (Client-Side, Server-Side, DNS-Based)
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
