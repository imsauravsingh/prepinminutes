import { at, detailed, makeMap, trip } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * TLS at four levels: the TLS 1.3 handshake, then the same lock used by mail, databases and services (mTLS).
 * All timings are illustrative.
 */
const HOP = { travel: 0.7 };

/** The same TLS on another kind of connection, at the last level only. */
const other = (start: number, to: string, label: string, say: string): MapTrip =>
  trip(
    start,
    label,
    label,
    [
      ["tls.3", 0.4],
      [to, 1.4, say, { ...HOP, mark: "ok" }],
    ],
    [3, 3],
  );

const trips: MapTrip[] = [
  trip(0.4, "Hello", "Hello", [
    ["app", 0.1],
    ["tls.0", 0.8, "Hello: here are my ciphers and my half of a key.", { travel: 0.5 }],
    ["server", 0.6, undefined, HOP],
  ]),
  trip(
    4,
    "certificate",
    "certificate",
    [
      ["server", 0.6, "The server sends its half of the key and its certificate."],
      ["tls.back", 0.8, undefined, HOP],
    ],
    [0, 3],
    "ok",
  ),
  trip(7.4, "check", "check", [
    ["tls.1", 0.9, "Check: trusted signer, right name, not expired."],
    ["tls.2", 0.9, "Both sides now work out the same secret keys.", { travel: 0.5, mark: "ok" }],
  ]),
  trip(11.4, "data", "data", [
    ["tls.3", 0.8, "Now the data flows, encrypted. One round trip was enough."],
    ["server", 0.8, undefined, { ...HOP, add: { server: { count: 1 } } }],
  ]),
  other(16, "mail", "email", "l: Email: STARTTLS turns a plain mail connection into TLS."),
  other(19.4, "db", "query", "l: Database: TLS protects the password and the queries."),
  other(22.8, "mesh", "mTLS", "l: Services: in mTLS both sides show a certificate."),
];

const map = makeMap({
  title: "TLS, from the handshake to everywhere it is used",
  begin: "Before any data, the two sides agree on a secret.",
  follow: "tls",
  nodes: {
    app: { title: "Client", icon: "browser", show: [2, 3] },
    tls: {
      title: "TLS 1.3 (client)",
      short: "TLS",
      icon: "lock",
      w: 368,
      show: [0, 3],
      body: {
        type: "stages",
        reply: "server: key half + certificate",
        items: [
          { name: "Hello", note: "key half" },
          { name: "Check", note: "certificate" },
          { name: "Keys", note: "same both" },
          { name: "Data", note: "encrypted" },
        ],
      },
    },
    hello: { title: "Hello", icon: "page", body: { type: "fact", text: "ciphers + key" }, show: [1, 1] },
    cert: { title: "Certificate", icon: "shield", body: { type: "fact", text: "signed by CA" }, show: [1, 1] },
    keys: { title: "Secret key", icon: "key", body: { type: "fact", text: "never sent" }, show: [1, 1] },
    server: { title: "Web server", icon: "service", body: { type: "count", unit: "messages" }, show: [2, 3] },
    mail: { title: "Mail server", icon: "event", body: { type: "fact", text: "STARTTLS" }, show: [3, 3] },
    db: { title: "Database", icon: "database", body: { type: "fact", text: "TLS" }, show: [3, 3] },
    mesh: { title: "Service", icon: "gateway", body: { type: "fact", text: "mTLS" }, show: [3, 3] },
  },
  wide: ["app", "hello cert|tls|keys", "_|mail|server|db|mesh"],
  tall: ["app / hello cert", "tls", "keys", "mail server", "db mesh"],
  gaps: [80, 40],
  links: ["app>tls@3-4", "tls>server", "tls>mail", "tls>db", "tls>mesh", "hello~tls.0", "cert~tls.1", "keys~tls.2"],
  trips,
  events: [at(28, "Done: one handshake idea, many kinds of connection.")],
  levels: [
    {
      name: "Handshake",
      short: "Hello",
      text: "TLS agrees on keys and checks who the server is. Then it encrypts everything.",
      parts: [
        { at: "tls.0", name: "Hello", text: "The client starts.", watch: "It sends half of a key." },
        { at: "tls.1", name: "Check", text: "Is this really the server?", watch: "The certificate answers that." },
        { at: "tls.2", name: "Keys", text: "Both sides compute the same keys.", watch: "The keys never travel." },
        { at: "tls.3", name: "Data", text: "Everything after is encrypted.", watch: "It is also checked for change." },
      ],
    },
    {
      name: "Inside TLS",
      short: "Parts",
      adds: "Open it up",
      text: "A certificate proves identity. A key exchange makes a shared secret. Fast encryption then carries the data.",
      parts: [
        { at: ["hello", "tls.0"], name: "Hello", text: "Ciphers and a key half.", watch: "The server replies with its half." },
        {
          at: ["cert", "tls.1"],
          name: "Certificate",
          text: "A certificate authority signs it.",
          watch: "The client trusts the CA.",
        },
        { at: ["keys", "tls.2"], name: "Secret key", text: "Made from the two halves.", watch: "A listener cannot work it out." },
      ],
    },
    {
      name: "Both ends",
      short: "Ends",
      adds: "Add the server",
      text: "TLS 1.3 needs one round trip on a new connection. TLS protects data while it travels, not on disk.",
      parts: [
        { at: "app", name: "Client", text: "Browser, app or another server.", watch: "It checks the certificate." },
        { at: "server", name: "Web server", text: "Holds the private key.", watch: "HTTP plus TLS here is HTTPS." },
      ],
    },
    {
      name: "Other uses",
      short: "Uses",
      adds: "Reuse it",
      text: "TLS is not only for the web. Any protocol on a connection can run inside it.",
      parts: [
        { at: "mail", name: "Email", text: "Protects each hop.", watch: "Mail servers can still read the mail." },
        { at: "db", name: "Database", text: "Also check the server certificate.", watch: "Encryption alone is not enough." },
        { at: "mesh", name: "mTLS", text: "Both sides prove who they are.", watch: "Common between services." },
        { at: "server", name: "HTTPS", text: "HTTP inside TLS.", watch: "The best known use." },
      ],
    },
  ],
});

export const tlsWorkflow = detailed(map, "TLS", {
  "Hello": ["No common cipher: the handshake fails.", "openssl s_client shows it."],
  "Check": ["Any failed check stops the connection.", "The browser warning page."],
  "Keys": ["Without them, no data can be read.", "ECDHE key exchange."],
  "Data": ["A changed byte closes the connection.", "AES-GCM or ChaCha20."],
  "Certificate": ["Expired or wrong name: rejected.", "Let’s Encrypt."],
  "Secret key": ["Leaked, it exposes that connection.", "ECDHE makes a new one each time."],
  "Client": ["Skipping the check lets anyone pose as the server.", "Browser, curl, app SDK."],
  "Web server": ["An expired certificate stops all clients.", "Nginx, Envoy, a load balancer."],
  "Email": ["Without TLS, a hop sends mail readable.", "STARTTLS on SMTP."],
  "Database": ["Unchecked certificate: a fake database can sit between.", "PostgreSQL sslmode=verify-full."],
  "mTLS": ["One expired certificate breaks service calls.", "Istio or Linkerd."],
  "HTTPS": ["Browsers warn, and users leave.", "Every bank website."],
});
