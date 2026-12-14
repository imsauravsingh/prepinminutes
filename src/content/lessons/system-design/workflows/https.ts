import { at, detailed, makeMap, trip, type Step } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * HTTPS at four levels: the same login, now inside TLS. A change on the way is detected. All timings are illustrative.
 */
const HOP = { travel: 0.6 };

const ask = (start: number, label: string, say: string[][], wifi: Step[3] = {}, wifiSay?: string[]): MapTrip =>
  trip(start, label, label, [
    ["app", 0.1],
    ["https.0", 0.6, say[0], { travel: 0.5 }],
    ["https.1", 0.7, say[1], { travel: 0.3, mark: "ok" }],
    ["https.2", 0.5, undefined, { travel: 0.3 }],
    ["net", 0.8, wifiSay, { ...HOP, ...wifi }],
    ["server", 0.6, say[2], { ...HOP, add: { server: { count: 1 } } }],
  ]);

const trips: MapTrip[] = [
  ask(
    0.4,
    "password",
    [
      ["n: The same login as HTTP: POST /login, with a password.", "f: The browser sends a login."],
      ["n: TLS encrypts it before it leaves.", "f: TLS locks it."],
      ["n: The server unlocks it and reads normal HTTP.", "f: Only the server can unlock it."],
    ],
    {},
    ["n: On the Wi-Fi it is only scrambled bytes.", "3: The Wi-Fi sees scrambled bytes.", "l!: The snooper gets only junk."],
  ),
  trip(
    7,
    "200 OK",
    "200 OK",
    [
      ["server", 0.6, ["n: The answer is locked too.", "f: The answer comes back locked."]],
      ["net", 0.6, undefined, HOP],
      ["https.back", 0.6, ["n: The browser unlocks it and checks it was not changed."], HOP],
    ],
    [0, 3],
    "ok",
  ),
  trip(12, "pay ₹500", "pay ₹500", [
    ["app", 0.1],
    ["https.0", 0.6, ["n: Now a payment request.", "f: Next, a payment."], { travel: 0.5 }],
    ["https.1", 0.7, ["n: TLS adds a tag that shows any change."], { travel: 0.3, mark: "ok" }],
    ["https.2", 0.5, undefined, { travel: 0.3 }],
    [
      "net",
      1,
      ["n: Someone changes a few bytes on the way.", "f!: Someone changes a few bytes on the way."],
      { ...HOP, tone: "bad", label: "changed", set: { net: { status: "down", text: "bytes changed" } } },
    ],
    [
      "server",
      1,
      ["n!: The tag is wrong. The server drops the connection.", "f!: The change is caught. The connection is closed."],
      { ...HOP, tone: "bad", mark: "bad", add: { dropped: { count: 1 } } },
    ],
  ]),
];

