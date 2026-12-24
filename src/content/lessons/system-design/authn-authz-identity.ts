import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Authentication, Authorization & Identity.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 AuthN vs AuthZ · Separate "Who are you?" (AuthN) from "May you?" (AuthZ) and map the identity flow
 *   2 Sessions & JWT · Session cookie vs Signed JWT, JWT anatomy & JWKS, refresh rotation (R1→R2) & denylist
 *   3 OAuth + PKCE   · Redirect + state, PKCE S256(V) challenge, code exchange, and ID token vs Access token
 *   4 Roles & Access · 401 vs 403, RBAC & scopes, ABAC & IDOR ownership fix (42 vs 77), and internal mTLS
 *   5 Choose         · Match Web login, Mobile app, Partner API, and Service-to-service callers
 *   6 Interview      · Interactive whiteboard Q&As covering Session vs JWT, Revoke JWT, 401/403/IDOR, and OAuth + PKCE
 *
 * Preserved exports: ACCESS_MIN, REFRESH_SIM, WINDOW_SIM, PKCE_SIM, WHERE_SIM, authnAuthzIdentityLesson.
 * All times and numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;
const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

/** Access token lifetime used by both traces and the text, in minutes. */
export const ACCESS_MIN = 10;

/** Preserved trace: refresh rotation and reuse detection. */
export const REFRESH_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Refresh rotation and reuse detection (illustrative times)",
  pace: 3,
  vars: [
    { id: "time", label: "Clock" },
    { id: "access", label: "Access token", text: true },
    { id: "refresh", label: "Refresh token", text: true },
    { id: "family", label: "Token family", text: true },
    { id: "verdict", label: "Result", text: true },
  ],
  frames: [
    {
      vars: {
        time: "10:00",
        access: "A1, exp 10:10",
        refresh: "R1, unused",
        family: "F1 active",
        verdict: "Login ok",
      },
      hot: "access",
      note: "<b>10:00</b> Login. The server issues access token <b>A1</b> (valid 10 min, exp 10:10) and refresh token <b>R1</b>.",
    },
    {
      vars: {
        time: "10:10",
        access: "A1 expired",
        refresh: "R1 sent",
        family: "F1 active",
        verdict: "A1 gets 401",
      },
      hot: "access",
      note: "<b>10:10</b> A1 expires. The app sends R1 to the auth server to get a new pair.",
      tone: "warn",
    },
    {
      vars: {
        time: "10:10",
        access: "A2, exp 10:20",
        refresh: "R2 unused, R1 used",
        family: "F1 active",
        verdict: "Rotated",
      },
      hot: "refresh",
      note: "<b>10:10</b> Rotation. The server returns <b>A2</b> (exp 10:20) and <b>R2</b>, and marks <b>R1 as used</b>. Each refresh token works once.",
      tone: "good",
    },
    {
      vars: {
        time: "10:12",
        access: "A2, exp 10:20",
        refresh: "R1 sent again",
        family: "F1 active",
        verdict: "R1 seen twice",
      },
      hot: "refresh",
      note: "Replay: at <b>10:12</b> an attacker who copied R1 sends it. R1 was already used, so someone holds a stolen copy.",
      tone: "bad",
    },
    {
      vars: {
        time: "10:12",
        access: "A2, exp 10:20",
        refresh: "R1 and R2 dead",
        family: "F1 revoked",
        verdict: "R2 stops now",
      },
      hot: "family",
      note: "<b>10:12</b> Reuse detected. The server revokes the whole family F1, so <b>R2 stops working at once</b>. Access tokens are signed and not looked up: if the attacker had refreshed first, the A2 they hold would keep working for its 8 remaining minutes.",
      tone: "bad",
    },
    {
      vars: {
        time: "10:15",
        access: "A2, exp 10:20",
        refresh: "R2 rejected",
        family: "F1 revoked",
        verdict: "A2 still passes",
      },
      hot: "access",
      note: "<b>10:15</b> An API call with A2 still passes the local checks (signature and exp), because revoking the family does not touch access tokens already issued. Only a denylist lookup would stop it earlier.",
      tone: "warn",
    },
    {
      vars: {
        time: "10:20",
        access: "A2 expired",
        refresh: "none valid",
        family: "F1 revoked",
        verdict: "401, log in again",
      },
      hot: "verdict",
      note: "<b>10:20</b> A2 expires and gets 401. The user must log in again, which starts a new family.",
      tone: "good",
    },
  ],
};

/** Preserved trace: how long a stolen access token works, with and without a denylist. */
export const WINDOW_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "A stolen access token, with and without a denylist (illustrative times)",
  pace: 3,
  vars: [
    { id: "time", label: "Clock" },
    { id: "token", label: "Token A1", text: true },
    { id: "call", label: "Attacker call", text: true },
    { id: "deny", label: "Denylist", text: true },
  ],
  frames: [
    {
      vars: { time: "10:00", token: "A1, exp 10:10", call: "none yet", deny: "not checked" },
      hot: "token",
      note: "<b>10:00</b> Login. A1 is valid for 10 minutes.",
    },
    {
      vars: { time: "10:03", token: "A1 copied", call: "none yet", deny: "not checked" },
      hot: "token",
      note: "<b>10:03</b> An attacker copies A1, for example from a log file.",
      tone: "bad",
    },
    {
      vars: { time: "10:05", token: "A1, exp 10:10", call: "200 OK", deny: "not checked" },
      hot: "call",
      note: "<b>10:05</b> The API checks signature, aud and exp locally. All pass, so the attacker gets 200.",
      tone: "bad",
    },
    {
      vars: { time: "10:09", token: "A1, exp 10:10", call: "200 OK", deny: "not checked" },
      hot: "call",
      note: "<b>10:09</b> Still 200. Nothing tells the API that A1 was stolen.",
      tone: "bad",
    },
    {
      vars: { time: "10:10", token: "A1 expired", call: "401", deny: "not checked" },
      hot: "call",
      note: "<b>10:10</b> A1 expires and the attacker gets 401. Window: 10:03 to 10:10, <b>7 minutes</b>. The worst case is a theft right after login: <b>10 minutes</b>.",
      tone: "good",
    },
    {
      vars: { time: "10:04", token: "A1 denied", call: "none yet", deny: "A1 added" },
      hot: "deny",
      note: "Replay with a denylist: at <b>10:04</b> the user taps “Log out everywhere”. The server adds A1 to a denylist.",
      tone: "warn",
    },
    {
      vars: { time: "10:05", token: "A1 denied", call: "401 at once", deny: "checked, hit" },
      hot: "call",
      note: "<b>10:05</b> The API looks A1 up on every request, finds it and returns 401 at once. The cost is one extra lookup per call (about 1 ms, illustrative), and the API is no longer fully stateless.",
      tone: "good",
    },
  ],
};

