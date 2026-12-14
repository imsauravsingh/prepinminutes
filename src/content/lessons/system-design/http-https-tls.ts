import type { InfographicSpec } from "@/components/infographic/types";
import type { BoardCard, Lesson, LessonFlow, LessonStep } from "@/components/lessons/types";
import { httpView } from "@/components/lessons/rules/http";
import { httpWorkflow } from "./workflows/http";
import { httpsWorkflow } from "./workflows/https";
import { tlsWorkflow } from "./workflows/tls";
import { compareWorkflow } from "./workflows/http-compare";

/*
 * HTTP, HTTPS & TLS (FND). The language spoken over the connection, and how it's kept private.
 * Engines per step: 1 overview (compare + three workflows + infographic) · 2 diagram · 3 diagram (snooper) · 4 diagram + tap targets
 * · 5 diagram + Try It (rules: http) · 6 comparison · 7 flip · 8 pick · 9 sort · 10 comparison · 11 columns.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const UNKNOWN: LessonStep["metrics"] = { time: ["?", "warn"], rtts: ["?", "warn"], conns: ["?", "warn"], secure: ["?", "warn"] };
const KNOWN: LessonStep["metrics"] = { time: ["150–400 ms"], rtts: ["3–8"], conns: ["1–6"], secure: ["TLS 1.3", "good"] };
const PATH = ["browser", "wifi", "server"];
const GO = (label?: string, count = 2): LessonFlow[] => [
  { from: "browser", to: "wifi", kind: "request", count, speed: 0.45, label },
  { from: "wifi", to: "server", kind: "request", count, speed: 0.45 },
];
const BACK = (label?: string, count = 2): LessonFlow[] => [
  { from: "server", to: "wifi", kind: "response", count, speed: 0.45 },
  { from: "wifi", to: "browser", kind: "response", count, speed: 0.45, label },
];

/** Step 8: headers to sort by job. Exported for the checks. */
export const HEADER_CARDS: BoardCard[] = [
  {
    id: "cc",
    text: "Cache-Control: max-age=3600",
    col: "cache",
    why: "Tells browsers and CDNs how long they may reuse the response.",
  },
  {
    id: "etag",
    text: 'ETag: "v42"',
    col: "cache",
    why: "A version tag. The browser asks “changed since v42?” and may get 304 Not Modified.",
  },
  { id: "auth", text: "Authorization: Bearer eyJ…", col: "auth", why: "Carries the token that says who is calling." },
  { id: "cookie", text: "Cookie: session=abc", col: "auth", why: "Sends the session the server set earlier." },
  { id: "ct", text: "Content-Type: application/json", col: "content", why: "Says what format the body is in." },
  { id: "ce", text: "Content-Encoding: gzip", col: "content", why: "The body is compressed: smaller on the wire." },
  {
    id: "hsts",
    text: "Strict-Transport-Security",
    col: "security",
    why: "Tells the browser: only ever use HTTPS for this site.",
  },
  {
    id: "cors",
    text: "Access-Control-Allow-Origin",
    col: "security",
    why: "CORS: which other websites may call this API from a browser.",
  },
];

/** A small drawing for one side of the infographic: a row of labelled boxes joined by arrows. */
const pic = (label: string, fill: string, words: string[]) =>
  `<svg viewBox="0 0 440 70" aria-label="${label}">${words
    .map(
      (w, i) =>
        `<rect x="${i * 115 + 4}" y="14" width="86" height="40" rx="9" fill="${fill}" stroke="#2a2622" stroke-width="1.5"/>` +
        `<text x="${i * 115 + 47}" y="39" text-anchor="middle" font-size="14" font-weight="700">${w}</text>` +
        (i < words.length - 1 ? `<path d="M${i * 115 + 93} 34h20m-7-6l7 6l-7 6" fill="none" stroke="#2a2622" stroke-width="2"/>` : ""),
    )
    .join("")}</svg>`;