const map = makeMap({
  title: "HTTPS, from one request to a failed attack",
  begin: "The same café Wi-Fi, but the address starts with https.",
  follow: "https",
  nodes: {
    app: { title: "Browser", icon: "browser", show: [2, 3] },
    https: {
      title: "HTTPS (browser)",
      short: "HTTPS",
      icon: "lock",
      w: 300,
      show: [0, 3],
      body: {
        type: "stages",
        reply: "a locked answer comes back",
        items: [
          { name: "HTTP", note: "as before" },
          { name: "Encrypt", note: "with TLS" },
          { name: "Send", note: "port 443" },
        ],
      },
    },
    same: { title: "HTTP", icon: "page", body: { type: "fact", text: "unchanged" }, show: [1, 1] },
    keys: { title: "Keys", icon: "key", body: { type: "fact", text: "from TLS" }, show: [1, 1] },
    tag: { title: "Tag", icon: "shield", body: { type: "fact", text: "finds change" }, show: [1, 1] },
    cert: { title: "Certificate", icon: "page", body: { type: "fact", text: "proves name" }, show: [1, 1] },
    net: { title: "Café Wi-Fi", icon: "route", body: { type: "fact", text: "sees junk" }, show: [2, 3] },
    server: { title: "shop.com", icon: "service", body: { type: "count", unit: "requests" }, show: [2, 3] },
    snoop: { title: "Snooper", icon: "person", body: { type: "count", unit: "secrets read" }, show: [3, 3] },
    dropped: { title: "Caught", icon: "shield", body: { type: "count", unit: "changes" }, show: [3, 3] },
  },
  wide: ["app", "same keys|https|tag cert", "_|net|snoop", "_|server|dropped"],
  tall: ["app / same keys", "https", "tag cert", "net", "snoop", "server dropped"],
  gaps: [70, 40],
  links: [
    "app>https@3-4",
    "https>net",
    "net>server",
    "same~https.0",
    "keys~https.1",
    "tag~https.1",
    "cert~https.2",
    "net~snoop",
    "server~dropped",
  ],
  trips,
  events: [at(20, "Done: nothing was read, and the change was caught.")],
  levels: [
    {
      name: "One request",
      short: "Request",
      text: "HTTPS is the same HTTP, locked by TLS before it leaves.",
      parts: [
        { at: "https.0", name: "HTTP", text: "Same methods, headers and codes.", watch: "Nothing new to learn here." },
        { at: "https.1", name: "Encrypt", text: "TLS scrambles it.", watch: "Path, headers and body are hidden." },
        { at: "https.2", name: "Send", text: "Usually port 443.", watch: "Plain HTTP uses port 80." },
      ],
    },
    {
      name: "What TLS adds",
      short: "TLS",
      adds: "Open it up",
      text: "TLS gives three things: secrecy, a change check, and proof of who the server is.",
      parts: [
        { at: ["same", "https.0"], name: "HTTP", text: "It is not changed.", watch: "TLS wraps around it." },
        { at: ["keys", "https.1"], name: "Keys", text: "Agreed when the connection opens.", watch: "They encrypt the data." },
        { at: ["tag", "https.1"], name: "Tag", text: "A check added to each piece.", watch: "A changed byte is caught." },
        { at: "cert", name: "Certificate", text: "Signed by a trusted authority.", watch: "The name must match." },
      ],
    },
    {
      name: "Both ends",
      short: "Ends",
      adds: "Add the network",
      text: "Only the browser and the server see the text. The network still sees the server address and how much is sent.",
      parts: [
        { at: "app", name: "Browser", text: "Checks the certificate first.", watch: "A bad one shows a warning." },
        { at: "net", name: "Network", text: "Usually sees the site name, not the page.", watch: "Sizes and timing show too." },
        { at: "server", name: "Server", text: "Unlocks and reads it.", watch: "HTTPS does not hide data from it." },
      ],
    },
    {
      name: "Attack fails",
      short: "Attack",
      adds: "Attack it",
      text: "A snooper cannot read it, and a change on the way is caught.",
      parts: [
        { at: "snoop", name: "Reading", text: "Copies only scrambled bytes.", watch: "The count stays at zero." },
        { at: "dropped", name: "Changing", text: "The check fails.", watch: "The connection closes." },
        { at: "net", name: "Faking", text: "A fake server has no valid certificate.", watch: "The browser warns you." },
      ],
    },
  ],
});

export const httpsWorkflow = detailed(map, "HTTPS", {
  "HTTP": ["Its errors stay the same: 404, 500.", "curl -v https://…"],
  "Encrypt": ["No shared version or cipher: no connection.", "OpenSSL, inside the browser."],
  "Send": ["A blocked port 443 means no connection.", "Nginx listening on 443."],
  "Keys": ["A stolen session key exposes that session.", "Fresh keys for each connection."],
  "Tag": ["A wrong tag closes the connection.", "AES-GCM does this."],
  "Certificate": ["Expired: the browser warns every visitor.", "Let’s Encrypt, auto-renewed."],
  "Browser": ["A wrong clock can reject a good certificate.", "The lock or site icon shows details."],
  "Network": ["It can still block or drop the connection.", "A VPN hides the site from it."],
  "Server": ["A leaked private key allows faking it.", "Load balancer or CDN ends TLS."],
  "Reading": ["Sizes and timing can still leak hints.", "Wireshark shows only noise."],
  "Changing": ["The request fails and is not processed.", "The browser may open a new connection."],
  "Faking": ["Clicking past the warning is the risk.", "HSTS removes that button."],
});