/** Preserved trace: OAuth code + PKCE, 8 frames. */
export const PKCE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Authorization code + PKCE (illustrative values)",
  pace: 3,
  vars: [
    { id: "msg", label: "Message", text: true },
    { id: "carries", label: "Carries", text: true },
    { id: "holds", label: "App holds", text: true },
  ],
  frames: [
    {
      vars: { msg: "App makes a secret", carries: "nothing sent yet", holds: "V, challenge = S256(V)" },
      hot: "holds",
      note: "<b>1</b> The app makes a random secret <b>V</b> (the verifier) and hashes it: <b>challenge = S256(V)</b>. Only the challenge will leave the app now.",
    },
    {
      vars: {
        msg: "Browser to /authorize",
        carries: "client_id, redirect_uri, scope, state, code_challenge",
        holds: "V, challenge",
      },
      hot: "carries",
      note: "<b>2</b> The app opens the auth server’s /authorize page with its client_id, redirect_uri, scope, a random <b>state</b> and the <b>code_challenge</b>.",
    },
    {
      vars: { msg: "User logs in and consents", carries: "password or passkey, then Allow", holds: "V, challenge" },
      hot: "msg",
      note: "<b>3</b> The user logs in at the auth server, not in the app, and approves the scope. The app never sees the password.",
    },
    {
      vars: { msg: "Redirect to the app", carries: "code=abc, state matched", holds: "V, code abc" },
      hot: "carries",
      note: "<b>4</b> The browser redirects to the app with a one-time <b>code=abc</b>. The app checks that <b>state</b> matches what it sent, which blocks a forged redirect (CSRF on the login).",
    },
    {
      vars: { msg: "App POSTs to /token", carries: "code abc + code_verifier V", holds: "V, code abc" },
      hot: "carries",
      note: "<b>5</b> The app sends the code and the verifier <b>V</b> straight to the /token endpoint.",
    },
    {
      vars: { msg: "Server checks PKCE", carries: "S256(V) equals challenge", holds: "V, code abc" },
      hot: "msg",
      note: "<b>6</b> The server hashes V and compares it with the stored challenge. A thief with only the code has no V, so <b>a stolen code fails</b> here.",
      tone: "good",
    },
    {
      vars: {
        msg: "Tokens returned",
        carries: "access_token (10 min), refresh_token, id_token",
        holds: "three tokens",
      },
      hot: "carries",
      note: "<b>7</b> The server returns an access token (10 min), a refresh token and, because the scope included openid, an <b>id_token</b>.",
      tone: "good",
    },
    {
      vars: { msg: "App calls the Order API", carries: "access_token only", holds: "id_token stays in the app" },
      hot: "carries",
      note: "<b>8</b> <b>id_token</b> = who logged in, for the app (OIDC). <b>access_token</b> = what the app may call, for the API (OAuth). Send the API the access token only.",
      tone: "good",
    },
  ],
};

/** Preserved live sim: 100 req/s split. 8 rejected at the gateway, 12 other-customer reads, 80 own reads. */
export const WHERE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Where each check sits (100 requests per second, illustrative)",
  rate: 2,
  scale: "1 dot ≈ 5 requests",
  nodes: [
    { id: "client", label: "Client", color: "client" },
    { id: "gw", label: "Gateway", sub: "verifies token", color: "lb" },
    { id: "api", label: "Order API", sub: "owner check", color: "server" },
    { id: "db", label: "Orders DB", color: "db" },
    { id: "pay", label: "Payments", sub: "service calls", color: "server" },
  ],
  paths: [
    { id: "rej", label: "No or expired token: 401 at the gateway", weight: 8, hops: ["client", "gw"], ms: 5, tone: "warn" },
    { id: "own", label: "Own order: 200", weight: 80, hops: ["client", "gw", "api", "db"], ms: 40, tone: "good" },
    {
      id: "x403",
      label: "Valid token, another customer’s order: 403 at the service",
      weight: 12,
      hops: ["client", "gw", "api"],
      ms: 20,
      tone: "warn",
    },
    {
      id: "leak",
      label: "Valid token, another customer’s order: 200 (leak)",
      weight: 0,
      hops: ["client", "gw", "api", "db"],
      ms: 40,
      tone: "bad",
    },
    { id: "spoof", label: "Unknown caller reaches Payments", weight: 0, hops: ["client", "pay"], ms: 10, tone: "bad" },
  ],
  counters: [
    { label: "Rejected at gateway (401, %)", value: { path: "rej", as: "pct" } },
    { label: "Blocked at service (403, %)", value: { path: "x403", as: "pct" } },
    { label: "Cross-customer reads (%)", value: { path: "leak", as: "pct" }, warnAbove: 0 },
    { label: "Unknown callers served by Payments (%)", value: { path: "spoof", as: "pct" }, warnAbove: 0 },
  ],
  switches: [
    {
      id: "ownOn",
      label: "Service ownership check ON",
      weights: { rej: 8, own: 80, x403: 12, leak: 0, spoof: 0 },
      note: "The gateway checks the token. The Order API also checks <b>order.customerId == token.sub</b>. Of 100 requests per second, 12 get <b>403</b> and the leak counter stays at 0.",
    },
    {
      id: "ownOff",
      label: "Service ownership check OFF",
      weights: { rej: 8, own: 80, x403: 0, leak: 12, spoof: 0 },
      note: "The token is valid, so the gateway lets it through and nobody checks the owner. Those <b>12</b> requests per second return <b>200</b>: customer 42 reads order 9002 (IDOR). Cross-customer reads shows <b>12%</b>.",
    },
    {
      id: "noMtls",
      label: "Payments accepts any caller (no mTLS)",
      weights: { rej: 8, own: 80, x403: 12, leak: 0, spoof: 10 },
      note: "Here the ownership check stays ON (12 get 403). Without a service identity, Payments cannot tell the Order API from an attacker inside the network, so 10 extra requests per second from an unknown caller are served: <b>9%</b> of 110.",
    },
  ],
};

