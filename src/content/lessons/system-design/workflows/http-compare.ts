import { at, makeMap, trip } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * HTTP, TLS and HTTPS side by side: three lanes, one added per level, then all three with port and checks.
 */
type Lane = "h" | "t" | "s";

/** One card crossing a lane: it leaves, passes the middle, arrives. */
const send = (start: number, lane: Lane, label: string, say: string[][], show: [number, number]): MapTrip => {
  const open = lane === "h";
  return trip(
    start,
    label,
    label,
    [
      [`${lane}0`, 0.8, say[0]],
      [
        `${lane}1`,
        1.4,
        say[1],
        {
          travel: 0.8,
          mark: open ? "bad" : "ok",
          set: { [`${lane}1`]: { status: open ? "down" : "up", text: open ? "reads abc" : "sees junk" } },
        },
      ],
      [`${lane}2`, 0.9, say[2], { travel: 0.8 }],
    ],
    show,
    open ? "bad" : "ok",
  );
};

const trips: MapTrip[] = [
  send(
    2,
    "h",
    "pw=abc",
    [
      ["1: The browser sends the password as readable text.", "4: HTTP: the message travels as plain text."],
      ["1!: Anyone in the middle reads it."],
      ["1: The server cannot tell if it was changed."],
    ],
    [0, 3],
  ),
  send(
    2.6,
    "t",
    "x9#kQ2",
    [
      ["2: TLS locks the data before it leaves."],
      ["2!: In the middle it looks like junk.", "4: TLS: the lock. Only the two ends open it."],
      ["2: Only the server can unlock it."],
    ],
    [1, 3],
  ),
  send(
    3.2,
    "s",
    "x9#kQ2",
    [
      ["3: The same password, now inside TLS."],
      ["3!: The middle sees only junk."],
      ["3: The server unlocks it and reads normal HTTP.", "4: HTTPS: HTTP inside TLS. Same message, locked."],
    ],
    [2, 3],
  ),
  send(10, "h", "page", [["1: The page comes back as text too.", "4: All three carry the same kind of data."], [], []], [0, 3]),
  send(10.6, "t", "x7$mP4", [["2: Any protocol can use this lock."], [], []], [1, 3]),
  send(11.2, "s", "x7$mP4", [["3: The page comes back locked too."], [], []], [2, 3]),
];

const end = (title: string, icon: "browser" | "service", from: number) => ({ title, icon, show: [from, 3] as [number, number] });
const middle = (title: string, icon: "page" | "lock" | "shield", text: string, from: number) => ({
  title,
  icon,
  body: { type: "fact" as const, text },
  show: [from, 3] as [number, number],
});
const extra = (title: string, text: string) => ({
  title,
  icon: "key" as const,
  body: { type: "fact" as const, text },
  show: [3, 3] as [number, number],
});

export const compareWorkflow = makeMap({
  title: "HTTP, TLS and HTTPS side by side",
  begin: "The same data, sent three ways.",
  nodes: {
    h0: end("Browser", "browser", 0),
    h1: middle("HTTP", "page", "plain text", 0),
    h2: end("Server", "service", 0),
    t0: end("Any app", "browser", 1),
    t1: middle("TLS", "lock", "locks data", 1),
    t2: end("Server", "service", 1),
    s0: end("Browser", "browser", 2),
    s1: middle("HTTPS", "shield", "HTTP + TLS", 2),
    s2: end("Server", "service", 2),
    h3: extra("Port 80", "no lock"),
    t3: extra("Any port", "encrypted"),
    s3: extra("Port 443", "encrypted"),
  },
  wide: ["h0|t0|s0", "h1|t1|s1", "h2|t2|s2", "h3|t3|s3"],
  tall: ["h0 h1 h2", "h3", "t0 t1 t2", "t3", "s0 s1 s2", "s3"],
  gaps: [70, 30],
  links: ["h0>h1", "h1>h2", "t0>t1", "t1>t2", "s0>s1", "s1>s2"],
  trips,
  events: [at(16, "Done: HTTP is the message, TLS is the lock, HTTPS is both.")],
  levels: [
    {
      name: "HTTP",
      short: "HTTP",
      text: "HTTP is the message: the browser asks and the server answers, in plain text.",
      parts: [
        { at: "h0", name: "What travels", text: "Method, path, headers and body.", watch: "All of it is readable." },
        { at: "h1", name: "Who can read it", text: "Anyone on the path.", watch: "Wi-Fi, provider, routers." },
        { at: "h1", name: "What is checked", text: "Nothing.", watch: "It can be changed or faked." },
        { at: "h2", name: "Port and cost", text: "Port 80. No lock to set up.", watch: "Fast to start, but unsafe." },
      ],
    },
    {
      name: "Add TLS",
      short: "TLS",
      adds: "Add the lock",
      text: "TLS is the lock. It is not a message of its own: it wraps another protocol’s data.",
      parts: [
        { at: "t0", name: "What travels", text: "Any data: web, email, database.", watch: "It is encrypted first." },
        { at: "t1", name: "Who can read it", text: "Only the two ends.", watch: "The address and size still show." },
        { at: "t1", name: "What is checked", text: "Server identity and any change.", watch: "A certificate proves the name." },
        { at: "t2", name: "Port", text: "No single port.", watch: "Each protocol has its own." },
        { at: "t2", name: "Cost", text: "One extra round trip (TLS 1.3).", watch: "Only for a new connection." },
      ],
    },
    {
      name: "HTTPS",
      short: "HTTPS",
      adds: "Put HTTP in it",
      text: "HTTPS is HTTP inside TLS. The message stays the same; it is locked on the way.",
      parts: [
        { at: "s0", name: "What travels", text: "The same HTTP, encrypted.", watch: "Path, headers, body are hidden." },
        { at: "s1", name: "Who can read it", text: "Only the browser and the server.", watch: "The site name usually shows." },
        { at: "s1", name: "What is checked", text: "Server identity and any change.", watch: "A bad certificate warns you." },
        { at: "s2", name: "Port", text: "443.", watch: "Plain HTTP uses 80." },
        { at: "s2", name: "Cost", text: "TCP plus TLS setup.", watch: "HTTP/3 does both in one round trip." },
      ],
    },
    {
      name: "Side by side",
      short: "All",
      adds: "Compare",
      text: "HTTP is the message. TLS is the lock. HTTPS is the message inside the lock.",
      parts: [
        { at: ["h1", "h3"], name: "HTTP", text: "Port 80. Readable.", watch: "No checks at all." },
        { at: ["t1", "t3"], name: "TLS", text: "Hides, detects change, proves identity.", watch: "Used by many protocols." },
        { at: ["s1", "s3"], name: "HTTPS", text: "Port 443. HTTP plus those three.", watch: "Use it for every website." },
      ],
    },
  ],
});
