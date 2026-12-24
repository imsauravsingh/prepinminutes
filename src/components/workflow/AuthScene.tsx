"use client";

/*
 * Bespoke white-stage visual scenes for Authentication & Authorization (authn-authz-identity):
 *   1. AuthPillarsScene   (Step 1, moments: 3) — AuthN vs AuthZ vs Identity Flows + At a glance
 *   2. AuthSessionsScene  (Step 2, moments: 4) — Session Cookie, Signed JWT, JWT Anatomy & JWKS, Rotation & Revoke
 *   3. AuthOauthScene     (Step 3, moments: 4) — Redirect + State, PKCE Challenge, Code Exchange, ID vs Access Token
 *   4. AuthRbacScene      (Step 4, moments: 4) — 401 vs 403, RBAC & Scopes, ABAC & IDOR Fix, Service mTLS
 *   5. AuthChooseScene    (Step 5, moments: 4) — 4 real-world clients + animated winning pattern
 *   6. AuthInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./AuthScene.module.css";

/* ============================================================================
 * 1. STEP 1 — AUTH PILLARS OVERVIEW (moments: 3)
 * ========================================================================== */

const AUTH_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Who? (AuthN)",
    icon: "/icons/auth/id-badge.jpg",
    badge: "1 of 3",
    meta: "Prove caller identity at login with cookies, signed JSON Web Tokens (JWTs), or OpenID Connect (OIDC)",
    heading: "Who? — Authentication (AuthN) · At a glance",
    tag: "401 Unauthorized · Identity",
    pointers: [
      { label: "Everyday analogy", text: "Showing your passport at airport security to prove who you are." },
      { label: "How it works", text: "User logs in once; server verifies credentials and issues a cookie or signed JSON Web Token (JWT)." },
      { label: "When it fails", text: "Missing, expired, or forged credentials return HTTP 401 Unauthorized." },
      { label: "Key rule", text: "Hash passwords with Argon2id or bcrypt and keep access tokens short-lived." },
    ],
    pro: "Verifies identity cleanly at the edge so every downstream service knows the exact user ID.",
    con: "Storing tokens in localStorage exposes them to Cross-Site Scripting (XSS) theft — prefer HttpOnly cookies on web.",
  },
  {
    id: "server" as const,
    title: "2 · May You? (AuthZ)",
    icon: "/icons/auth/role-shield.jpg",
    badge: "2 of 3",
    meta: "Enforce roles, Open Authorization (OAuth) scopes, and resource ownership before data reads",
    heading: "May You? — Authorization (AuthZ) · At a glance",
    tag: "403 Forbidden · Permissions",
    pointers: [
      { label: "Everyday analogy", text: "Your boarding pass lets you into Gate 12, not the cockpit or VIP lounge." },
      { label: "RBAC & Scopes", text: "Role-Based Access Control (RBAC) roles (customer, admin) and Open Authorization (OAuth) scopes (orders:read) gate broad actions." },
      { label: "ABAC & IDOR fix", text: "Attribute-Based Access Control (ABAC) checks row owner_id against token sub (subject / user ID) inside the service to stop Insecure Direct Object Reference (IDOR) leaks." },
      { label: "When it fails", text: "Valid login without permission returns HTTP 403 Forbidden — never 401 Unauthorized." },
    ],
    pro: "Stops horizontal privilege escalation so customer 42 can never read customer 77's order.",
    con: "Gateway JSON Web Token (JWT) checks only prove who you are — skipping service-level owner checks causes leaks.",
  },
  {
    id: "db" as const,
    title: "3 · Identity Flows",
    icon: "/icons/auth/jwt-token.jpg",
    badge: "3 of 3",
    meta: "Match sessions, rotating JSON Web Tokens (JWTs), Open Authorization (OAuth) + Proof Key for Code Exchange (PKCE), and Mutual TLS (mTLS) to each client",
    heading: "Identity Flows — At a glance",
    tag: "OAuth2 · PKCE · mTLS",
    pointers: [
      { label: "Web apps", text: "Server-side session cookie (HttpOnly; Secure; SameSite=Lax) for instant logout." },
      { label: "Mobile & SPA", text: "Single-Page Applications (SPAs) & mobile use Open Authorization (OAuth 2.0) + OpenID Connect (OIDC) with Proof Key for Code Exchange (PKCE) S256(V), a 10 min JSON Web Token (JWT), and rotating refresh tokens." },
      { label: "Partner APIs", text: "Scoped Open Authorization (OAuth) access tokens (orders:read) limit blast radius per integration." },
      { label: "Microservices", text: "Mutual Transport Layer Security (mTLS) verifies both caller and server certificates automatically." },
    ],
    pro: "Matches token lifetime and transport to each client without sacrificing fast verification.",
    con: "Long-lived stateless JSON Web Tokens (JWTs) cannot be revoked instantly unless paired with a short Time-To-Live (TTL) or denylist.",
  },
] as const;