export const authnAuthzIdentityLesson: Lesson = {
  slug: "authn-authz-identity",
  title: "Authentication, Authorization & Identity",
  subtitle: "Separate who is calling (Authentication) from what they may touch (Authorization) — using sessions, JSON Web Tokens (JWTs), Open Authorization (OAuth) + Proof Key for Code Exchange (PKCE), ownership checks, and Mutual Transport Layer Security (mTLS).",
  level: "Intermediate",
  minutes: 14,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Separate Authentication (AuthN — Who are you? → 401 Unauthorized) from Authorization (AuthZ — May you? → 403 Forbidden)",
    "Compare session cookies and signed JSON Web Tokens (JWTs), verify via JSON Web Key Set (JWKS), and bound revocation with rotation + denylist",
    "Walk Open Authorization (OAuth 2.0) code + Proof Key for Code Exchange (PKCE) (S256 + state) and keep OpenID Connect (OIDC) id_token separate from access_token",
    "Verify tokens at the gateway, enforce Role-Based Access Control (RBAC), scopes, and Attribute-Based Access Control (ABAC) ownership (Insecure Direct Object Reference / IDOR fix) at the service, and use Mutual Transport Layer Security (mTLS) internally",
    "Pick the right identity setup for web, mobile, partner API, and service-to-service callers",
    "Deliver a clear 30-second interview answer with concrete revocation, Insecure Direct Object Reference (IDOR), and Proof Key for Code Exchange (PKCE) reasoning",
  ],
  steps: [
    base({
      short: "AuthN vs AuthZ",
      tag: "PROBLEM",
      title: "Who are you, and what are you allowed to touch?",
      scene: {
        kind: "auth-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Identity pillars",
        moments: [
          {
            label: "1 · Who? (AuthN)",
            html: true,
            text:
              rpPill("Identity proof · 401 Unauthorized if missing", "info") +
              rpFlow("Password / Passkey / Token", "Verified user 42 (or 401 Unauthorized)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Showing your <b>passport at the airport check-in desk</b> — the clerk only wants to know <i>who you really are</i>, not which lounge you can enter.",
              ) +
              rpCard(
                "what",
                "What Authentication (AuthN) does",
                "Proves who is calling using a password (stored with slow, salted <code>Argon2id</code> or <code>bcrypt</code>, never plain SHA-256), a passkey, or a login provider. If the proof is missing or expired, return <code>401 Unauthorized</code>.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Being logged in only proves <i>who</i> you are — it never automatically grants permission to read someone else's order!",
              ),
          },
          {
            label: "2 · May You? (AuthZ)",
            html: true,
            text:
              rpPill("Permission check · 403 Forbidden if denied", "warn") +
              rpFlow("User 42 asks for Order 9002", "Owner is 77 → 403 Forbidden", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Scanning your <b>hotel keycard at Room 9002</b> — the front desk already checked your passport (Authentication / AuthN), but your keycard only opens <i>your own</i> room 9001 (Authorization / AuthZ)!",
              ) +
              rpCard(
                "what",
                "What Authorization (AuthZ) does",
                "Decides what a known user may do: checking their <b>role</b> (<b>RBAC</b> — Role-Based Access Control), token <b>scope</b> (a narrow Open Authorization / OAuth permission tag), or <b>who owns the item</b> (<b>ABAC</b> — Attribute-Based Access Control). If user <code>42</code> asks for customer <code>77</code>'s order <code>9002</code>, return <code>403 Forbidden</code> (or <code>404</code> so the ID isn't confirmed).",
              ) +
              rpCard(
                "good",
                "Big win",
                "Separating <code>401 Unauthorized</code> (unknown caller) from <code>403 Forbidden</code> (known, not allowed) stops cross-customer data leaks — known as <b>IDOR</b> (Insecure Direct Object Reference, peeking at someone else's ID).",
              ),
          },
          {
            label: "3 · Identity Flows",
            html: true,
            text:
              rpPill("Match caller to proof", "ok") +
              rpFlow("Login → Issue proof", "Gateway verifies → Service authorizes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Picking the right pass for each visitor at a stadium: a <b>ticket stub</b> for fans (web cookie), a <b>stamped wristband</b> for mobile VIPs (signed <b>JWT</b> — JSON Web Token — + <b>PKCE</b> — Proof Key for Code Exchange — code lock), and a <b>staff badge</b> for kitchen workers (<b>mTLS</b> — Mutual Transport Layer Security — where both servers show certificates)!",
              ) +
              rpCard(
                "what",
                "The 4 stages on every request",
                "Every system follows the same four steps: <b>1) Login</b> to prove identity, <b>2) Issue</b> a session cookie or signed token, <b>3) Verify</b> it at the gateway, and <b>4) Authorize</b> the specific action inside the service.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this framing",
                "Naming the caller (web, mobile, partner, or internal service) immediately tells you which credential and revocation window you need.",
              ),
          },
        ],
      },
      text: ["Click each pillar to separate Authentication (AuthN — Who?) from Authorization (AuthZ — May you?) and see how identity moves across your system."],
      learned: 1,
    }),

    base({
      short: "Sessions & JWT",
      tag: "TECHNIQUE",
      title: "Session cookies vs signed JWTs — and how to revoke them",
      scene: {
        kind: "auth-sessions",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Sessions & JWT",
        moments: [
          {
            label: "1 · Session Cookie",
            html: true,
            text:
              rpPill("State on server · Instant revoke", "ok") +
              rpFlow("Cookie: sid=s-7f3a", "Lookup in Redis → User 42 · 200", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>coat-check claim ticket</b> — the ticket only has a random number (<code>sid=s-7f3a</code>). The attendant checks the rack on the server to see whose coat it is, and throwing away the rack record logs you out instantly!",
              ) +
              rpCard(
                "what",
                "How it works",
                "The server saves session state in a store (like Redis) and sends an opaque ID in a browser cookie with <code>HttpOnly; Secure; SameSite=Lax</code>. JavaScript cannot read <code>HttpOnly</code>, blocking <b>XSS</b> (Cross-Site Scripting — a malicious script injected into the page) from stealing it, and <code>SameSite=Lax</code> limits <b>CSRF</b> (Cross-Site Request Forgery — a forged request tricked from another website).",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Every API call needs a fast store lookup, and all backend servers must share that session store to scale horizontally.",
              ),
          },
          {
            label: "2 · Signed JWT",
            html: true,
            text:
              rpPill("Stateless · Valid until exp (expiration)", "info") +
              rpFlow("Bearer header.payload.sig", "Verify locally (no DB) → User 42", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>stamped nightclub wristband</b> — any bartender can glance at the UV stamp and expiry time right at the bar without calling the front door!",
              ) +
              rpCard(
                "what",
                "How it works",
                "A <b>JSON Web Token (JWT)</b> carries the user's claims inside the token itself, signed by the auth server. Any service verifies it locally on CPU with zero database lookup — ideal across many microservices.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Because nobody calls the auth server per request, a stolen <b>JWT</b> (JSON Web Token) keeps working until its expiration (<code>exp</code>, e.g. <b>10 minutes</b>). Never store tokens in <code>localStorage</code> where <b>XSS</b> (Cross-Site Scripting) scripts can steal them.",
              ),
          },
          {
            label: "3 · JWT Anatomy & JWKS",
            html: true,
            text:
              rpPill("Signed, NOT encrypted!", "warn") +
              rpFlow("kid=k-2 + RS256 sig", "Check iss, aud, exp via cached JWKS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>wax-sealed postcard</b> — anyone who picks it up can read the message (the payload), so never write passwords on it! The wax seal (<code>RS256</code> — RSA + SHA-256 signature) only proves nobody altered the text.",
              ) +
              rpCard(
                "what",
                "4 local checks per request",
                "A <b>JSON Web Token (JWT)</b> has a <b>header</b> (<code>alg: RS256</code> — RSA + SHA-256, <code>kid: k-2</code> — key ID), a <b>payload</b> (<code>sub: 42</code> — subject / user ID, <code>iss</code> — issuer, <code>aud: orders-api</code> — audience, <code>exp</code> — expiration, <code>scope</code>), and a <b>signature</b>. The gateway caches public keys from the auth server's <b>JWKS</b> (JSON Web Key Set) endpoint and checks signature, <code>iss</code> (issuer), <code>aud</code> (audience), and <code>exp</code> (expiration) locally.",
              ) +
              rpCard(
                "good",
                "Key rotation trick",
                "If a token names an unknown <code>kid</code> (key ID, like <code>k-3</code>), refetch <b>JWKS</b> (JSON Web Key Set) <b>once</b>. If it still isn't there, reject with <code>401 Unauthorized</code> so attackers cannot flood your auth server.",
              ),
          },
          {
            label: "4 · Rotation & Revoke",
            html: true,
            text:
              rpPill("10 min cap · Reuse kills family", "bad") +
              rpFlow("R1 → R2 (replay R1!)", "Revoke family F1 · +1 ms denylist", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>10-minute day pass plus a tear-off voucher book</b> — each voucher (refresh token <code>R1</code>) works only once to get <code>R2</code>. If a thief tries to turn in the already-torn <code>R1</code>, security cancels the whole book (family <code>F1</code>) immediately!",
              ) +
              rpCard(
                "what",
                "Bounding theft & instant logout",
                "Pair a short <b>10-minute</b> access token (<code>A1</code>) with a one-time rotating refresh token (<code>R1→R2</code>). Reusing <code>R1</code> revokes family <code>F1</code> on the spot. A stolen access token still works up to <b>10 minutes</b> (e.g. 7 min if stolen at 10:03) unless you add a Redis <b>denylist</b> (checking <code>jti</code> — JWT ID, ~<b>1 ms</b> lookup per call) for instant “Log out everywhere”.",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Knowing the exact trade-off — short 10-minute expiry + <code>R1→R2</code> family revocation vs a ~1 ms denylist lookup — proves you understand stateless auth.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Session & JWT Lifecycle Flow",
        subtitle: "How a user signs in, receives a cookie or signed JSON Web Token (JWT), gets verified on every API call, and is rotated or revoked safely.",
        chain: ["Sign in", "Issue cookie or JWT", "Verify per call", "Rotate / revoke"],
        items: [
          { badge: "Sign in", label: "Verify password (Argon2id) or passkey", detail: "Auth server checks credentials and confirms user identity.", tone: "info" },
          { badge: "Issue", label: "Mint HttpOnly cookie or 10-min JWT + R1", detail: "Web apps get a SameSite cookie; APIs get RS256 (RSA + SHA-256) access + refresh tokens.", tone: "ok" },
          { badge: "Verify", label: "Lookup session or verify JWKS locally", detail: "Check signature, iss (issuer), aud (audience), and exp (expiration) via JSON Web Key Set (JWKS), plus optional 1 ms denylist.", tone: "info" },
          { badge: "Revoke", label: "Delete session or rotate R1→R2", detail: "Deleting a session logs out instantly; refresh replay revokes family F1.", tone: "warn" },
        ],
      },
      text: ["Step through 1→4 to compare session cookies and signed JSON Web Tokens (JWTs), inspect JSON Web Key Set (JWKS) verification, and see how refresh rotation and denylists limit stolen tokens."],
      learned: 2,
    }),

    base({
      short: "OAuth + PKCE",
      tag: "TECHNIQUE",
      title: "OAuth 2.0 (Open Authorization) + PKCE (Proof Key for Code Exchange): letting apps act for users without passwords",
      scene: {
        kind: "auth-oauth",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "OAuth 2.0 + PKCE",
        moments: [
          {
            label: "1 · Redirect + State",
            html: true,
            text:
              rpPill("No shared password · Blocks CSRF", "info") +
              rpFlow("App → /authorize", "client_id, scope, state, hashed secret", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing a <b>valet key</b> to a parking attendant instead of your house keys — you log in directly at the auth server, approve only <code>orders:read</code>, and the partner app never sees your password!",
              ) +
              rpCard(
                "what",
                "Why the random state matters",
                "The app redirects your browser to <code>/authorize</code> with its <code>client_id</code>, <code>redirect_uri</code>, requested <code>scope</code>, a one-way hashed secret (<code>S256(V)</code>), and a random <code>state</code> value. When the browser returns, matching <code>state</code> blocks forged login redirects (<b>login CSRF</b> — Cross-Site Request Forgery).",
              ) +
              rpCard(
                "good",
                "Big win",
                "Passwords stay strictly inside the auth server, and the user sees a clear consent screen before approving any scope.",
              ),
          },
          {
            label: "2 · PKCE Challenge",
            html: true,
            text:
              rpPill("Protects stolen codes", "ok") +
              rpFlow("Secret V stays in app", "Send only hash S256(V)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dropping off a <b>padlocked box</b> (the hash <code>S256(V)</code>) while keeping the <b>only key</b> (secret <code>V</code>) in your pocket — even if someone grabs the pickup receipt in the hallway, they can't unlock the box!",
              ) +
              rpCard(
                "what",
                "How PKCE works for mobile & SPA apps",
                "Before redirecting, the app creates a random secret <code>V</code> (<i>code_verifier</i>) and sends only its SHA-256 hash <code>S256(V)</code> (<i>code_challenge</i>). Mobile apps and <b>SPAs</b> (Single-Page Applications running in a browser) cannot hide a static client secret, so <b>PKCE</b> (Proof Key for Code Exchange) protects the flow instead.",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "<b>PKCE</b> (Proof Key for Code Exchange) is mandatory in modern <b>OAuth 2.0</b> (Open Authorization) for public clients because malicious apps on the same phone can intercept redirect URLs.",
              ),
          },
          {
            label: "3 · Code Exchange",
            html: true,
            text:
              rpPill("One-time code + verifier", "ok") +
              rpFlow("POST /token (code + V)", "S256(V) == challenge → Tokens", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Walking up to the backstage window with both your <b>one-time claim slip</b> (<code>code=abc</code>) AND the <b>secret key from your pocket</b> (<code>V</code>) to collect your passes!",
              ) +
              rpCard(
                "what",
                "What happens at /token",
                "After the user taps Allow, the browser returns a short-lived one-time <code>code=abc</code>. The app POSTs <code>code=abc</code> plus its secret <code>code_verifier V</code> to <code>/token</code>. The server hashes <code>V</code> and checks that <code>S256(V)</code> matches the stored challenge — a thief with only the code fails right here.",
              ) +
              rpCard(
                "good",
                "Tokens issued",
                "Once <b>PKCE</b> (Proof Key for Code Exchange) passes, the auth server returns a <b>10-minute</b> <code>access_token</code>, a rotating <code>refresh_token</code>, and (if scope included <code>openid</code>) an <b>OIDC</b> (OpenID Connect) <code>id_token</code>.",
              ),
          },
          {
            label: "4 · ID vs Access Token",
            html: true,
            text:
              rpPill("Never send id_token to APIs!", "warn") +
              rpFlow("id_token → App (OIDC)", "access_token → Order API (OAuth)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping your <b>name badge</b> (<code>id_token</code>) for the reception desk to greet you, while showing your <b>security keycard</b> (<code>access_token</code>) to unlock the warehouse door!",
              ) +
              rpCard(
                "what",
                "OAuth vs OpenID Connect (OIDC)",
                "<b>OAuth 2.0</b> (Open Authorization) delegates access: the <code>access_token</code> tells the Order API <i>what</i> the app may call (<code>aud: orders-api</code> — audience, <code>scope: orders:read</code>). <b>OIDC</b> (OpenID Connect) adds login on top: the <code>id_token</code> tells the app <i>who</i> logged in.",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Never send the <code>id_token</code> as a Bearer token to your backend API — its audience (<code>aud</code>) is the client app, not the API!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Open Authorization (OAuth 2.0) Code + Proof Key for Code Exchange (PKCE) Flow",
        subtitle: "How a mobile or partner app gets scoped tokens safely without ever touching the user's password.",
        chain: ["Redirect + S256", "User approves", "Exchange code + verifier", "Use tokens"],
        items: [
          { badge: "Redirect", label: "Send S256(V) challenge + state", detail: "App keeps secret verifier V local and opens /authorize in the browser.", tone: "info" },
          { badge: "Consent", label: "User logs in & approves scope", detail: "Authentication happens directly at the auth server; app never sees the password.", tone: "ok" },
          { badge: "Exchange", label: "POST code=abc + verifier V to /token", detail: "Server checks S256(V) against the stored challenge; a stolen code alone fails.", tone: "ok" },
          { badge: "Use", label: "Keep id_token in app, send access_token to API", detail: "Order API verifies access_token aud (audience) and scope on every request.", tone: "warn" },
        ],
      },
      text: ["Step through 1→4 to trace Open Authorization (OAuth 2.0) with Proof Key for Code Exchange (PKCE) from redirect and state through code exchange to separating OpenID Connect (OIDC) ID tokens from access tokens."],
      learned: 3,
    }),

    base({
      short: "Roles & Access",
      tag: "TECHNIQUE",
      title: "Gateway verifies, service authorizes — stopping IDOR & spoofed calls",
      scene: {
        kind: "auth-rbac",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Roles, ownership & mTLS",
        moments: [
          {
            label: "1 · 401 vs 403",
            html: true,
            text:
              rpPill("Example: 8/100 rejected at edge", "info") +
              rpFlow("No/expired token → 401", "Valid token, wrong owner → 403", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>building lobby guard vs a floor keycard</b> — if you forgot your badge, the lobby stops you (<code>401 Unauthorized</code>: who are you?). If your badge is real but you try to enter the CEO's office, the floor lock says no (<code>403 Forbidden</code>: not allowed)!",
              ) +
              rpCard(
                "what",
                "Where each check sits (example 100 req/s stream)",
                "In an example <b>100 req/s</b> stream, <b>8</b> have a missing or expired token and get <code>401 Unauthorized</code> right at the API Gateway. The remaining 92 carry valid tokens into the Order API: <b>80</b> read their own orders (<code>200</code>) and <b>12</b> try another customer's order (<code>403 Forbidden</code>).",
              ) +
              rpCard(
                "good",
                "Big win",
                "Rejecting bad tokens at the edge saves backend CPU, while returning the exact status code tells clients whether to refresh login (<code>401 Unauthorized</code>) or stop retrying (<code>403 Forbidden</code>).",
              ),
          },
          {
            label: "2 · RBAC & Scopes",
            html: true,
            text:
              rpPill("Coarse roles & token limits", "info") +
              rpFlow("role=support-agent → 200", "scope=orders:read + POST → 403", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>job title plus a visitor pass limit</b> — a hotel manager's role (<b>RBAC</b> — Role-Based Access Control) lets them inspect any room, while a delivery partner's <code>orders:read</code> scope only lets them look, never edit or delete!",
              ) +
              rpCard(
                "what",
                "How RBAC and OAuth scopes work together",
                "<b>RBAC (Role-Based Access Control)</b> grants broad classes of permissions by role (e.g., <code>support-agent</code> reads any order). <b>OAuth</b> (Open Authorization) <b>scopes</b> narrow what a specific token can do (a partner with <code>orders:read</code> gets <code>403 Forbidden</code> on <code>POST</code>).",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Roles are coarse — a normal <code>customer</code> role should never let customer <code>42</code> read customer <code>77</code>'s orders!",
              ),
          },
          {
            label: "3 · ABAC & IDOR Fix",
            html: true,
            text:
              rpPill("Example: 12% leak if OFF!", "bad") +
              rpFlow("GET /orders/9002 (sub=42)", "order.customerId (77) != 42 → 403", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking the <b>name printed on the package before handing it over</b> — just having a valid neighborhood ID doesn't mean you can grab your neighbor's box off the porch!",
              ) +
              rpCard(
                "what",
                "Object-level authorization stops IDOR",
                "A gateway only verifies the token — it doesn't know who owns order <code>9002</code>. The Order API must enforce an <b>ABAC</b> (Attribute-Based Access Control) ownership rule: <code>order.customerId == token.sub</code> (where <code>sub</code> is the caller's subject / user ID — customer <code>42</code> owns <code>9001</code>, customer <code>77</code> owns <code>9002</code>). In our example 100 req/s stream, skipping it leaks <b>12%</b> as an <b>IDOR</b> (Insecure Direct Object Reference) bug.",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Switching to random UUIDs does <i>not</i> fix IDOR — the service must still verify the owner on every single object read or write!",
              ),
          },
          {
            label: "4 · Service mTLS",
            html: true,
            text:
              rpPill("Example: +10 spoofed calls", "warn") +
              rpFlow("Order svc ⇄ Payments", "Mutual TLS certs (both sides prove ID)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two secret agents showing badges to each other</b> before trading briefcases — just being inside the same private office network (your cloud <b>VPC</b> — Virtual Private Cloud) doesn't prove a caller is really the Order service!",
              ) +
              rpCard(
                "what",
                "Regular TLS vs Mutual TLS (mTLS)",
                "In regular HTTPS / <b>TLS</b> (Transport Layer Security), only the <b>server</b> proves who it is; in <b>mTLS</b> (Mutual Transport Layer Security), <b>both sides</b> present certificates so Payments verifies the caller is truly the Order service. Without it, in our example 100 req/s stream, <b>+10 spoofed internal calls/s</b> (<b>9%</b> of 110 req/s) slip straight into Payments.",
              ) +
              rpCard(
                "good",
                "Zero-trust rule",
                "Network location is never identity: authenticate every internal hop — often handled automatically by a <b>service mesh</b> (a networking layer that rotates certificates between services for you).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Layered Verification & Authorization Flow",
        subtitle: "How edge verification, service-level ownership checks, and internal Mutual Transport Layer Security (mTLS) defend every hop of a request.",
        chain: ["Gateway 401", "Check role/scope", "Check owner (IDOR)", "Internal mTLS"],
        items: [
          { badge: "Edge", label: "Gateway verifies token (or 401)", detail: "Checks RS256 (RSA + SHA-256) signature, iss (issuer), aud (audience), and exp (expiration) locally; blocks 8/100 bad requests with 401 Unauthorized.", tone: "info" },
          { badge: "RBAC", label: "Service checks role & token scope", detail: "Role-Based Access Control (RBAC) and Open Authorization (OAuth) scopes (orders:read) ensure staff roles and partner scopes match the action.", tone: "ok" },
          { badge: "Owner", label: "Enforce order.customerId == token.sub", detail: "Attribute-Based Access Control (ABAC) blocks 12/100 cross-customer Insecure Direct Object Reference (IDOR) reads (42 asking for 77's order 9002) with 403 Forbidden.", tone: "warn" },
          { badge: "mTLS", label: "Order API calls Payments over mTLS", detail: "Mutual Transport Layer Security (mTLS) verifies both services' certificates so +10 spoofed internal calls cannot reach Payments.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to see where 401 Unauthorized vs 403 Forbidden checks live, how Role-Based Access Control (RBAC) and Attribute-Based Access Control (ABAC) stop Insecure Direct Object Reference (IDOR) leaks, and why internal calls need Mutual Transport Layer Security (mTLS)."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the right identity mechanism for each caller",
      scene: {
        kind: "auth-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick per caller",
        moments: [
          {
            label: "1 · Web login",
            html: true,
            text:
              rpPill("Session cookie · Instant logout", "ok") +
              rpFlow("Browser on shop.com", "HttpOnly; Secure; SameSite=Lax", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>coat-check ticket on your own website</b> — easy to cancel on the spot, and locked inside a safe browser pocket that page scripts can't touch!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Hash passwords with slow, salted <code>Argon2id</code> or <code>bcrypt</code> (never plain SHA-256), add <b>MFA</b> (Multi-Factor Authentication) or passkeys, and store the session ID in an <code>HttpOnly; Secure; SameSite=Lax</code> cookie — never <code>localStorage</code> where <b>XSS</b> (Cross-Site Scripting) can steal it.",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If many separate microservices need stateless verification, keep the browser cookie at a Backend-for-Frontend (BFF) that mints short 10-minute <b>JWTs</b> (JSON Web Tokens) internally.",
              ),
          },
          {
            label: "2 · Mobile app",
            html: true,
            text:
              rpPill("Code + PKCE · OS Keychain", "info") +
              rpFlow("iOS / Android app", "PKCE S256 + 10 min JWT + rotating R1→R2", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Locking your <b>spare house key in a biometric safe</b> (Keychain / Keystore) while carrying a 10-minute pass for daily errands!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "A phone app cannot keep a client secret, so <b>OAuth</b> (Open Authorization) code + <b>PKCE</b> (Proof Key for Code Exchange, <code>S256(V)</code>) protects the login code. Short <b>10-minute</b> <b>JWT</b> (JSON Web Token) access tokens plus a rotating refresh token (<code>R1→R2</code>) in iOS Keychain / Android Keystore limit theft.",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If the mobile app is just a simple web view of your site, stick with the web session cookie.",
              ),
          },
          {
            label: "3 · Partner API",
            html: true,
            text:
              rpPill("OAuth scopes · 1 client each", "warn") +
              rpFlow("Delivery partner app", "Consent → scope orders:read", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving each delivery company its <b>own separate valet key</b> that only opens the trunk — if one partner misbehaves, you cancel their key without locking out everyone else!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Users approve exact scopes like <code>orders:read</code> via <b>OAuth</b> (Open Authorization) code + <b>PKCE</b> (Proof Key for Code Exchange) without sharing passwords. Giving every partner its own <code>client_id</code> lets you audit and revoke one partner cleanly.",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If a partner backend syncs data with no human user involved, switch to OAuth <b>client credentials</b> (a direct machine-to-machine token request with no human login screen).",
              ),
          },
          {
            label: "4 · Service-to-service",
            html: true,
            text:
              rpPill("mTLS or Client Credentials", "ok") +
              rpFlow("Order API → Payments", "Mutual TLS certs (no human)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>armored trucks exchanging cryptographic badges</b> before transferring cash — no human login screen, just automatic machine proof!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "With <b>mTLS</b> (Mutual Transport Layer Security), both Order API and Payments present short-lived certificates, blocking spoofed internal callers (+10 req/s in our example). Alternatively, use <b>OAuth</b> (Open Authorization) <b>client credentials</b> (a machine-to-machine token request with no human login screen).",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If your cluster already runs a service mesh (like Istio or Linkerd), use its built-in rotating <b>mTLS</b> (Mutual Transport Layer Security) identities instead of rolling custom tokens.",
              ),
          },
        ],
      },
      text: ["Click each caller type to match the right credential, storage, and trade-off for web, mobile, partner, and internal traffic."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Authentication (AuthN), Authorization (AuthZ) & Identity in an interview",
      scene: {
        kind: "auth-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second answer", "ok") +
              rpFlow("Edge 401 · Service 403", "10 min JWT + R1→R2 + PKCE + mTLS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>passport check at the lobby</b> (Gateway <b>AuthN</b> — Authentication → <code>401 Unauthorized</code>), a <b>room keycard check at the door</b> (Service <b>AuthZ</b> — Authorization / <b>IDOR</b> — Insecure Direct Object Reference → <code>403 Forbidden</code>), and <b>staff badges backstage</b> (internal <b>mTLS</b> — Mutual Transport Layer Security)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Authentication (AuthN) asks who you are (<code>401 Unauthorized</code>); Authorization (AuthZ) asks what you may touch (<code>403 Forbidden</code>). For web login I use <code>HttpOnly; Secure; SameSite=Lax</code> session cookies and <code>Argon2id</code> passwords. For APIs and mobile I use Open Authorization (OAuth) code + Proof Key for Code Exchange (PKCE) with 10-minute RS256 (RSA + SHA-256) JSON Web Tokens (JWTs) and rotating refresh tokens (<code>R1→R2</code>, where reuse revokes family <code>F1</code>). The gateway verifies tokens via cached JSON Web Key Set (JWKS) keys, the service enforces owner checks to stop Insecure Direct Object Reference (IDOR), and internal services prove their identity to each other with <b>mTLS</b> (Mutual Transport Layer Security).”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Covers every layer — cookies vs JWT, revocation window, PKCE, 401 vs 403, IDOR, and mTLS — in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Session vs JWT",
            html: true,
            text:
              rpPill("Stateful vs Stateless", "info") +
              rpFlow("Cookie → Instant revoke", "JWT → Local RS256 verify", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>coat-check ticket</b> (session cookie — easy to cancel, needs a rack lookup) versus a <b>UV-stamped wristband</b> (<b>JWT</b> — JSON Web Token — checked on sight with zero lookup, valid until expiry)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Server sessions keep state in Redis, so deleting the session logs a user out instantly at the cost of one lookup per call. Signed <b>JSON Web Tokens (JWTs)</b> verify locally with cached <b>JWKS</b> (JSON Web Key Set) public keys and scale cleanly across services, but stay valid until <code>exp</code> (expiration). In browsers, I store either in an <code>HttpOnly; Secure; SameSite=Lax</code> cookie — never <code>localStorage</code> (which is exposed to Cross-Site Scripting / XSS).”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you choose based on revocation speed and multi-service scaling instead of blindly saying “always JWT”.",
              ),
          },
          {
            label: "Q2 · Revoke JWT",
            html: true,
            text:
              rpPill("10 min cap + 1 ms denylist", "warn") +
              rpFlow("R1 replay → Kill F1", "Emergency logout → 1 ms denylist", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Issuing a <b>10-minute wristband plus one-time vouchers</b> — cancelling the voucher book (<code>F1</code>) stops future renewals, and a clipboard at the door (denylist) kicks someone out mid-song!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A signed <b>JSON Web Token (JWT)</b> passes local checks until <code>exp</code> (expiration), so I keep access tokens short (<b>10 minutes</b>) and pair them with one-time rotating refresh tokens (<code>R1→R2</code>). If a stolen <code>R1</code> is replayed, the auth server revokes the whole family <code>F1</code> immediately. If we need instant “Log out everywhere” inside that 10-minute window, I add a Redis denylist (~<b>1 ms</b> lookup per call).”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “just delete the JWT from the database” — stateless JWTs aren't looked up in a database unless you explicitly add a denylist!",
              ),
          },
          {
            label: "Q3 · 401 vs 403 / IDOR",
            html: true,
            text:
              rpPill("Verify edge · Authorize service", "bad") +
              rpFlow("Bad token → 401", "sub=42 asks for 9002 (77) → 403", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having a <b>valid apartment building fob</b> (passes <code>401 Unauthorized</code>) still shouldn't unlock your neighbor's door (<code>403 Forbidden</code>)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<code>401 Unauthorized</code> means unauthenticated — a missing or expired token caught early at the gateway. <code>403 Forbidden</code> means authenticated but not allowed — enforced inside the owning service. For example, even with a valid token for customer <code>42</code>, the Order API must check <code>order.customerId == token.sub</code> (subject / user ID) before returning order <code>9002</code> (owned by <code>77</code>), or we leak another user's data (an <b>IDOR</b> — Insecure Direct Object Reference — bug). And for internal hops like Order API to Payments, we use <b>service-to-service mTLS</b> (Mutual Transport Layer Security) so spoofed callers inside the network are blocked too.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Thinking the API Gateway or random UUIDs prevent IDOR — only the owning service knows which customer owns which record.",
              ),
          },
          {
            label: "Q4 · OAuth + PKCE",
            html: true,
            text:
              rpPill("S256(V) + ID vs Access", "ok") +
              rpFlow("code + V → /token", "id_token (app) · access_token (API)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Using a <b>padlock hash</b> (<code>S256(V)</code>) so a stolen pickup slip is useless without the pocket key (<code>V</code>), and keeping your <b>name badge</b> (<code>id_token</code>) separate from your <b>warehouse keycard</b> (<code>access_token</code>)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Mobile and <b>SPA</b> (Single-Page Application) apps can't hide a client secret, so we use <b>OAuth</b> (Open Authorization) authorization code + <b>PKCE</b> (Proof Key for Code Exchange): the app sends <code>S256(V)</code> and random <code>state</code> (stopping login <b>CSRF</b> — Cross-Site Request Forgery), then proves possession of secret <code>V</code> at <code>/token</code> so a stolen code fails. Finally, <b>OIDC</b>'s (OpenID Connect) <code>id_token</code> tells the app who logged in, while OAuth's scoped <code>access_token</code> is the only token sent to APIs.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Clearly distinguishing OAuth vs OIDC, PKCE vs state, and ID token vs access token is a classic senior-level signal.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions covering Session vs JWT, JWT revocation, 401/403 & IDOR, and OAuth + PKCE."],
      learned: 6,
    }),
  ],
};
