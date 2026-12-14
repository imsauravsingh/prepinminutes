import { at, detailed, makeMap, trip, type Step } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * Plain HTTP at four levels: a page and a login cross café Wi-Fi as readable text. All timings are illustrative.
 */
const HOP = { travel: 0.6 };

const ask = (start: number, label: string, say: string[][], wifi: Step[3] = {}, wifiSay?: string[]): MapTrip =>
  trip(start, label, label, [
    ["app", 0.1],
    ["http.0", 0.6, say[0], { travel: 0.5 }],
    ["http.1", 0.6, say[1], { travel: 0.3 }],
    ["http.2", 0.5, say[2], { travel: 0.3 }],
    ["net", 0.8, wifiSay, { ...HOP, ...wifi }],
    ["server", 0.5, undefined, { ...HOP, add: { server: { count: 1 } } }],
  ]);

const answer = (start: number, label: string, say: string[], wifi: Step[3] = {}, wifiSay?: string[]): MapTrip =>
  trip(
    start,
    label,
    label,
    [
      ["server", 0.6, say],
      ["net", 0.8, wifiSay, { ...HOP, ...wifi }],
      ["http.back", 0.6, undefined, HOP],
    ],
    [0, 3],
    "ok",
  );

const trips: MapTrip[] = [
  ask(0.4, "GET /cart", [
    ["n: The browser writes a request: GET /cart.", "f: The browser asks for the cart."],
    ["n: It adds headers: who it is, and what it accepts."],
    ["n: It sends the request as plain text."],
  ]),
  answer(5.6, "200 OK", ["n: The server answers: 200 OK, headers and the cart.", "f: The server answers 200 OK."]),
  ask(
    10.6,
    "password",
    [["n: Now a login: POST /login, with a password.", "f: Next, a login with a password."], [], []],
    { add: { snoop: { count: 1 } } },
    [
      "n: It crosses the café Wi-Fi as readable text.",
      "3: Everyone on the path can read it.",
      "l!: A snooper reads the password.",
    ],
  ),
  answer(
    17.2,
    "page",
    ["n: The page comes back. Nothing checks it on the way.", "3: The page is plain text too."],
    { set: { net: { status: "down", text: "advert added" } } },
    ["l!: Someone on the path adds an advert to the page."],
  ),
];

const map = makeMap({
  title: "HTTP, from one request to a snooper",
  begin: "A browser on café Wi-Fi opens a shop.",
  follow: "http",
  nodes: {
    app: { title: "Browser", icon: "browser", show: [2, 3] },
    http: {
      title: "HTTP (browser)",
      short: "HTTP",
      icon: "page",
      w: 300,
      show: [0, 3],
      body: {
        type: "stages",
        reply: "status, headers, body come back",
        items: [
          { name: "Method", note: "GET /cart" },
          { name: "Headers", note: "cookie" },
          { name: "Send", note: "as text" },
        ],
      },
    },
    method: { title: "Method", icon: "key", body: { type: "fact", text: "GET, POST" }, show: [1, 1] },
    headers: { title: "Headers", icon: "page", body: { type: "fact", text: "name: value" }, show: [1, 1] },
    body: { title: "Body", icon: "storage", body: { type: "fact", text: "optional" }, show: [1, 1] },
    status: { title: "Status", icon: "chart", body: { type: "fact", text: "200, 404" }, show: [1, 1] },
    net: { title: "Café Wi-Fi", icon: "route", body: { type: "fact", text: "plain text" }, show: [2, 3] },
    server: { title: "shop.com", icon: "service", body: { type: "count", unit: "requests" }, show: [2, 3] },
    snoop: { title: "Snooper", icon: "person", body: { type: "count", unit: "secrets read" }, show: [3, 3] },
  },
  wide: ["app", "method headers|http|body status", "_|net|snoop", "server"],
  tall: ["app / method headers", "http", "body status", "net", "server snoop"],
  gaps: [70, 40],
  links: [
    "app>http@3-4",
    "http>net",
    "net>server",
    "method~http.0",
    "headers~http.1",
    "body~http.1",
    "status~http.2",
    "net~snoop",
  ],
  trips,
  events: [at(22, "Done: it all worked, but nothing was private.")],
  levels: [
    {
      name: "One request",
      short: "Request",
      text: "HTTP is one request and one answer, written as readable text.",
      parts: [
        { at: "http.0", name: "Method", text: "What to do, and on which path.", watch: "GET /cart asks for the cart." },
        { at: "http.1", name: "Headers", text: "Extra facts about the request.", watch: "A cookie says who you are." },
        { at: "http.2", name: "Send", text: "Goes out as it is.", watch: "Nothing is locked." },
      ],
    },
    {
      name: "Inside HTTP",
      short: "HTTP",
      adds: "Open it up",
      text: "A request has a method, a path, headers and sometimes a body. An answer has a status code, headers and a body.",
      parts: [
        { at: ["method", "http.0"], name: "Method", text: "GET reads. POST creates or acts.", watch: "The path follows it." },
        { at: ["headers", "http.1"], name: "Headers", text: "Name and value pairs.", watch: "Cookies and tokens go here." },
        { at: ["body", "http.1"], name: "Body", text: "The data itself.", watch: "A GET usually has none." },
        { at: "status", name: "Status", text: "How it went.", watch: "200 is fine, 404 is not found." },
      ],
    },
    {
      name: "Both ends",
      short: "Ends",
      adds: "Add the network",
      text: "The request crosses networks you do not own before it reaches the server. Each request stands alone.",
      parts: [
        { at: "app", name: "Browser", text: "Starts every exchange.", watch: "The server only answers." },
        { at: "net", name: "Network", text: "Wi-Fi, provider and routers.", watch: "All of them see the text." },
        { at: "server", name: "Server", text: "Reads the request and answers.", watch: "It cannot tell if it was changed." },
      ],
    },
    {
      name: "Read and changed",
      short: "Break",
      adds: "Break it",
      text: "Anyone on the path can read plain HTTP and change it. That is why sites use HTTPS.",
      parts: [
        { at: "snoop", name: "Reading", text: "Passwords and cookies can be copied.", watch: "It counts the password." },
        { at: "net", name: "Changing", text: "Content can be swapped on the way.", watch: "An advert gets added." },
        { at: "server", name: "Fake server", text: "Nothing proves who answered.", watch: "A fake site looks the same." },
      ],
    },
  ],
});

export const httpWorkflow = detailed(map, "HTTP", {
  "Method": ["A wrong method gets 405 Method Not Allowed.", "curl -X POST https://…"],
  "Headers": ["A missing cookie or token gets 401.", "Browser DevTools, Network tab."],
  "Send": ["Lost data is re-sent below HTTP, by TCP.", "Wireshark shows the text."],
  "Body": ["Too large: the server answers 413.", "JSON or a form."],
  "Status": ["500 means the server itself failed.", "DevTools shows each code."],
  "Browser": ["It shows a timeout or an error page.", "Chrome, Firefox, Safari."],
  "Network": ["Requests stall or never arrive.", "traceroute shows the path."],
  "Server": ["It answers 503, or not at all.", "Nginx, Apache."],
  "Reading": ["A stolen cookie can log in as you.", "Wireshark on open Wi-Fi."],
  "Changing": ["You see content the site never sent.", "HTTPS stops it."],
  "Fake server": ["You may type your password into it.", "HSTS keeps browsers on HTTPS."],
});