export function AuthPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), AUTH_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = AUTH_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Every secure API answers two questions in order: Who are you — Authentication (AuthN) — and May you do this — Authorization (AuthZ) — then picks the right identity flow for each client.
        </span>
      </div>

      <div className={s.grid3}>
        {AUTH_PILLARS.map((t, i) => {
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
 * 2. STEP 2 — SESSIONS, JWT ANATOMY & ROTATION (moments: 4)
 * ========================================================================== */

const SESSION_STEPS = [
  {
    pill: "1 · Session Cookie",
    state: "HttpOnly · Instant revoke",
    tone: "ok" as const,
    note: "Server stores the session ID in Redis and sets an HttpOnly; Secure; SameSite=Lax cookie (blocking Cross-Site Scripting (XSS) theft and Cross-Site Request Forgery (CSRF)). Browser sends it automatically — deleting the Redis key logs the user out in 1 ms.",
    anchor: { x: 582, y: 46 },
  },
  {
    pill: "2 · Signed JWT",
    state: "Stateless · 0 DB hits",
    tone: "info" as const,
    note: "API Gateway verifies the RS256 (RSA + SHA-256) signature of the JSON Web Token (JWT) locally using cached public JSON Web Key Set (JWKS) keys — zero database lookups per call, ideal for high-throughput microservices.",
    anchor: { x: 339, y: 46 },
  },
  {
    pill: "3 · JWT Anatomy & JWKS",
    state: "Header.Payload.Sig",
    tone: "token" as const,
    note: "A JSON Web Token (JWT) has 3 dot-separated parts: Header (alg: RS256 (RSA + SHA-256), kid: k-2 (key ID)), readable Base64 Payload (sub: 42 (subject / user ID), iss (issuer), aud (audience), exp (expiration)), and Signature checked against public JSON Web Key Set (JWKS) key k-2.",
    anchor: { x: 339, y: 54 },
  },
  {
    pill: "4 · Rotation & Revoke",
    state: "R1 → R2 · 10 min · 1 ms",
    tone: "warn" as const,
    note: "Keep access JSON Web Tokens (JWTs) short (10 min) and rotate refresh tokens R1 → R2 on every refresh (replay revokes the family). For urgent bans, check a 1 ms Redis jti (JWT ID) denylist.",
    anchor: { x: 339, y: 46 },
  },
];

export function AuthSessionsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SESSION_STEPS.length - 1);
  const step = SESSION_STEPS[idx];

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
          Compare stateful session cookies against stateless RS256 (RSA + SHA-256) JSON Web Tokens (JWTs) — inspect the 3-part token anatomy and see how R1 → R2 rotation plus a 1 ms denylist solves revocation.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Sessions, JWT Anatomy &amp; Revocation</span>
            <span className={s.stageBadge} data-tone={step.tone}>{step.state}</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Session cookies, stateless JWT verification, 3-part JWT anatomy, and refresh token rotation">
              {/* Dynamic PanelLink anchor flush on top center rim of target node */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SESSION COOKIE */}
              {idx === 0 && (
                <>
                  <path d="M 172 118 L 264 118" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 416 118 L 508 118" stroke="#244019" strokeWidth="2.4" fill="none" />

                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 172 118 L 264 118" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 416 118 L 508 118" />
                  </circle>

                  <rect x="22" y="46" width="150" height="144" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/auth/id-badge.jpg" x="63" y="56" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="97" y="142" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Browser</text>
                  <text x="97" y="160" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Cookie: sid=9f8a</text>

                  <rect x="264" y="46" width="152" height="144" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="306" y="56" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="142" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">API Server</text>
                  <text x="340" y="160" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Looks up sid</text>

                  <rect x="508" y="46" width="150" height="144" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2.4" />
                  <image href="/icons/acid/ledger.jpg" x="549" y="56" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="583" y="142" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Redis Sessions</text>
                  <text x="583" y="160" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">DEL sid = logout ✓</text>

                  <rect x="176" y="88" width="84" height="20" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="218" y="101" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Cookie sid</text>
                  <rect x="420" y="88" width="84" height="20" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="462" y="101" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">GET sid &lt;1ms</text>

                  <rect x="122" y="216" width="436" height="26" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="232" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    Set-Cookie: HttpOnly; Secure; SameSite=Lax — blocks JS XSS theft &amp; revokes instantly
                  </text>
                </>
              )}

              {/* STEP 2: SIGNED JWT */}
              {idx === 1 && (
                <>
                  <path d="M 172 118 L 264 118" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 416 118 L 508 118" stroke="#4f3285" strokeWidth="2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 172 118 L 264 118" />
                  </circle>
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.2s" repeatCount="indefinite" begin="-1.0s" path="M 508 118 L 416 118" />
                  </circle>

                  <rect x="22" y="46" width="150" height="144" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/auth/jwt-token.jpg" x="63" y="56" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="97" y="142" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Client App</text>
                  <text x="97" y="160" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Bearer eyJhbG...</text>

                  <rect x="264" y="46" width="152" height="144" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2.4" />
                  <image href="/icons/auth/role-shield.jpg" x="306" y="56" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="142" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">API Gateway</text>
                  <text x="340" y="160" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Verify RS256 local ✓</text>

                  <rect x="508" y="46" width="150" height="144" rx="15" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="549" y="56" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="583" y="142" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">JWKS Public Keys</text>
                  <text x="583" y="160" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Cached in RAM</text>

                  <rect x="176" y="88" width="84" height="20" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="218" y="101" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Bearer JWT</text>
                  <rect x="420" y="88" width="84" height="20" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="462" y="101" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">Pub key k-2</text>

                  <rect x="134" y="216" width="412" height="26" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="232" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">
                    Stateless math check in RAM (0 DB calls) — scales across regions with zero session store
                  </text>
                </>
              )}

              {/* STEP 3: 3-PART JWT ANATOMY & JWKS */}
              {idx === 2 && (
                <>
                  {/* Dot connectors between the 3 JWT segments */}
                  <circle cx="230" cy="130" r="5" fill="#2a2622" />
                  <circle cx="450" cy="130" r="5" fill="#2a2622" />

                  {/* Part 1: Header */}
                  <rect x="22" y="54" width="196" height="148" rx="15" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.9" />
                  <rect x="36" y="68" width="88" height="20" rx="10" fill="#fff" stroke="#7b2541" strokeWidth="1.2" />
                  <text x="80" y="81" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7b2541">1 · HEADER</text>
                  <text x="38" y="114" fontSize="11.5" fontWeight="800" fill="#2a2622">alg: RS256</text>
                  <text x="38" y="136" fontSize="11.5" fontWeight="800" fill="#7b2541">kid: k-2</text>
                  <text x="38" y="158" fontSize="10.5" fontWeight="700" fill="#4f473f">typ: JWT</text>
                  <text x="38" y="184" fontSize="9.4" fontWeight="700" fill="#7b2541">Picks JWKS key k-2</text>

                  {/* Part 2: Payload (Highlighted Target) */}
                  <rect x="242" y="54" width="196" height="148" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2.4" />
                  <rect x="256" y="68" width="96" height="20" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="304" y="81" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">2 · PAYLOAD</text>
                  <text x="258" y="114" fontSize="11.5" fontWeight="800" fill="#4f3285">sub: 42</text>
                  <text x="258" y="136" fontSize="11.5" fontWeight="800" fill="#2a2622">role: customer</text>
                  <text x="258" y="158" fontSize="11.5" fontWeight="800" fill="#2a2622">exp: +10 min</text>
                  <text x="258" y="184" fontSize="9.4" fontWeight="700" fill="#4f3285">Base64 — readable!</text>

                  {/* Part 3: Signature */}
                  <rect x="462" y="54" width="196" height="148" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <rect x="476" y="68" width="104" height="20" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="528" y="81" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">3 · SIGNATURE</text>
                  <text x="478" y="114" fontSize="11" fontWeight="800" fill="#244019">RS256(H.P, privKey)</text>
                  <text x="478" y="138" fontSize="10.5" fontWeight="700" fill="#2a2622">Check via JWKS k-2</text>
                  <text x="478" y="160" fontSize="10.5" fontWeight="700" fill="#2a2622">1-byte edit → 401</text>
                  <text x="478" y="184" fontSize="9.4" fontWeight="800" fill="#244019">Tamper-proof seal ✓</text>

                  <rect x="116" y="220" width="448" height="26" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="236" textAnchor="middle" fontSize="9.7" fontWeight="800" fill="#6b4910">
                    Header.Payload.Signature — signed (not encrypted), so never put passwords inside Payload
                  </text>
                </>
              )}

              {/* STEP 4: ROTATION & REVOKE */}
              {idx === 3 && (
                <>
                  <path d="M 168 118 L 256 118" stroke="#6b4910" strokeWidth="2.4" fill="none" />
                  <path d="M 424 118 L 512 118" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 168 118 L 256 118" />
                  </circle>
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 424 118 L 512 118" />
                  </circle>

                  <rect x="22" y="46" width="146" height="144" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/auth/jwt-token.jpg" x="61" y="56" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="95" y="142" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Client Refresh</text>
                  <text x="95" y="160" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">Sends R1 cookie</text>

                  <rect x="256" y="46" width="168" height="144" rx="15" fill="#fff3d6" stroke="#6b4910" strokeWidth="2.4" />
                  <image href="/icons/storage/server-node.jpg" x="306" y="56" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="142" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">Auth Server</text>
                  <text x="340" y="160" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">R1 → R2 + 10 min JWT</text>

                  <rect x="512" y="46" width="146" height="144" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <image href="/icons/acid/ledger.jpg" x="551" y="56" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="585" y="142" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#a8402f">Redis Denylist</text>
                  <text x="585" y="160" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">1 ms jti revoke ✓</text>

                  <rect x="172" y="88" width="80" height="20" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="212" y="101" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">R1 → R2</text>
                  <rect x="428" y="88" width="80" height="20" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="468" y="101" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">1 ms jti</text>

                  <rect x="98" y="216" width="484" height="26" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="340" y="232" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7c271b">
                    10 min JWT window + R1 → R2 rotation (replay kills family) + 1 ms Redis denylist for urgent bans
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Session and JWT steps">
                {SESSION_STEPS.map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={`${s.pill} ${s.pillCompact}`}
                    aria-pressed={idx === i}
                    onClick={() => pick(i)}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Client / Bearer</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Verified / Redis</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />JWKS / Payload</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Revoke / Denylist</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SESSION_STEPS.map((st, i) => (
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
 * 3. STEP 3 — OAUTH 2.0 + OIDC + PKCE FLOW (moments: 4)
 * ========================================================================== */

const OAUTH_STEPS = [
  {
    pill: "1 · Redirect + State",
    state: "CSRF state=xyz",
    tone: "info" as const,
    note: "App redirects the browser to the Auth Server with a random state=xyz nonce. When redirected back, App verifies state matches to block login Cross-Site Request Forgery (CSRF) attacks.",
    anchor: { x: 339, y: 48 },
  },
  {
    pill: "2 · PKCE Challenge",
    state: "S256(V) locked",
    tone: "warn" as const,
    note: "With Proof Key for Code Exchange (PKCE), before redirecting, App creates secret verifier V and sends only challenge=S256(V) (SHA-256 hash). Auth Server saves S256(V) and returns a one-time code=abc.",
    anchor: { x: 96, y: 48 },
  },
  {
    pill: "3 · Code Exchange",
    state: "code=abc + V → tokens",
    tone: "ok" as const,
    note: "App sends code=abc plus raw verifier V to POST /token. Auth Server checks S256(V) matches the stored Proof Key for Code Exchange (PKCE) challenge and mints id_token + access_token.",
    anchor: { x: 339, y: 48 },
  },
  {
    pill: "4 · ID vs Access Token",
    state: "id_token ≠ API token",
    tone: "db" as const,
    note: "OpenID Connect (OIDC) id_token stays inside the App to show user profile (who logged in). Open Authorization (OAuth) access_token is sent to API Server with audience (aud: orders-api) and narrow scopes like orders:read.",
    anchor: { x: 582, y: 48 },
  },
];

export function AuthOauthScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), OAUTH_STEPS.length - 1);
  const step = OAUTH_STEPS[idx];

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
          Trace Open Authorization (OAuth 2.0) + OpenID Connect (OIDC) Authorization Code with Proof Key for Code Exchange (PKCE) end to end — see how state stops Cross-Site Request Forgery (CSRF), S256(V) protects code=abc, and id_token never leaks to APIs.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Browser / App ↔ Auth Server ↔ API Server</span>
            <span className={s.stageBadge} data-tone={step.tone}>{step.state}</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="OAuth 2.0 and OIDC flow with state CSRF check, PKCE S256 verifier, code exchange, and ID versus Access token">
              {/* Dynamic PanelLink anchor flush on top center rim */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires */}
              <path
                d="M 172 114 L 265 114"
                stroke={idx <= 2 ? "#1e3568" : "#d6cfc4"}
                strokeWidth={idx <= 2 ? "2.4" : "1.5"}
                fill="none"
              />
              <path
                d="M 415 114 L 508 114"
                stroke="#d6cfc4"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                fill="none"
              />
              <path
                d="M 97 194 L 97 224 L 583 224 L 583 194"
                stroke={idx === 3 ? "#244019" : "#d6cfc4"}
                strokeWidth={idx === 3 ? "2.4" : "1.5"}
                strokeDasharray={idx === 3 ? undefined : "4 4"}
                fill="none"
              />

              {/* Animated packets BEFORE status pills */}
              {idx === 0 && (
                <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 172 114 L 265 114" />
                </circle>
              )}
              {idx === 1 && (
                <>
                  <circle r="4.5" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 172 114 L 265 114" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 265 114 L 172 114" />
                  </circle>
                </>
              )}
              {idx === 2 && (
                <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 172 114 L 265 114" />
                </circle>
              )}
              {idx === 3 && (
                <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.5s" path="M 97 194 L 97 224 L 583 224 L 583 194" />
                </circle>
              )}

              {/* Node 1: Browser / App */}
              <rect
                x="22"
                y="48"
                width="150"
                height="146"
                rx="15"
                fill="#dfebf9"
                stroke={idx === 1 ? "#1e3568" : "#2a2622"}
                strokeWidth={idx === 1 ? "2.4" : "1.8"}
              />
              <image href="/icons/auth/id-badge.jpg" x="63" y="58" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
              <text x="97" y="144" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Browser / App</text>
              <text x="97" y="162" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">
                {idx === 0 ? "Saves state=xyz" : idx === 1 ? "Holds secret V" : idx === 2 ? "Posts code=abc+V" : "Keeps id_token"}
              </text>
              <text x="97" y="178" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">
                {idx === 3 ? "UI profile only ✓" : "OAuth Client"}
              </text>

              {/* Node 2: Auth Server */}
              <rect
                x="265"
                y="48"
                width="150"
                height="146"
                rx="15"
                fill="#fff3d6"
                stroke={idx === 0 || idx === 2 ? "#6b4910" : "#2a2622"}
                strokeWidth={idx === 0 || idx === 2 ? "2.4" : "1.8"}
              />
              <image href="/icons/auth/jwt-token.jpg" x="306" y="58" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
              <text x="340" y="144" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Auth Server</text>
              <text x="340" y="162" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">
                {idx === 0 ? "Login + consent" : idx === 1 ? "Stores S256(V)" : idx === 2 ? "Checks S256(V) ✓" : "Minted both tokens"}
              </text>
              <text x="340" y="178" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                {idx === 1 ? "Returns code=abc" : idx === 2 ? "Issues JWT pair" : "OIDC Provider"}
              </text>

              {/* Node 3: API Server */}
              <rect
                x="508"
                y="48"
                width="150"
                height="146"
                rx="15"
                fill="#e2f2d7"
                stroke={idx === 3 ? "#244019" : "#2a2622"}
                strokeWidth={idx === 3 ? "2.4" : "1.8"}
              />
              <image href="/icons/storage/server-node.jpg" x="549" y="58" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
              <text x="583" y="144" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">API Server</text>
              <text x="583" y="162" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">
                {idx === 3 ? "Accepts access_token" : "Waiting for call"}
              </text>
              <text x="583" y="178" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                {idx === 3 ? "aud: orders-api ✓" : "Resource Server"}
              </text>

              {/* Status pills painted AFTER animated dots */}
              {idx === 0 && (
                <>
                  <rect x="175" y="84" width="87" height="20" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="218" y="97" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">state=xyz</text>
                  <rect x="150" y="212" width="380" height="24" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="227" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">
                    Callback must echo exact state=xyz — mismatch rejects CSRF login
                  </text>
                </>
              )}
              {idx === 1 && (
                <>
                  <rect x="175" y="84" width="87" height="20" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="218" y="97" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">S256(V)</text>
                  <rect x="175" y="124" width="87" height="20" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="218" y="137" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">code=abc</text>
                  <rect x="140" y="212" width="400" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="227" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    Stolen code=abc is useless without secret verifier V locked inside the App
                  </text>
                </>
              )}
              {idx === 2 && (
                <>
                  <rect x="172" y="84" width="92" height="20" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="218" y="97" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">code=abc + V</text>
                  <rect x="136" y="212" width="408" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="227" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                    POST /token verifies S256(V) ✓ → mints id_token + access_token
                  </text>
                </>
              )}
              {idx === 3 && (
                <>
                  <rect x="172" y="212" width="336" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="227" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                    Bearer access_token → API (id_token stays in Browser / App)
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="OAuth and PKCE steps">
                {OAUTH_STEPS.map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={`${s.pill} ${s.pillCompact}`}
                    aria-pressed={idx === i}
                    onClick={() => pick(i)}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Browser / App</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Auth Server (PKCE)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />API Server (Access token)</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {OAUTH_STEPS.map((st, i) => (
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
 * 4. STEP 4 — 401 vs 403, RBAC, ABAC / IDOR & mTLS (moments: 4)
 * ========================================================================== */

const RBAC_STEPS = [
  {
    pill: "1 · 401 vs 403",
    state: "8/100 401 · 12/100 403",
    tone: "warn" as const,
    note: "Out of 100 calls, Gateway rejects 8/100 missing or expired tokens with 401 Unauthorized (Authentication / AuthN). Orders Service blocks 12/100 unauthorized actions with 403 Forbidden (Authorization / AuthZ), and 80/100 succeed (200 OK).",
    anchor: { x: 301, y: 50 },
  },
  {
    pill: "2 · RBAC & Scopes",
    state: "Role + scope gate",
    tone: "info" as const,
    note: "Customer 42 holds Role-Based Access Control (RBAC) role: customer and Open Authorization (OAuth) scope: orders:read. Policy Gate allows GET /orders (200 OK) but blocks DELETE /users (403 Forbidden).",
    anchor: { x: 339, y: 50 },
  },
  {
    pill: "3 · ABAC & IDOR Fix",
    state: "0% IDOR leak",
    tone: "bad" as const,
    note: "Customer 42 owns order 9001, while customer 77 owns order 9002. Without owner_id === sub (subject / user ID), 12% of calls leak other users' orders — an Insecure Direct Object Reference (IDOR) bug. With Attribute-Based Access Control (ABAC) ownership checks, all 12/100 return 403 Forbidden.",
    anchor: { x: 328, y: 50 },
  },
  {
    pill: "4 · Service mTLS",
    state: "10 spoofed blocked",
    tone: "ok" as const,
    note: "Inside the Virtual Private Cloud (VPC), Billing Service enforces Mutual Transport Layer Security (mTLS). Valid Orders pods pass with signed X.509 certs, while 10 spoofed internal calls without Transport Layer Security (TLS) client certs are dropped immediately.",
    anchor: { x: 547, y: 44 },
  },
];

export function AuthRbacScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), RBAC_STEPS.length - 1);
  const step = RBAC_STEPS[idx];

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
          Separate Gateway 401 Unauthorized checks from Service 403 Forbidden checks — enforce Role-Based Access Control (RBAC) scopes, stop Insecure Direct Object Reference (IDOR) leaks between customer 42 and 77, and block spoofed internal calls with Mutual Transport Layer Security (mTLS).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Authorization Gates, IDOR Defense &amp; mTLS</span>
            <span className={s.stageBadge} data-tone={step.tone}>{step.state}</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="401 versus 403 status codes, RBAC scopes, ABAC IDOR ownership check, and mutual TLS between services">
              {/* Dynamic PanelLink anchor flush on top center rim */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: 401 vs 403 */}
              {idx === 0 && (
                <>
                  <path d="M 152 120 L 224 120" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 380 120 L 464 120" stroke="#244019" strokeWidth="2.4" fill="none" />

                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 152 120 L 224 120" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 380 120 L 464 120" />
                  </circle>

                  <rect x="20" y="50" width="132" height="140" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/auth/id-badge.jpg" x="54" y="60" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="86" y="142" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">100 Requests</text>
                  <text x="86" y="160" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Mixed callers</text>

                  <rect x="224" y="50" width="156" height="140" rx="15" fill="#fff3d6" stroke="#6b4910" strokeWidth="2.4" />
                  <image href="/icons/storage/server-node.jpg" x="270" y="60" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="302" y="142" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">API Gateway</text>
                  <text x="302" y="160" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">8/100 → 401 AuthN</text>

                  <rect x="464" y="50" width="196" height="140" rx="15" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/auth/role-shield.jpg" x="530" y="60" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="562" y="142" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Orders Service</text>
                  <text x="562" y="160" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">12/100 → 403 AuthZ</text>
                  <text x="562" y="176" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">80/100 → 200 OK ✓</text>

                  <rect x="118" y="216" width="444" height="26" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="232" textAnchor="middle" fontSize="9.7" fontWeight="800" fill="#6b4910">
                    401 = Who are you? (bad/missing token) · 403 = Known user, not allowed!
                  </text>
                </>
              )}

              {/* STEP 2: RBAC & SCOPES */}
              {idx === 1 && (
                <>
                  <path d="M 190 120 L 254 120" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <path d="M 426 102 L 486 84" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 426 138 L 486 158" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 190 120 L 254 120" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 426 102 L 486 84" />
                  </circle>

                  <rect x="20" y="50" width="170" height="142" rx="15" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/auth/jwt-token.jpg" x="73" y="58" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="105" y="138" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">sub: 42 Claims</text>
                  <text x="105" y="156" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">role: customer</text>
                  <text x="105" y="172" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f3285">scope: orders:read</text>

                  <rect x="254" y="50" width="172" height="142" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="2.4" />
                  <image href="/icons/auth/role-shield.jpg" x="308" y="58" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="138" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">RBAC + Scope Gate</text>
                  <text x="340" y="158" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Match role &amp; scope</text>

                  <rect x="486" y="54" width="174" height="58" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="573" y="79" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">GET /orders</text>
                  <text x="573" y="98" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">200 OK · Allowed ✓</text>

                  <rect x="486" y="130" width="174" height="58" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="573" y="155" textAnchor="middle" fontSize="11" fontWeight="800" fill="#a8402f">DELETE /users</text>
                  <text x="573" y="174" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">403 Forbidden ✕</text>

                  <rect x="136" y="216" width="408" height="26" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="232" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">
                    RBAC gates what role can do; OAuth scopes narrow what a specific app token can do
                  </text>
                </>
              )}

              {/* STEP 3: ABAC & IDOR FIX */}
              {idx === 2 && (
                <>
                  <path d="M 166 120 L 236 120" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 422 98 L 492 98" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 422 146 L 492 146" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 166 120 L 236 120" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 422 98 L 492 98" />
                  </circle>

                  <rect x="20" y="50" width="146" height="142" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/auth/id-badge.jpg" x="61" y="58" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="93" y="138" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Customer 42</text>
                  <text x="93" y="156" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#244019">Asks order 9001 ✓</text>
                  <text x="93" y="172" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#a8402f">Asks order 9002 ✕</text>

                  <rect x="236" y="50" width="186" height="142" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.4" />
                  <image href="/icons/auth/role-shield.jpg" x="297" y="58" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="329" y="138" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#a8402f">ABAC Owner Check</text>
                  <text x="329" y="156" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">row.owner_id === sub</text>
                  <text x="329" y="172" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#a8402f">77 !== 42 → 403</text>

                  <rect x="492" y="50" width="168" height="142" rx="15" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/acid/ledger.jpg" x="544" y="58" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="576" y="138" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">Orders DB</text>
                  <text x="576" y="156" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">9001 (owner 42) → 200</text>
                  <text x="576" y="172" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">9002 (owner 77) → 403</text>

                  <rect x="86" y="216" width="508" height="26" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="340" y="232" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7c271b">
                    No owner check = 12% IDOR leak · With ABAC owner_id check = 12/100 blocked (403) ✓
                  </text>
                </>
              )}

              {/* STEP 4: SERVICE mTLS */}
              {idx === 3 && (
                <>
                  <path d="M 232 82 L 436 98" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 232 174 L 348 164" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 232 82 L 436 98" />
                  </circle>
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.6s" path="M 232 174 L 348 164" />
                  </circle>

                  {/* Valid internal caller */}
                  <rect x="22" y="42" width="210" height="76" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="34" y="54" width="52" height="52" style={{ mixBlendMode: "multiply" }} />
                  <text x="96" y="74" fontSize="11.5" fontWeight="800" fill="#244019">Orders Service</text>
                  <text x="96" y="92" fontSize="9.4" fontWeight="700" fill="#244019">Valid X.509 cert ✓</text>

                  {/* Spoofed internal caller */}
                  <rect x="22" y="138" width="210" height="76" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <image href="/icons/auth/id-badge.jpg" x="34" y="150" width="52" height="52" style={{ mixBlendMode: "multiply" }} />
                  <text x="96" y="170" fontSize="11.5" fontWeight="800" fill="#a8402f">Rogue Pod</text>
                  <text x="96" y="188" fontSize="9.4" fontWeight="800" fill="#a8402f">10 spoofed calls ✕</text>

                  {/* Block badge */}
                  <rect x="308" y="150" width="114" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="365" y="165" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">10 blocked (TLS) ✕</text>

                  {/* Right: Billing Service with mTLS */}
                  <rect x="436" y="44" width="224" height="168" rx="16" fill="#dfebf9" stroke="#1e3568" strokeWidth="2.4" />
                  <image href="/icons/auth/role-shield.jpg" x="514" y="58" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="548" y="144" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Billing Service (mTLS)</text>
                  <text x="548" y="162" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Verifies both TLS certs</text>
                  <rect x="470" y="174" width="156" height="22" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="548" y="188" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Zero spoofed calls ✓</text>

                  <rect x="134" y="226" width="412" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="241" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                    Internal network is never trusted blindly — mTLS proves service identity automatically
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Authorization and mTLS steps">
                {RBAC_STEPS.map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={`${s.pill} ${s.pillCompact}`}
                    aria-pressed={idx === i}
                    onClick={() => pick(i)}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />401 Gateway</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />403 / IDOR / Blocked</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />200 OK / Verified</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />mTLS Service</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {RBAC_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT AUTH PATTERN (moments: 4)
 * ========================================================================== */

const AUTH_CHOOSE_CASES = [
  {
    id: "web",
    title: "1 · Web login",
    signal: "Same-origin SaaS dashboard or checkout in a browser",
    winner: "cookie" as const,
    winnerTone: "ok" as const,
    winnerLabel: "Session Cookie",
    winnerTools: "HttpOnly + Secure + Redis",
    why: "Browsers send HttpOnly; Secure; SameSite=Lax cookies automatically without exposing tokens to JavaScript (blocking Cross-Site Scripting / XSS) — and deleting the Redis key revokes access in 1 ms.",
    watchOut: "Add Cross-Site Request Forgery (CSRF) protection (SameSite=Lax + CSRF token on state-changing POSTs) for form routes, plus Multi-Factor Authentication (MFA) or passkeys.",
    cookieNote: "Winner! XSS-safe cookie + instant Redis logout",
    pkceNote: "Extra token plumbing for same-origin web apps",
    scopedNote: "Built for third-party delegation, not first-party login",
    mtlsNote: "Browsers do not manage rotating service certs",
  },
  {
    id: "mobile",
    title: "2 · Mobile app",
    signal: "iOS / Android app calling multiple backend APIs",
    winner: "pkce" as const,
    winnerTone: "info" as const,
    winnerLabel: "OAuth + PKCE + JWT",
    winnerTools: "S256(V) + 10 min JWT + R1→R2",
    why: "Native apps cannot hide a static client secret. Proof Key for Code Exchange (PKCE) S256(V) protects code=abc, short 10 min JSON Web Tokens (JWTs) verify fast at the Gateway, and R1 → R2 rotation detects stolen refresh tokens.",
    watchOut: "Store refresh tokens in iOS Keychain or Android Keystore — never in plain app preferences.",
    cookieNote: "Cookies are awkward across native mobile HTTP stacks",
    pkceNote: "Winner! PKCE + short JWT + rotating refresh token",
    scopedNote: "Needs PKCE + OIDC user login first",
    mtlsNote: "Cannot ship private mesh certs to consumer phones",
  },
  {
    id: "partner",
    title: "3 · Partner API",
    signal: "Third-party app reading only user orders on their behalf",
    winner: "scoped" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Scoped OAuth Token",
    winnerTools: "scope: orders:read + aud check",
    why: "Users never share their password with the partner. Open Authorization (OAuth) grants a narrow access_token (orders:read) so even if the partner is breached, billing and admin routes stay safe.",
    watchOut: "Always validate token audience (aud) and scope on every endpoint — never accept an OpenID Connect (OIDC) id_token at an API.",
    cookieNote: "Third-party servers cannot share your first-party cookies",
    pkceNote: "Add narrow scopes so partner gets least privilege",
    scopedNote: "Winner! Least-privilege scope + revocable grant",
    mtlsNote: "Overkill unless B2B banking demands client certs",
  },
  {
    id: "service",
    title: "4 · Service-to-service",
    signal: "Internal Orders pod calling Billing Service in the cluster",
    winner: "mtls" as const,
    winnerTone: "db" as const,
    winnerLabel: "Mutual TLS (mTLS)",
    winnerTools: "X.509 Service Certs (SPIFFE)",
    why: "No human is logging in. Mutual Transport Layer Security (mTLS) authenticates both pods with short-lived auto-rotated certificates inside the Virtual Private Cloud (VPC), blocking spoofed internal traffic with zero user-session overhead.",
    watchOut: "Pair Mutual Transport Layer Security (mTLS) with a service-level allowlist so a compromised Marketing pod cannot call Billing.",
    cookieNote: "No browser or human session exists between pods",
    pkceNote: "Interactive browser redirects make no sense here",
    scopedNote: "Can add OAuth client_credentials, but mTLS secures transport too",
    mtlsNote: "Winner! Cryptographic pod identity + encrypted wire",
  },
] as const;

export function AuthChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), AUTH_CHOOSE_CASES.length - 1);
  const c = AUTH_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "cookie",
      label: "Session Cookie (HttpOnly)",
      icon: "/icons/auth/id-badge.jpg",
      y: 12,
      note: c.cookieNote,
      path: "M 164 110 L 254 110 L 254 34 L 324 34",
      isWin: c.winner === "cookie",
    },
    {
      key: "pkce",
      label: "OAuth + PKCE + Rotating JWT",
      icon: "/icons/auth/jwt-token.jpg",
      y: 62,
      note: c.pkceNote,
      path: "M 164 110 L 254 110 L 254 84 L 324 84",
      isWin: c.winner === "pkce",
    },
    {
      key: "scoped",
      label: "Scoped OAuth Access Token",
      icon: "/icons/storage/server-node.jpg",
      y: 112,
      note: c.scopedNote,
      path: "M 164 110 L 254 110 L 254 134 L 324 134",
      isWin: c.winner === "scoped",
    },
    {
      key: "mtls",
      label: "Mutual TLS (mTLS)",
      icon: "/icons/auth/role-shield.jpg",
      y: 162,
      note: c.mtlsNote,
      path: "M 164 110 L 254 110 L 254 184 L 324 184",
      isWin: c.winner === "mtls",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 everyday client types to the winning authentication flow in 5 seconds — and see why the other options fall short.
        </span>
      </div>

      <div className={s.grid4}>
        {AUTH_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 218" role="img" aria-label={`Comparing authentication patterns for ${c.title}`}>
          {/* Left scenario box */}
          <rect x="16" y="70" width="148" height="80" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="102" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="122" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pick →</text>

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

          {/* Animated packet on winning wire BEFORE pills */}
          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="324"
                y={lane.y}
                width="340"
                height="44"
                rx="11"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image href={lane.icon} x="333" y={lane.y + 5} width="34" height="34" style={{ mixBlendMode: "multiply" }} />
              <text x="376" y={lane.y + 19} fontSize="11" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="376" y={lane.y + 34} fontSize="9.2" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="598" y={lane.y + 11} width="58" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="627" y={lane.y + 25} textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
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
    say: "I separate Authentication (AuthN — who you are) from Authorization (AuthZ — what you may touch): HttpOnly cookies for web, Open Authorization (OAuth) + Proof Key for Code Exchange (PKCE) + short RS256 (RSA + SHA-256) JSON Web Tokens (JWTs) for mobile, Attribute-Based Access Control (ABAC) owner checks in services, and Mutual Transport Layer Security (mTLS) between pods.",
    anchor: { x: 96, y: 64 },
  },
  {
    label: "Q1 · Session vs JWT",
    say: "Point at Sessions & JWT: Use HttpOnly Redis sessions for web login when instant logout matters; use stateless RS256 (RSA + SHA-256) JSON Web Tokens (JWTs) verified via cached JSON Web Key Set (JWKS) keys when multiple APIs need zero-DB edge checks.",
    anchor: { x: 505, y: 20 },
  },
  {
    label: "Q2 · Revoke JWT",
    say: "Point at the Revoke pill: Keep access JSON Web Tokens (JWTs) to 10 minutes, rotate refresh tokens R1 → R2 on every refresh (revoking the family on replay), and check a 1 ms Redis jti (JWT ID) denylist for urgent bans.",
    anchor: { x: 263, y: 34 },
  },
  {
    label: "Q3 · 401 vs 403 / IDOR",
    say: "Point at RBAC, ABAC & mTLS: Gateway returns 401 Unauthorized for missing or bad tokens; Services return 403 Forbidden when Role-Based Access Control (RBAC) role, scope, or Attribute-Based Access Control (ABAC) row owner_id !== token sub (subject / user ID) fails — stopping Insecure Direct Object Reference (IDOR) leaks completely.",
    anchor: { x: 505, y: 248 },
  },
  {
    label: "Q4 · OAuth + PKCE",
    say: "Point at OAuth2 & PKCE: Send state to block login Cross-Site Request Forgery (CSRF) and Proof Key for Code Exchange (PKCE) challenge=S256(V) so stolen code=abc is useless without secret verifier V. Keep OpenID Connect (OIDC) id_token in the app and send only Open Authorization (OAuth) access_token to APIs.",
    anchor: { x: 505, y: 100 },
  },
] as const;

const QA_CARDS = [
  { tab: 1, q: "Q1 · Session cookie vs JWT?", a: "HttpOnly Redis sessions for instant web logout; RS256 (RSA + SHA-256) JSON Web Token (JWT) + JSON Web Key Set (JWKS) for stateless multi-API scale." },
  { tab: 2, q: "Q2 · How do you revoke a stolen JWT?", a: "10 min access Time-To-Live (TTL) + R1 → R2 refresh rotation + 1 ms Redis jti (JWT ID) denylist for urgent bans." },
  { tab: 3, q: "Q3 · 401 vs 403 & how to stop IDOR?", a: "401 Unauthorized at Gateway; 403 Forbidden at Service after checking Role-Based Access Control (RBAC) role, scope, and owner_id === sub (subject / user ID) to stop Insecure Direct Object Reference (IDOR)." },
  { tab: 4, q: "Q4 · Why OAuth + PKCE & ID vs Access?", a: "Proof Key for Code Exchange (PKCE) S256(V) binds code=abc to the app; OpenID Connect (OIDC) id_token stays in app while Open Authorization (OAuth) access_token calls APIs." },
] as const;

const PITCH_30S =
  "I separate Authentication (AuthN) from Authorization (AuthZ) across the stack. For web apps, I default to HttpOnly, Secure, SameSite=Lax session cookies in Redis for instant logout. For mobile, Single-Page Applications (SPAs), and partner APIs, I use Open Authorization (OAuth 2.0) + OpenID Connect (OIDC) with state (blocking Cross-Site Request Forgery / CSRF) and Proof Key for Code Exchange (PKCE) S256(V), keeping id_token in the client and sending short 10-minute RS256 (RSA + SHA-256) JSON Web Token (JWT) access tokens to APIs verified via cached JSON Web Key Set (JWKS) keys — backed by R1 to R2 refresh rotation and a 1 ms Redis denylist for urgent revocations. At runtime, the Gateway returns 401 Unauthorized for bad tokens, services return 403 Forbidden after Role-Based Access Control (RBAC), scope, and Attribute-Based Access Control (ABAC) owner_id checks to stop Insecure Direct Object Reference (IDOR) leaks, and internal services enforce Mutual Transport Layer Security (mTLS).";

const MEMORY_PILLS = [
  "401 Unauthorized (Who?) · 403 Forbidden (May You?)",
  "Web = HttpOnly Redis Cookie (Blocks XSS)",
  "JSON Web Token (JWT) = 10 min + R1→R2 + 1 ms jti (JWT ID)",
  "Proof Key for Code Exchange (PKCE) S256(V) Protects code=abc",
  "Attribute-Based Access Control (ABAC) owner_id Stops IDOR (Insecure Direct Object Reference)",
  "Service-to-Service = Mutual Transport Layer Security (mTLS)",
];

export function AuthInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showSessions = idx === 0 || idx === 1 || idx === 2;
  const showOauth = idx === 0 || idx === 4;
  const showAuthz = idx === 0 || idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Client / Gateway to Sessions &amp; JSON Web Token (JWT), Open Authorization (OAuth 2.0) &amp; Proof Key for Code Exchange (PKCE), and Role-Based / Attribute-Based Access Control (RBAC / ABAC) &amp; Mutual Transport Layer Security (mTLS).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button
              key={t.label}
              type="button"
              className={`${s.pill} ${s.pillCompact}`}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Client Gateway to Sessions and JWT, OAuth2 and PKCE, and RBAC ABAC mTLS">
          {/* Dynamic PanelLink anchor flush on top center rim of active target */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Client / Gateway Hub */}
          <rect
            x="20"
            y="64"
            width="154"
            height="136"
            rx="16"
            fill="#dfebf9"
            stroke={idx === 0 ? "#1e3568" : "#2a2622"}
            strokeWidth={idx === 0 ? "2.3" : "1.8"}
          />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Client / Gateway</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">AuthN &amp; Edge Gate</text>

          {/* Wires from Hub to 3 Branches */}
          <path
            d="M 174 102 L 252 102 L 252 54 L 352 54"
            stroke={idx === 2 ? "#a8402f" : showSessions ? "#7b2541" : "#d6cfc4"}
            strokeWidth={showSessions ? "2.4" : "1.5"}
            strokeDasharray={idx === 2 ? "5 4" : undefined}
            fill="none"
          />
          <path
            d="M 174 132 L 352 132"
            stroke={showOauth ? "#6b4910" : "#d6cfc4"}
            strokeWidth={showOauth ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={showAuthz ? "#244019" : "#d6cfc4"}
            strokeWidth={showAuthz ? "2.4" : "1.5"}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showSessions && idx !== 2 && (
            <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showOauth && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showAuthz && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q2 Revoke JWT pill on Branch 1 wire */}
          {idx === 2 && (
            <g>
              <rect x="184" y="34" width="160" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="264" y="49" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#a8402f">
                10 min + R1→R2 + 1 ms jti
              </text>
            </g>
          )}

          {/* Branch 1: Sessions & JWT */}
          <g opacity={showSessions ? 1 : 0.34}>
            <rect
              x="352"
              y="20"
              width="308"
              height="68"
              rx="14"
              fill="#fde9ef"
              stroke={idx === 1 || idx === 2 ? "#7b2541" : "#2a2622"}
              strokeWidth={idx === 1 || idx === 2 ? "2.3" : "1.6"}
            />
            <image href="/icons/auth/id-badge.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#7b2541">1 · Sessions &amp; JWT</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">HttpOnly Cookie · RS256 JWKS · R1→R2</text>
          </g>

          {/* Branch 2: OAuth2 & PKCE */}
          <g opacity={showOauth ? 1 : 0.34}>
            <rect
              x="352"
              y="100"
              width="308"
              height="68"
              rx="14"
              fill="#fff3d6"
              stroke={idx === 4 ? "#6b4910" : "#2a2622"}
              strokeWidth={idx === 4 ? "2.3" : "1.6"}
            />
            <image href="/icons/auth/jwt-token.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#6b4910">2 · OAuth2 &amp; PKCE</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">state CSRF · S256(V) · ID vs Access</text>
          </g>

          {/* Branch 3: RBAC, ABAC & mTLS */}
          <g opacity={showAuthz ? 1 : 0.34}>
            <rect
              x="352"
              y="180"
              width="308"
              height="68"
              rx="14"
              fill="#e2f2d7"
              stroke={idx === 3 ? "#244019" : "#2a2622"}
              strokeWidth={idx === 3 ? "2.3" : "1.6"}
            />
            <image href="/icons/auth/role-shield.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#244019">3 · RBAC, ABAC &amp; mTLS</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">401 vs 403 · owner_id IDOR · mTLS</text>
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
          <small>Step 1 · Clarify</small>
          <span>Ask: browser login, mobile app, partner API, or service-to-service?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Pick</small>
          <span>HttpOnly session for web · Open Authorization (OAuth) + Proof Key for Code Exchange (PKCE) + JSON Web Token (JWT) for mobile · Mutual Transport Layer Security (mTLS) internally.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Safeguard</small>
          <span>Short 10 min JSON Web Token (JWT) + R1→R2 rotation + 1 ms denylist + Attribute-Based Access Control (ABAC) owner_id check.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Verify JSON Web Token (JWT) signatures at the Gateway for 401 Unauthorized, enforce Role-Based Access Control (RBAC) scopes and row owner_id checks in the service for 403 Forbidden, and rotate refresh tokens to limit stolen token blast radius.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Store a 30-day JSON Web Token (JWT) in localStorage (vulnerable to Cross-Site Scripting / XSS) and trust the Gateway alone — we do not need owner checks or Mutual Transport Layer Security (mTLS) inside our Virtual Private Cloud (VPC).&rdquo;
        </div>
      </div>
    </div>
  );
}