type Chips = [label: string, tip: string][];
/** "What it does" and "how well" for one of the three. */
const lists = (
  tint: "blue" | "pink",
  name: string,
  title: string,
  lead: string,
  does: { words: string[]; chips: Chips },
  well: { words: string[]; chips: Chips },
): InfographicSpec["panels"][number] => ({
  kind: "split",
  tint,
  kicker: `${name} IN TWO LISTS`,
  title,
  lead,
  sides: [
    {
      label: "FUNCTIONAL",
      title: `What ${name} does`,
      sub: "The jobs it takes on.",
      tint: "blue",
      svg: pic(does.words.join(", "), "#cfe0f5", does.words),
      chips: does.chips.map(([label, tip]) => ({ label, tip })),
    },
    {
      label: "NON-FUNCTIONAL",
      title: "How well it does it",
      sub: "The quality you get, and what it costs.",
      tint: "pink",
      svg: pic(well.words.join(", "), "#f5d3e1", well.words),
      chips: well.chips.map(([label, tip]) => ({ label, tip })),
    },
  ],
});

export const HTTP_INFOGRAPHIC: InfographicSpec = {
  domain: "system-design",
  slug: "http-https-tls",
  title: "HTTP, HTTPS & TLS",
  panels: [
    lists(
      "blue",
      "HTTP",
      "HTTP: ask and answer, in the open",
      "The rules for requests and answers. Tap any chip.",
      {
        words: ["request", "answer"],
        chips: [
          ["Sends a request", "A method, a path, headers and sometimes a body."],
          ["Returns an answer", "A status code, headers and a body."],
          ["Controls caching", "Headers say how long a copy may be reused."],
        ],
      },
      {
        words: ["simple", "readable", "open"],
        chips: [
          ["Privacy: none", "Anyone on the path can read it."],
          ["Change check: none", "Anyone on the path can change it."],
          ["Server proof: none", "You cannot be sure who answered."],
          ["Port: 80", "The usual port for plain HTTP."],
        ],
      },
    ),
    lists(
      "pink",
      "HTTPS",
      "HTTPS: the same HTTP, inside TLS",
      "Methods, headers and status codes do not change.",
      {
        words: ["HTTP", "TLS", "private"],
        chips: [
          ["Hides the content", "Path, headers, cookies and body are encrypted."],
          ["Catches changes", "A changed byte fails the check."],
          ["Proves the server", "The certificate must match the site name."],
        ],
      },
      {
        words: ["private", "checked", "port 443"],
        chips: [
          ["Extra setup", "TLS 1.3 adds one round trip on a new TCP connection."],
          ["Still visible", "Server address, usually the site name, sizes and timing."],
          ["HTTP/3", "Runs over QUIC on UDP, with TLS 1.3 built in. It is always encrypted."],
          ["Not a trust badge", "It proves the domain, not that the site is honest."],
        ],
      },
    ),
    lists(
      "blue",
      "TLS",
      "TLS: the lock that many protocols use",
      "Web, email, databases and calls between services.",
      {
        words: ["hello", "check", "keys", "encrypt"],
        chips: [
          ["Agrees on keys", "Both sides work out the same secret. The secret is never sent."],
          ["Checks identity", "A certificate authority has signed the certificate."],
          ["Encrypts data", "Everything after the handshake is scrambled and checked."],
          ["mTLS", "Mutual TLS: the client shows a certificate too."],
        ],
      },
      {
        words: ["in transit", "per hop"],
        chips: [
          ["Only in transit", "Stored data is not protected by TLS."],
          ["Only one hop", "A load balancer or mail server that ends TLS can read the data."],
          ["Certificates expire", "Renew them automatically, or connections start failing."],
          ["Use 1.2 or 1.3", "TLS 1.0, 1.1 and all SSL versions are outdated."],
        ],
      },
    ),
    {
      kind: "when",
      tint: "pink",
      kicker: "WHEN TO USE, WHEN NOT",
      title: "Which one, where?",
      columns: [
        {
          title: "Use it",
          tint: "blue",
          items: [
            { place: "Any website or public API", pick: "HTTPS", why: "Logins and data cross networks you do not control." },
            { place: "App to database", pick: "TLS + certificate check", why: "Passwords and queries cross the network." },
            { place: "Sending and reading email", pick: "TLS", why: "Protects your password and mail on that hop." },
            { place: "Service to service", pick: "mTLS", why: "Each side proves who it is, even inside your network." },
          ],
        },
        {
          title: "Do not, or not enough",
          tint: "pink",
          items: [
            { place: "Logins or payments", pick: "Never plain HTTP", why: "Anyone on the path can read and change them." },
            { place: "localhost, or a redirect to HTTPS", pick: "Plain HTTP is fine", why: "Send no secrets over it." },
            { place: "Public website visitors", pick: "Not mTLS", why: "Every visitor would need a certificate. Use a login." },
            { place: "Only the reader may see it", pick: "TLS is not enough", why: "Use end-to-end encryption." },
          ],
        },
      ],
    },
  ],
};

