import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Authentication, Authorization & Identity. The candidate leaves able to separate "who are you" from "may you", map failures to
 * 401 and 403, choose sessions or signed JWTs and state the revocation window, say what a JWT holds and how an API verifies it,
 * walk OAuth code + PKCE and tell the ID token from the access token, place checks (gateway verifies, service authorizes),
 * and pick an identity mechanism per caller.
 * Engines per step (owner's pattern): 1 overview · 2 exchanges + columns · 3 simChapters (2 traces) · 4 exchanges + explain ·
 * 5 PrepSim trace · 6 exchanges + explain · 7 PrepSim live · 8 compare · 9 exchanges + explain recap.
 * All times and numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Access token lifetime used by both traces and the text, in minutes. */
export const ACCESS_MIN = 10;

/** Step 3, chapter 1: refresh rotation and reuse detection. The check recomputes every time shown. */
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

/** Step 3, chapter 2: how long a stolen access token works, with and without a denylist. */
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

/** Step 5: OAuth code + PKCE, 8 frames. */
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

/** Step 7: 100 req/s split. 8 rejected at the gateway, 12 other-customer reads, 80 own reads. */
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

const exchanges = {
  session: {
    name: "Server session",
    caller: "Browser",
    service: "Order API, then session store",
    messages: [
      { direction: "send", label: "GET /orders · Cookie: sid=s-7f3a (fake id)" },
      { direction: "receive", label: "API looked sid up in the session store: user 42, logged in · 200" },
    ],
    takeaway: "One lookup per request. Delete the session and the user is out at once.",
  },
  jwt: {
    name: "Signed JWT",
    caller: "App",
    service: "Order API",
    messages: [
      { direction: "send", label: "GET /orders · Authorization: Bearer eyJ-fake.token.sig" },
      { direction: "receive", label: "API verified the signature and exp locally, no lookup: user 42 · 200" },
    ],
    takeaway: "No shared store to scale. A signed token stays valid until exp, so revoking early needs extra work.",
  },
  verify: {
    name: "Verify a token",
    caller: "Gateway",
    service: "Order API",
    messages: [
      {
        direction: "send",
        label: "Token with kid=k-2 · check iss, aud, exp, then the signature with key k-2 from the JWKS cache",
      },
      { direction: "receive", label: "Valid for orders-api, user 42 · pass the request on, or answer 401" },
    ],
    takeaway: "Four checks and no call to the auth server: signature, issuer, audience, expiry.",
  },
  noToken: {
    name: "No token",
    caller: "Client",
    service: "Order API",
    messages: [
      { direction: "send", label: "GET /orders/9001 · no Authorization header" },
      { direction: "receive", label: "401 Unauthorized · who are you?" },
    ],
    takeaway: "401 means not authenticated: the API does not know who is asking.",
  },
  other: {
    name: "Another customer’s order",
    caller: "Customer 42",
    service: "Order API",
    messages: [
      { direction: "send", label: "GET /orders/9002 · valid token, sub=42" },
      { direction: "receive", label: "403 Forbidden · order 9002 belongs to customer 77" },
    ],
    takeaway: "403 means authenticated but not allowed. Some teams answer 404 so the id is not confirmed.",
  },
  own: {
    name: "Own order",
    caller: "Customer 42",
    service: "Order API",
    messages: [
      { direction: "send", label: "GET /orders/9001 · valid token, sub=42" },
      { direction: "receive", label: "200 OK · order 9001 belongs to customer 42" },
    ],
    takeaway: "Who you are, plus owning the object, equals allowed.",
  },
  web: {
    name: "Web login",
    caller: "Browser",
    service: "Shop backend",
    messages: [
      { direction: "send", label: "POST /login · password over TLS" },
      { direction: "receive", label: "Set-Cookie: sid=s-7f3a; HttpOnly; Secure; SameSite=Lax (fake id)" },
    ],
    takeaway: "JavaScript cannot read an HttpOnly cookie, so an XSS bug cannot copy it.",
  },
  mobile: {
    name: "Mobile app",
    caller: "Mobile app",
    service: "Auth server",
    messages: [
      { direction: "send", label: "POST /token · code + code_verifier" },
      { direction: "receive", label: "access_token (10 min) + refresh_token · store the refresh token in Keychain or Keystore" },
    ],
    takeaway: "PKCE protects the code. The OS secure store protects the refresh token.",
  },
  service: {
    name: "Service to service",
    caller: "Order service",
    service: "Payments service",
    messages: [
      { direction: "send", label: "mTLS handshake: both sides show certificates, then POST /charge" },
      { direction: "receive", label: "Payments knows the caller is the order service · 200" },
    ],
    takeaway: "No human is involved. A machine proves itself with a certificate or a short client-credentials token.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: verify at the edge, authorize at the service",
    wide: true,
    topology: {
      width: 600,
      height: 220,
      nodes: [
        [60, 110, "Clients"],
        [230, 110, "Gateway", "verifies token"],
        [395, 110, "Order API", "checks owner"],
        [540, 40, "Payments", "mTLS"],
        [540, 180, "Orders DB"],
        [230, 35, "Auth server", "JWKS"],
      ],
      edges: [
        [0, 1, "token"],
        [1, 2, "identity"],
        [2, 3, "mTLS"],
        [2, 4],
        [1, 5, "fetch keys", true],
      ],
      description:
        "Clients send a token to the gateway. The gateway verifies it with keys from the auth server’s JWKS and passes the identity on. The Order API checks the owner. Service calls to Payments use mTLS.",
    },
    takeaway: "The gateway verifies, the service authorizes, and services prove themselves with mTLS.",
  },
  {
    name: "Login and refresh",
    topology: {
      nodes: [
        [65, 40, "App"],
        [282, 40, "Auth server", "rotates refresh"],
        [282, 135, "Order API"],
      ],
      edges: [
        [0, 1, "login, refresh"],
        [0, 2, "access token"],
      ],
      description: "The app logs in and refreshes at the auth server, and calls the Order API with a short-lived access token.",
    },
    takeaway: "Access token 10 min; each refresh token works once, and reuse revokes the family.",
  },
  {
    name: "Partner code flow",
    topology: {
      nodes: [
        [65, 40, "Partner app"],
        [282, 40, "Auth server", "consent"],
        [282, 135, "Order API", "scope orders:read"],
      ],
      edges: [
        [0, 1, "code + verifier"],
        [0, 2, "access token"],
      ],
      description: "The partner app trades a code and PKCE verifier for a scoped access token, then calls the Order API with it.",
    },
    takeaway: "The partner gets only the scope the user approved, never the password.",
  },
];

const jwtPicture: ExchangeDiagram = {
  name: "Where the keys come from",
  topology: {
    nodes: [
      [65, 40, "Gateway", "JWKS cache"],
      [282, 40, "Auth server", "publishes JWKS"],
      [65, 135, "Client"],
    ],
    edges: [
      [2, 0, "kid k-2"],
      [0, 1, "fetch keys", true],
    ],
    description:
      "The gateway keeps the auth server’s public keys in a cache. It fetches them again only when it sees an unknown kid.",
  },
  takeaway: "Verifying needs the public key, so the API never calls the auth server per request.",
};

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "Who are you, and what may you touch?",
  overview: {
    title: "How does the shop know who is calling and what they may do?",
    context:
      "The shop has web and mobile login, an order API, a partner app and service-to-service calls. Three questions come up on every request: who is this, what may they do, and whose data is it. Ask who the caller is (human, partner or machine), how fast a stolen credential must stop working, and who runs the login.",
    options: [
      {
        name: "Session cookie",
        interaction: "Server stores the session; browser sends a cookie id.",
        useWhen: "A web app on one domain that needs instant logout.",
        poorFit: "Mobile apps and many services that cannot share one store.",
        example: "Cookie sid=s-7f3a (fake) maps to user 42 in a session store.",
        benefit: "Revoke at once by deleting the session.",
        cost: "A store lookup on every request, and a shared store to scale.",
        limitation: "Hard to hand to a partner or another service.",
      },
      {
        name: "Signed JWT",
        interaction: "Server signs a token; any service verifies it locally.",
        useWhen: "Many services and clients that must verify without a shared store.",
        poorFit: "Cases that need instant revocation with no extra work.",
        example: "An access token signed by auth.shop.com, valid 10 min.",
        benefit: "No lookup and no shared store.",
        cost: "Early revoke needs a short life, refresh rotation or a denylist.",
        limitation: "Signed, not encrypted: do not put secrets inside.",
      },
      {
        name: "OAuth with a partner",
        interaction: "User approves a scoped access token for another app.",
        useWhen: "A third-party app acts for the user without their password.",
        poorFit: "Plain first-party login, where a session is simpler.",
        example: "A partner app gets orders:read after the user taps Allow.",
        benefit: "Least privilege and no shared password.",
        cost: "More moving parts: redirects, scopes, PKCE.",
        limitation: "OAuth grants access. It does not by itself tell the app who logged in; OIDC adds that.",
      },
    ],
    stages: [
      { label: "Login", summary: "Prove who you are with a password, passkey or provider." },
      { label: "Token", summary: "The server issues a session id or signed token." },
      { label: "Verify", summary: "Each API checks the token is real and meant for it." },
      { label: "Authorize", summary: "The service checks this caller may touch this object." },
    ],
    comparisons: [
      {
        label: "Which status code",
        question: "Is the caller unknown, or known but not allowed?",
        cases: [
          {
            situation: "A user pastes order 9002 into the URL. The token is valid, but the order is someone else’s.",
            choice: "403: authenticated, not allowed",
            path: ["Token verified", "Owner is 77, caller is 42", "403"],
            benefit: "The service enforces ownership.",
            cost: "Needs a lookup of the order owner on every request.",
          },
          {
            situation: "The app sends a token that expired a minute ago.",
            choice: "401: not authenticated",
            path: ["Token read", "exp has passed", "401"],
            benefit: "The client knows to refresh or log in again.",
            cost: "Clock skew can reject good tokens, so allow a small leeway.",
          },
        ],
        exercise: {
          prompt:
            "Customer 42 sends a valid token and asks for order 9002, which belongs to customer 77. What should the API return?",
          choices: [
            {
              label: "401 Unauthorized",
              consequence:
                "Wrong. The API knows who 42 is, so it is not an authentication failure. The client would only retry its login.",
            },
            {
              label: "403 Forbidden",
              consequence:
                "Correct. 42 is authenticated but may not read this order. Returning 404 is also a valid policy, so the id is not confirmed.",
            },
            {
              label: "200 with the order",
              consequence: "This is an IDOR bug: logged in was treated as allowed, and one customer reads another’s order.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "<b>Authentication</b> asks who you are. <b>Authorization</b> asks what you may do. Being logged in does not mean being allowed.",
    "Compare three ways to carry identity, then name the status code for two failures. 401 means not authenticated; 403 means authenticated but not allowed.",
  ],
  metrics: { who: ["Authn: who?"], may: ["Authz: may they?"], risk: ["Logged in is not allowed"] },
  learned: 0,
});

export const authnAuthzIdentityLesson: Lesson = {
  slug: "authn-authz-identity",
  title: "Authentication, Authorization & Identity",
  subtitle: "Who are you, may you, and whose data is it",
  level: "Intermediate",
  minutes: 14,
  nodes: [],
  links: [],
  metricsSpec: [
    { id: "who", label: "Authentication", icon: "users" },
    { id: "may", label: "Authorization", icon: "gauge" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Separate authentication from authorization, and 401 from 403",
    "Choose sessions or signed JWTs and state the revocation window",
    "Say what a JWT holds and how an API verifies it",
    "Walk OAuth code + PKCE and tell the ID token from the access token",
    "Verify at the gateway, authorize at the service (RBAC, ABAC, IDOR)",
    "Pick an identity mechanism per caller and store secrets safely",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "Session or JWT",
      tag: "TECHNIQUE",
      title: "Where does the proof of login live?",
      text: [
        "A <b>server session</b> keeps the state on the server: the browser sends an id and the API looks it up. A <b>signed JWT</b> carries the state in the token, and any service verifies it without a lookup.",
        "Open <b>Comparison table</b> and reveal each row. Sessions are easy to revoke. JWTs are easy to scale. The next step shows how to get both.",
      ],
      learned: 1,
      exchanges: [exchanges.session, exchanges.jwt],
      metrics: { who: ["Session or token"], may: ["—"], risk: ["Revocation"] },
      board: {
        mode: "columns",
        prompt: "Session against signed JWT, row by row",
        columns: [
          { id: "session", label: "Server session" },
          { id: "jwt", label: "Signed JWT" },
        ],
        cards: [
          { id: "s1", text: "On the server, in a store", col: "session" },
          { id: "s2", text: "One store lookup", col: "session" },
          { id: "s3", text: "Delete the session: instant", col: "session" },
          { id: "s4", text: "Needs a shared store", col: "session" },
          { id: "s5", text: "HttpOnly Secure cookie", col: "session" },
          { id: "j1", text: "Inside the signed token", col: "jwt" },
          { id: "j2", text: "Local signature check", col: "jwt" },
          { id: "j3", text: "Valid until exp", col: "jwt" },
          { id: "j4", text: "Stateless, scales freely", col: "jwt" },
          { id: "j5", text: "Cookie, not localStorage", col: "jwt" },
        ],
        compare: {
          rows: ["Where state lives", "Cost per request", "Revocation", "Horizontal scaling", "Browser storage"],
          reveal: true,
          guided: true,
          notes: [
            "A session id points at server-side state. A JWT is the state, signed.",
            "A session costs a lookup, often a fast cache. A JWT costs a signature check on the CPU.",
            "Sessions revoke at once. A JWT keeps passing until exp unless you add a denylist.",
            "Every API instance must reach the session store. JWT verifiers need only the public key.",
            "Prefer an HttpOnly Secure SameSite cookie for either. XSS can read localStorage.",
          ],
          summary: {
            title: "Say the difference",
            points: [
              "Session: state on the server, instant revoke, a lookup each time.",
              "JWT: state in the token, no lookup, revoke only by expiry or denylist.",
              "Store either in an HttpOnly Secure SameSite cookie in a browser, not in localStorage.",
            ],
          },
        },
      },
    }),
    base({
      short: "Revocation",
      tag: "TECHNIQUE",
      title: "How long does a stolen token keep working?",
      simChapters: [
        {
          label: "Refresh rotation",
          instruction:
            "Press the arrow through 7 frames. A1 expires at 10:10, R1 rotates to R2, and a replay of R1 at 10:12 revokes the whole family. Watch the Result column.",
          sim: REFRESH_SIM,
        },
        {
          label: "Stolen access token",
          instruction:
            "Press the arrow through 7 frames. The first five show a token stolen at 10:03. The last two replay it with a denylist. Watch Attacker call.",
          sim: WINDOW_SIM,
        },
      ],
      text: [
        "Use a <b>short access token</b> (10 min) and a <b>rotating refresh token</b>. Each refresh token works once. If a used one comes back, the server revokes the whole family.",
        "A signed access token still passes local checks until exp, so a stolen one works for up to <b>10 minutes</b>. A denylist closes that gap at the price of a lookup on every call.",
      ],
      learned: 2,
      metrics: { who: ["Access 10 min"], may: ["—"], risk: ["Up to 10 min"] },
      note: {
        type: "tip",
        title: "Log out everywhere",
        text: "Revoke the refresh family, then wait out the access token or add it to a denylist. Both numbers are illustrative.",
      },
    }),
    base({
      short: "JWT anatomy",
      tag: "TECHNIQUE",
      title: "What is inside a token, and what does the API check?",
      exchanges: [exchanges.verify, jwtPicture],
      explain: [
        {
          label: "What is inside",
          question: "What can anyone who holds the token read?",
          example:
            "Header: {alg: RS256, kid: k-2}. Payload: {sub: 42, iss: auth.shop.com, aud: orders-api, exp: 10:10, scope: orders:read}. Then the signature.",
          reasoning:
            "All of it. A JWT is <b>signed, not encrypted</b>: anyone can decode the payload, so put no secrets inside. The signature only proves nobody changed it.",
        },
        {
          label: "Tampered payload",
          question: "Someone edits sub from 42 to 77. Does the API accept it?",
          example:
            "The API reads kid k-2, takes key k-2 from its cached JWKS and recomputes the signature over header and payload.",
          reasoning:
            "No. The signature no longer matches the changed payload, so the API returns 401. Verification is local: the public key comes from the issuer’s JWKS, with no call per request.",
        },
        {
          label: "Wrong audience, expired",
          question: "A real token has aud payments-api, or exp has passed. Accept it?",
          example: "The signature is valid in both cases. The Order API expects aud orders-api and a time before exp.",
          reasoning:
            "No, 401 in both. aud stops a token meant for Payments being replayed at Orders. exp bounds a stolen token. Allow a few seconds of clock skew leeway.",
        },
        {
          label: "Unknown kid",
          question: "The token names kid k-3, and the cache only has k-1 and k-2.",
          example: "The auth server has rotated its signing key and the gateway has not seen the new one.",
          reasoning:
            "Refetch the JWKS once. If k-3 appears, verify and continue. If it still does not, reject with 401. Limiting it to one refetch stops attackers forcing floods of fetches.",
        },
      ],
      text: [
        "A JWT has a <b>header</b> (alg, kid), a <b>payload</b> (sub, iss, aud, exp, scope) and a <b>signature</b>. It is signed, not encrypted: no secrets inside.",
        "Open <b>Worked example</b> and read four cases. The first shows the contents. The other three show tampering, a wrong aud or expiry, and an unknown kid.",
      ],
      learned: 3,
      metrics: { who: ["sub, iss, aud, exp"], may: ["scope"], risk: ["Signed, not secret"] },
    }),
    base({
      short: "OAuth + PKCE",
      tag: "TECHNIQUE",
      title: "How does a partner or mobile app get a token safely?",
      sim: PKCE_SIM,
      text: [
        "Walk the <b>authorization code flow with PKCE</b> in <b>8 frames</b>. Press the arrow to step through. The user logs in at the auth server and the app gets a code, then trades it for tokens.",
        "PKCE ties the code to a secret only the app knows, so a stolen code fails. <b>OAuth</b> delegates access. <b>OIDC</b> adds login: the id_token says who logged in, and the access_token says what the app may call.",
      ],
      learned: 4,
      metrics: { who: ["id_token: who"], may: ["access_token: what"], risk: ["Stolen code"] },
      note: {
        type: "warn",
        title: "Do not send the ID token to the API",
        text: "The ID token is for the app. The API accepts the access token, whose aud is the API.",
      },
    }),
    base({
      short: "401 and 403",
      tag: "TECHNIQUE",
      title: "Not who you are, but what you may touch",
      exchanges: [exchanges.noToken, exchanges.other, exchanges.own],
      explain: [
        {
          label: "No token",
          question: "A request to GET /orders/9001 has no Authorization header. What happens?",
          example: "The API cannot tell who is asking.",
          reasoning: "401. This is an <b>authentication</b> failure: who are you? The client should log in or refresh.",
        },
        {
          label: "Another’s order",
          question: "Customer 42 has a valid token and asks for order 9002, owned by 77. Which rule decides?",
          example: "The token is real and unexpired. The order row says customerId 77.",
          reasoning:
            "403, or 404 by policy. This is an <b>ABAC</b> rule: allow only when <b>order.customerId == token.sub</b>. Doing this check per object is called object-level authorization, and skipping it is an <b>IDOR</b> bug.",
        },
        {
          label: "Own order",
          question: "Customer 42 asks for order 9001, which they own. What is returned?",
          example: "The token is valid, sub is 42, and order 9001 has customerId 42.",
          reasoning:
            "200. Authentication and authorization both pass. Two questions, two checks, and the second one needs the order.",
        },
        {
          label: "Role and scope",
          question: "A support agent reads any order. A partner token has only orders:read and sends POST. Results?",
          example: "The agent token has role support-agent. The partner token has scope orders:read.",
          reasoning:
            "The agent gets 200 by <b>RBAC</b>: a role grants a whole class of access. The partner gets 403 on POST: the scope does not cover writes. Roles are coarse, attributes are fine-grained, and real systems use both.",
        },
      ],
      text: [
        "Four cases, one question each: <b>who are you</b> (401) and <b>may you</b> (403 or 200). A role (RBAC) can grant broad access, an attribute such as the owner (ABAC) limits it per object, and a scope limits what a token may do.",
        "Open <b>Worked example</b> and read the four cases. Hiding ids or using UUIDs does not fix IDOR: the service must still check the owner.",
      ],
      learned: 5,
      metrics: { who: ["401 = unknown"], may: ["403 = not allowed"], risk: ["IDOR"] },
    }),
    base({
      short: "Where to check",
      tag: "TECHNIQUE",
      title: "The gateway verifies, the service authorizes",
      sim: WHERE_SIM,
      text: [
        "Of <b>100 requests per second</b> (illustrative), 8 have no or an expired token, 12 are valid tokens for another customer’s order, and 80 are the customer’s own. Try the three switches. Only one is on at a time.",
        "With <b>Service ownership check OFF</b>, the 12 return 200 and <b>Cross-customer reads</b> shows 12%. A gateway can verify a token, but only the service knows who owns an order. <b>Payments accepts any caller (no mTLS)</b> shows why services need their own identity.",
      ],
      learned: 5,
      metrics: { who: ["Gateway: 401"], may: ["Service: 403"], risk: ["12% leak if OFF"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which identity mechanism for which caller?",
      compare: {
        subject: "The shop",
        question: "Who is calling, and where does the credential live?",
        cases: [
          {
            title: "Web login",
            signal: "Browser on the shop’s own domain",
            bestFit: "Session cookie (HttpOnly, Secure, SameSite)",
            situation:
              "Customers log in on the shop website. Passwords are stored with salted Argon2id or bcrypt, never plain SHA-256.",
            rationale:
              "JavaScript cannot read an HttpOnly cookie, while XSS can read localStorage. SameSite limits CSRF. Accept a session store and a lookup per request. Add MFA or passkeys for phishing-resistant login.",
            reconsider: "If many other services must verify the login, issue a short JWT from a backend for frontend.",
            exchange: exchanges.web,
          },
          {
            title: "Mobile app",
            signal: "App on a customer’s phone",
            bestFit: "Code + PKCE, refresh token in Keychain or Keystore",
            situation: "The shop’s own iOS and Android apps call the Order API.",
            rationale:
              "A phone app cannot keep a client secret, so PKCE protects the code. Short access tokens plus a rotating refresh token limit theft. Accept the refresh-token plumbing.",
            reconsider: "If the app is only a web view of the shop, use the web cookie.",
            exchange: exchanges.mobile,
          },
          {
            title: "Partner app",
            signal: "Third party acts for the customer",
            bestFit: "OAuth code flow, scopes, one client per partner",
            situation: "A delivery partner reads orders for customers who approve it.",
            rationale:
              "The customer approves exact scopes such as orders:read. A separate client per partner lets you revoke one without the others. Accept a consent screen and review process.",
            reconsider: "If the partner is a server with no user, use client credentials instead.",
          },
          {
            title: "Service to service",
            signal: "A machine calls a machine, no user",
            bestFit: "mTLS or client credentials",
            situation: "The order service calls Payments inside the cluster.",
            rationale:
              "Both sides show certificates (mTLS), or the caller gets a short client-credentials token. Network location alone is not identity. Accept certificate rotation or a token service.",
            reconsider: "If a mesh already provides mTLS, use its identities and skip custom tokens.",
            exchange: exchanges.service,
          },
        ],
      },
      text: [
        "The caller decides the mechanism. Select each caller and say the cost you accept.",
        "Keep tokens out of localStorage. Store passwords with a slow, salted hash such as Argon2id or bcrypt.",
      ],
      learned: 6,
      metrics: { who: ["Per caller"], may: ["Least scope"], risk: ["Name the cost"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the traces and the live sim show?",
          example:
            "A stolen access token worked from 10:03 to 10:10, 7 minutes, and the cap is 10. With the ownership check OFF, 12 of 100 requests per second leaked (illustrative).",
          reasoning:
            "Short tokens bound the damage and rotation catches a stolen refresh token. A valid token is not permission: the service must check the owner.",
        },
        {
          label: "Decision",
          question: "What would you build for the shop?",
          example: "A web site, mobile apps, a partner app and internal services.",
          reasoning:
            "Cookie sessions for web. Code + PKCE for mobile and partners. A 10-minute JWT access token and a rotating refresh token. The gateway verifies, the service authorizes, and mTLS for services. Passwords with Argon2id.",
        },
        {
          label: "Change the choice",
          question: "What if the access token lived 60 minutes?",
          example: "Fewer refreshes, but a stolen token works for up to 60 minutes instead of 10 (illustrative).",
          reasoning:
            "Longer life trades security for fewer refresh calls. If you must keep it long, add a denylist for emergency revoke and accept the lookup.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“Authentication is who you are, authorization is what you may do: 401 against 403. I use short JWT access tokens with rotating refresh tokens, so a stolen token lives minutes and refresh reuse revokes the family.”",
          reasoning:
            "Add the placement: “The gateway verifies the signature, aud and exp. The service checks the owner, so one customer cannot read another’s order. Services use mTLS, passwords use Argon2id, MFA or passkeys harden login.” Next: API Gateway & Reverse Proxy Architecture, Rate Limiter, Throttling & Admission Control.",
        },
      ],
      text: [
        "“Authentication is who you are, authorization is what you may do: 401 against 403. I use short access tokens with rotating refresh tokens, so a stolen token lives minutes and refresh reuse revokes the family.”",
        "“The gateway verifies the token. The service checks object ownership, so IDOR is blocked. Partners use OAuth code with PKCE, services use mTLS, and passwords use Argon2id.”",
      ],
      learned: 6,
      metrics: { who: ["Short tokens"], may: ["Check the owner"], risk: ["Revocation window"] },
    }),
  ],
};