export const httpLesson: Lesson = {
  slug: "http-https-tls",
  title: "HTTP, HTTPS & TLS",
  subtitle: "What a request and response look like, how TLS keeps them private, and why HTTP/2 and 3 are faster.",
  level: "Beginner",
  minutes: 10,
  noLegend: true,
  nodes: [
    { id: "browser", label: "Browser", shape: "laptop", color: "client", u: 0, v: 4, size: 1.0 },
    {
      id: "wifi",
      label: "Café Wi-Fi",
      sub: "and the internet",
      shape: "hex",
      color: "cdn",
      icon: "cloud",
      u: 7,
      v: 4,
      size: 1.0,
    },
    { id: "server", label: "shop.com", shape: "hex", color: "server", icon: "server", u: 14, v: 4, size: 1.0 },
    { id: "eve", label: "Snooper", sub: "same Wi-Fi", shape: "crowd", color: "crowd", u: 7, v: 11, size: 0.8 },
  ],
  links: [
    { a: "browser", b: "wifi" },
    { a: "wifi", b: "server" },
    { a: "wifi", b: "eve", dash: true },
  ],
  metricsSpec: [
    { id: "time", label: "Page load", icon: "timer" },
    { id: "rtts", label: "Round trips", icon: "activity" },
    { id: "conns", label: "Connections", icon: "server" },
    { id: "secure", label: "Encryption", icon: "heart" },
  ],
  config: {
    rules: "http",
    controls: [
      {
        id: "version",
        kind: "choice",
        label: "HTTP version",
        options: [
          { value: "h1", label: "HTTP/1.1" },
          { value: "h2", label: "HTTP/2" },
          { value: "h3", label: "HTTP/3" },
        ],
      },
      { id: "tls13", kind: "toggle", label: "TLS 1.3", help: "Off = TLS 1.2 (one more round trip)." },
    ],
  },
  learn: [
    "Read an HTTP request and response",
    "Say what HTTPS protects against",
    "Walk the TLS handshake",
    "Compare HTTP/1.1, HTTP/2 and HTTP/3",
    "Choose where to end TLS",
    "Answer “what does HTTPS do?” in 30 seconds",
  ],
  steps: [
    base({
      short: "Watch all",
      tag: "PROBLEM",
      title: "Watch HTTP, HTTPS and TLS work",
      text: ["HTTP is the message. TLS is the lock. HTTPS is HTTP inside TLS. Watch each one."],
      overview: {
        tone: "light",
        title: "HTTP, HTTPS and TLS: who can read your data?",
        context:
          "Your request crosses networks you do not own. Plain HTTP can be read and changed there. HTTPS puts TLS around it.",
        stages: [],
        workflow: [
          { name: "Compare", what: "HTTP, TLS and HTTPS side by side.", map: compareWorkflow },
          { name: "HTTP", what: "Readable text. Anyone on the path can read or change it.", map: httpWorkflow },
          { name: "HTTPS", what: "The same HTTP, locked. Changes are caught.", map: httpsWorkflow },
          { name: "TLS", what: "The lock itself. Also used by email, databases and services.", map: tlsWorkflow },
        ],
        infographic: HTTP_INFOGRAPHIC,
      },
      learned: 1,
    }),
    base({
      short: "HTTP",
      tag: "PROBLEM",
      title: "A request, a response",
      text: [
        "A request is a <b>method</b> and <b>path</b> (GET /cart), <b>headers</b> (who I am, what I accept) and maybe a <b>body</b>.",
        "The response is a <b>status code</b> (200, 404…), headers and a body. HTTP is plain text with rules: easy to read, for anyone.",
      ],
      show: PATH,
      flows: [...GO("GET /cart"), ...BACK("200 OK + JSON")],
      badges: { server: { text: "status · headers · body", icon: "server" } },
      metrics: UNKNOWN,
      note: {
        type: "insight",
        title: "Stateless",
        text: "Each request stands alone. Cookies or tokens carry who you are from one request to the next.",
      },
      learned: 1,
    }),
    base({
      short: "Why HTTPS",
      tag: "PROBLEM",
      title: "Plain HTTP on café Wi-Fi",
      text: [
        "Anyone on the same network can <b>read</b> plain HTTP: passwords, cookies, card numbers. They can also <b>change</b> it: inject ads or malware.",
        "HTTPS is HTTP inside TLS: <b>encrypted</b> (can't read), <b>integrity-checked</b> (can't change) and <b>authenticated</b> (it really is shop.com).",
      ],
      show: [...PATH, "eve"],
      state: { eve: "busy" },
      flows: [...GO("password=hunter2"), { from: "wifi", to: "eve", kind: "fail", count: 2, speed: 0.4, label: "copied" }],
      badges: {
        eve: { text: "reads everything", tone: "bad", icon: "warn" },
        browser: { text: "http://", tone: "bad", icon: "warn" },
      },
      metrics: { time: ["?", "warn"], rtts: ["?", "warn"], conns: ["?", "warn"], secure: ["none", "bad"] },
      note: {
        type: "warn",
        title: "Not optional",
        text: "Browsers mark HTTP as “Not secure”. They use HTTP/2 and 3 only with encryption.",
      },
      learned: 2,
    }),
    base({
      short: "TLS handshake",
      tag: "TECHNIQUE",
      title: "How TLS sets up a private line",
      text: ["Before any HTTP, browser and server agree on keys and the server proves who it is.", "Tap each phase."],
      show: [...PATH, "eve"],
      flows: [...GO("ClientHello", 1)],
      focus: [
        {
          id: "hello",
          label: "1 · Hello",
          view: { flows: GO("ClientHello", 1), badges: { browser: { text: "my ciphers + key share", icon: "key" } } },
          text: "The browser lists the ciphers it supports and sends its half of a key exchange (TLS 1.3 does this right away).",
        },
        {
          id: "cert",
          label: "2 · Certificate",
          view: {
            flows: BACK("certificate", 1),
            badges: { server: { text: "signed by a trusted CA", tone: "good", icon: "heart" } },
          },
          text: "The server answers with its half of the key and a certificate. The browser checks it was signed by a certificate authority it trusts, for this exact name.",
        },
        {
          id: "keys",
          label: "3 · Shared key",
          view: {
            flows: [
              ...GO("Finished", 1),
              { from: "wifi", to: "eve", kind: "fail", count: 1, speed: 0.4, label: "can't derive it" },
            ],
            badges: { eve: { text: "saw both halves, still no key", tone: "good", icon: "key" } },
          },
          text: "Both sides combine the halves (Diffie-Hellman) into the same secret key. A snooper who saw everything still can't work it out.",
        },
        {
          id: "data",
          label: "4 · Encrypted",
          view: {
            flows: [
              ...GO("🔒 GET /cart"),
              ...BACK("🔒 200"),
              { from: "wifi", to: "eve", kind: "fail", count: 1, speed: 0.4, label: "gibberish" },
            ],
            badges: { eve: { text: "sees only gibberish", tone: "good", icon: "warn" } },
          },
          text: "Now ordinary HTTP flows inside the encrypted channel. TLS 1.3 needs 1 round trip for all this; TLS 1.2 needed 2.",
        },
      ],
      metrics: { time: ["?", "warn"], rtts: ["+1 (TLS 1.3)", "good"], conns: ["?", "warn"], secure: ["TLS 1.3", "good"] },
      note: {
        type: "tip",
        title: "Asymmetric, then symmetric",
        text: "Public-key maths is slow, so it's used only to agree a key. The data itself uses fast symmetric encryption (AES).",
      },
      learned: 3,
    }),
    httpView(
      base({
        short: "Versions",
        tag: "TECHNIQUE",
        title: "Why newer HTTP is faster",
        text: [
          "A page with 20 files, 50 ms per round trip. <b>HTTP/1.1</b> fetches 6 at a time over 6 connections. <b>HTTP/2</b> sends all 20 at once over one.",
          "<b>HTTP/3</b> runs on QUIC over UDP: connection and TLS in a single round trip, and no head-of-line blocking.",
        ],
        config: { set: {}, try: { control: "version", text: "Switch to HTTP/1.1. Then try HTTP/3." } },
        metrics: UNKNOWN,
        note: {
          type: "insight",
          title: "Round trips, again",
          text: "Every version is about the same thing: fewer round trips before and during the page load.",
        },
        learned: 4,
      }),
      { version: "h2", tls13: true },
    ),
    base({
      short: "1.1 vs 2 vs 3",
      tag: "TECHNIQUE",
      title: "HTTP/1.1 vs HTTP/2 vs HTTP/3",
      text: ["Press <b>Next</b> to go row by row."],
      board: {
        mode: "columns",
        prompt: "Three versions",
        compare: {
          rows: ["Runs on", "Requests", "Headers", "Lost packet", "Setup"],
          reveal: true,
          guided: true,
          notes: [
            "HTTP/1.1 and HTTP/2 run on TCP. HTTP/3 runs on QUIC, which is built on UDP.",
            "HTTP/1.1 sends one request at a time per connection, so browsers open several. HTTP/2 and 3 send many at once on one connection.",
            "HTTP/1.1 repeats the same plain-text headers on every request. HTTP/2 and 3 compress them.",
            "On TCP one lost packet holds up everything behind it. HTTP/3's streams are independent, so a loss only delays its own stream.",
            "HTTP/1.1 and 2 need a TCP handshake plus a TLS handshake. HTTP/3 does both in one round trip, or zero when resuming.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>HTTP/1.1</b>: one request at a time per connection.",
              "<b>HTTP/2</b>: many streams on one TCP connection, but a lost packet stalls all of them.",
              "<b>HTTP/3</b>: QUIC over UDP: independent streams, faster setup. Same methods, codes and headers in all three.",
            ],
          },
        },
        columns: [
          { id: "h1", label: "HTTP/1.1" },
          { id: "h2", label: "HTTP/2" },
          { id: "h3", label: "HTTP/3", tone: "good" },
        ],
        cards: [
          { id: "a1", text: "TCP", col: "h1" },
          { id: "a2", text: "One at a time per connection", col: "h1", tone: "bad" },
          { id: "a3", text: "Plain text, repeated", col: "h1", tone: "warn" },
          { id: "a4", text: "Blocks that connection", col: "h1", tone: "warn" },
          { id: "a5", text: "TCP + TLS", col: "h1", tone: "warn" },
          { id: "b1", text: "TCP", col: "h2" },
          { id: "b2", text: "Many streams on one connection", col: "h2", tone: "good" },
          { id: "b3", text: "Compressed (HPACK)", col: "h2", tone: "good" },
          { id: "b4", text: "Blocks every stream", col: "h2", tone: "bad" },
          { id: "b5", text: "TCP + TLS", col: "h2", tone: "warn" },
          { id: "c1", text: "QUIC over UDP", col: "h3" },
          { id: "c2", text: "Many independent streams", col: "h3", tone: "good" },
          { id: "c3", text: "Compressed (QPACK)", col: "h3", tone: "good" },
          { id: "c4", text: "Blocks only its own stream", col: "h3", tone: "good" },
          { id: "c5", text: "1 round trip, or 0 on resume", col: "h3", tone: "good" },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "tip",
        title: "Same meaning",
        text: "Methods, status codes and headers are identical across versions. Only the wire format changes.",
      },
      learned: 4,
    }),
    base({
      short: "Methods",
      tag: "TECHNIQUE",
      title: "Methods, and which are safe to retry",
      text: ["Tap each card to check yourself."],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          { id: "get", text: "GET", sub: "safe? idempotent?", back: "Read only. Safe and idempotent: retry freely, cache it." },
          {
            id: "post",
            text: "POST",
            sub: "safe? idempotent?",
            back: "Create or act. Neither: a retry may create twice. Use an idempotency key.",
          },
          {
            id: "put",
            text: "PUT",
            sub: "safe? idempotent?",
            back: "Replace the whole thing. Idempotent: doing it twice leaves the same result.",
          },
          {
            id: "patch",
            text: "PATCH",
            sub: "safe? idempotent?",
            back: "Change part of it. Not guaranteed idempotent (“add 1” isn't).",
          },
          {
            id: "delete",
            text: "DELETE",
            sub: "safe? idempotent?",
            back: "Remove. Idempotent: the second delete finds nothing, the result is the same.",
          },
          {
            id: "304",
            text: "304 Not Modified",
            sub: "when?",
            back: "Your cached copy is still good: no body sent. Saves bandwidth with ETags.",
          },
          {
            id: "429",
            text: "429 Too Many Requests",
            sub: "when?",
            back: "Rate limited. Back off and retry after the Retry-After header.",
          },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "insight",
        title: "Why it matters",
        text: "Load balancers, proxies and clients retry on failure. Only idempotent requests are safe to retry blindly.",
      },
      learned: 4,
    }),
    base({
      short: "Where TLS ends",
      tag: "TECHNIQUE",
      title: "Where should TLS end?",
      text: [
        "In a real system there's a load balancer in front of your servers. Somewhere the traffic gets decrypted.",
        "Pick an option.",
      ],
      board: {
        mode: "pick",
        prompt: "Terminate TLS at…",
        start: "lb",
        options: [
          {
            id: "lb",
            label: "Load balancer",
            rows: [
              ["Inside network", "Plain HTTP", "warn"],
              ["Certificates", "One place to manage", "good"],
              ["LB can", "Route by path, cache, add headers", "good"],
            ],
            verdict: "The common default. Fine when the internal network is trusted.",
          },
          {
            id: "pass",
            label: "Each server",
            rows: [
              ["Inside network", "Encrypted", "good"],
              ["Certificates", "On every server", "bad"],
              ["LB can", "Only route by IP and port", "warn"],
            ],
            verdict: "Passthrough: private end to end, but the load balancer is blind.",
          },
          {
            id: "both",
            label: "Both (re-encrypt)",
            rows: [
              ["Inside network", "Encrypted again", "good"],
              ["Certificates", "LB + internal ones", "warn"],
              ["LB can", "Everything", "good"],
            ],
            verdict: "Regulated data (banks, health). Pairs well with mTLS between services.",
          },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "tip",
        title: "mTLS",
        text: "Mutual TLS: both sides show certificates. Service meshes use it so services can trust each other.",
      },
      learned: 5,
    }),
    base({
      short: "Headers",
      tag: "TECHNIQUE",
      title: "What each header is for",
      text: ["Headers do most of the work in caching, auth and security. Sort each one."],
      board: {
        mode: "sort",
        prompt: "Tap a header, then its job",
        columns: [
          { id: "cache", label: "Caching" },
          { id: "auth", label: "Who you are" },
          { id: "content", label: "The body" },
          { id: "security", label: "Security" },
        ],
        cards: HEADER_CARDS,
      },
      metrics: KNOWN,
      note: {
        type: "tip",
        title: "Cache-Control in designs",
        text: "Saying “static files get Cache-Control: max-age=1 year and a hashed name” shows you know CDNs.",
      },
      learned: 5,
    }),
    base({
      short: "Say it",
      tag: "SOLUTION",
      title: "“What does HTTPS do?” in 30 seconds",
      text: ["Press <b>Next</b> for one line at a time; try to say it before you look."],
      board: {
        mode: "columns",
        prompt: "The answer",
        compare: {
          rows: ["What", "Handshake", "Trust", "Cost", "Modern"],
          reveal: true,
          guided: true,
          notes: [
            "Start with the one-line definition: HTTPS is HTTP inside TLS, so traffic is private, can't be changed, and comes from the real site.",
            "Then how: both sides agree a key (Diffie-Hellman), then encrypt everything with it. Bonus: past traffic stays safe even if a key leaks later.",
            "Why you trust the site: its certificate is signed by a trusted authority, and the name must match.",
            "What it costs: one extra round trip with TLS 1.3, almost none when the session resumes.",
            "Finish with what's new: HTTP/2 sends many requests at once; HTTP/3 uses QUIC to avoid head-of-line blocking.",
          ],
          summary: {
            title: "The full 30-second answer",
            points: [
              "HTTPS is HTTP inside TLS: private, untampered and authenticated.",
              "The two sides agree a key, then encrypt; a CA-signed certificate proves who the server is.",
              "TLS 1.3 adds one round trip (near zero on resume); HTTP/2 and HTTP/3 make it faster still.",
              "Tie it to your design: “I'd terminate TLS at the load balancer.”",
            ],
          },
        },
        columns: [
          { id: "what", label: "Say" },
          { id: "plus", label: "Bonus point", tone: "good" },
        ],
        cards: [
          { id: "w1", text: "HTTP inside TLS: private, untampered, authenticated", col: "what" },
          { id: "w2", text: "Agree a key, then encrypt with it", col: "what" },
          { id: "w3", text: "Certificate signed by a trusted CA", col: "what" },
          { id: "w4", text: "One extra round trip with TLS 1.3", col: "what" },
          { id: "w5", text: "HTTP/2 multiplexes; HTTP/3 uses QUIC", col: "what" },
          { id: "p1", text: "Snoopers see only the domain and sizes", col: "plus", tone: "good" },
          { id: "p2", text: "Diffie-Hellman: forward secrecy", col: "plus", tone: "good" },
          { id: "p3", text: "Name must match the certificate", col: "plus", tone: "good" },
          { id: "p4", text: "Resumption makes it near zero", col: "plus", tone: "good" },
          { id: "p5", text: "No head-of-line blocking", col: "plus", tone: "good" },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "tip",
        title: "Then place it",
        text: "“…and I'd terminate TLS at the load balancer.” One line that ties it to your design.",
      },
      learned: 6,
    }),
    base({
      short: "Recap",
      tag: "RECAP",
      title: "Keep this page",
      text: [
        "HTTP: method, path, headers, body → status, headers, body. HTTPS wraps it in TLS.",
        "Fewer round trips is the theme: TLS 1.3, HTTP/2 multiplexing, HTTP/3 over QUIC.",
      ],
      board: {
        mode: "columns",
        prompt: "Remember",
        columns: [
          { id: "do", label: "Do", tone: "good" },
          { id: "dont", label: "Mistakes", tone: "bad" },
        ],
        cards: [
          { id: "t1", text: "HTTPS everywhere, with HSTS", col: "do" },
          { id: "t2", text: "TLS 1.3 and HTTP/2 or 3", col: "do" },
          { id: "t3", text: "Terminate TLS at the load balancer (re-encrypt if regulated)", col: "do" },
          { id: "t4", text: "Idempotency keys on POSTs that may be retried", col: "do" },
          { id: "x1", text: "Retrying POSTs blindly", col: "dont" },
          { id: "x2", text: "Many small files over HTTP/1.1", col: "dont" },
          { id: "x3", text: "Secrets in URLs (they end up in logs)", col: "dont" },
          { id: "x4", text: "Saying HTTPS hides which site you visit", col: "dont" },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "next",
        title: "Up next",
        text: "Sync vs Async: when to wait for an answer, and when to drop a message on a queue.",
      },
      learned: 6,
    }),
  ],
};
