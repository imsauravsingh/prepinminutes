import type { InfographicSpec } from "@/components/infographic/types";
import type { BoardCard, Lesson, LessonFlow, LessonStep } from "@/components/lessons/types";
import { transportView } from "@/components/lessons/rules/transport";
import { transportCompareWorkflow } from "./workflows/transport-compare";
import { tcpWorkflow } from "./workflows/tcp";
import { udpWorkflow } from "./workflows/udp";

/*
 * TCP vs UDP (FND). What carries the bytes once you have the address.
 * Engines per step: 1 overview (compare + two workflows + infographic) · 2 diagram · 3 diagram + tap targets · 4 diagram
 * · 5 diagram + Try It (rules: transport) · 6 comparison · 7 sort · 8 diagram (head-of-line blocking) · 9 flip
 * · 10 comparison · 11 columns.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const UNKNOWN: LessonStep["metrics"] = {
  delivered: ["?", "warn"],
  time: ["?", "warn"],
  order: ["?", "warn"],
  setup: ["?", "warn"],
};
const ALL = ["sender", "net", "receiver"];
const SEND = (label?: string, count = 3): LessonFlow[] => [
  { from: "sender", to: "net", kind: "request", count, speed: 0.45, label },
  { from: "net", to: "receiver", kind: "request", count, speed: 0.45 },
];
const ACK = (label = "ACK"): LessonFlow => ({ from: "receiver", to: "sender", kind: "response", count: 2, speed: 0.4, label });

/** Step 7: apps to place on TCP or UDP. Exported for the checks. */
export const APP_CARDS: BoardCard[] = [
  { id: "call", text: "Video call", col: "udp", why: "A late frame is useless. Skip it and show the next one." },
  { id: "pay", text: "Card payment API", col: "tcp", why: "Every byte must arrive, once, in order." },
  { id: "dns", text: "DNS lookup", col: "udp", why: "One small question, one small answer. A handshake would double the time." },
  { id: "file", text: "File download", col: "tcp", why: "One missing byte corrupts the file." },
  {
    id: "game",
    text: "Player positions in a shooter",
    col: "udp",
    why: "Only the newest position matters. Resending an old one is wasted time.",
  },
  { id: "mail", text: "Sending email", col: "tcp", why: "Messages must arrive complete. Nobody notices 100 ms." },
  {
    id: "web",
    text: "Loading a web page (HTTP/1.1, HTTP/2)",
    col: "tcp",
    why: "HTML, CSS and JS must be complete. (HTTP/3 runs on UDP with its own reliability: QUIC.)",
  },
  {
    id: "metrics",
    text: "Server metrics every second",
    col: "udp",
    why: "Losing one sample of thousands is fine. StatsD uses UDP for this.",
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

export const TRANSPORT_INFOGRAPHIC: InfographicSpec = {
  domain: "system-design",
  slug: "networking-protocols",
  title: "TCP vs UDP",
  panels: [
    {
      kind: "split",
      tint: "blue",
      kicker: "TCP IN TWO LISTS",
      title: "Every system has two lists: what it does, and how well.",
      lead: "First, TCP. Tap any chip to see what it means.",
      sides: [
        {
          label: "FUNCTIONAL",
          title: "What TCP does",
          sub: "The jobs it takes on.",
          tint: "blue",
          svg: pic("Connect, send, confirm, close", "#cfe0f5", ["connect", "send", "confirm", "close"]),
          chips: [
            { label: "Opens a connection", tip: "Three messages (SYN, SYN-ACK, ACK) before any data." },
            { label: "Confirms data", tip: "The receiver says what has arrived (ACK)." },
            { label: "Sends lost data again", tip: "No confirmation in time means the sender repeats it." },
            { label: "Keeps order", tip: "The app reads the data in the order it was sent." },
          ],
        },
        {
          label: "NON-FUNCTIONAL",
          title: "How well it does it",
          sub: "The quality you get, and what it costs.",
          tint: "pink",
          svg: pic("Reliable, ordered, slower to start", "#f5d3e1", ["reliable", "ordered", "can wait"]),
          chips: [
            { label: "Reliability: high", tip: "Data arrives complete, or you get an error that the connection failed." },
            { label: "Start: slower", tip: "The handshake takes one round trip first." },
            { label: "On loss: waits", tip: "Later data is held until the missing piece arrives." },
            { label: "Header: 20+ bytes", tip: "Each segment carries numbers and confirmations." },
          ],
        },
      ],
    },
    {
      kind: "split",
      tint: "pink",
      kicker: "UDP IN TWO LISTS",
      title: "The same two lists for UDP",
      lead: "UDP does much less. That is the point.",
      sides: [
        {
          label: "FUNCTIONAL",
          title: "What UDP does",
          sub: "The jobs it takes on.",
          tint: "blue",
          svg: pic("Add a port and send", "#cfe0f5", ["add port", "send"]),
          chips: [
            { label: "Sends one message", tip: "Each message (datagram) travels on its own." },
            { label: "Picks the app", tip: "The port number says which app on the machine gets it." },
            { label: "Drops damaged data", tip: "A checksum finds damage. The packet is thrown away, not repeated." },
          ],
        },
        {
          label: "NON-FUNCTIONAL",
          title: "How well it does it",
          sub: "The quality you get, and what it costs.",
          tint: "pink",
          svg: pic("Quick, may be lost, any order", "#f5d3e1", ["quick", "may lose", "any order"]),
          chips: [
            { label: "Start: at once", tip: "No handshake. The first packet already carries data." },
            { label: "Reliability: none", tip: "A lost packet stays lost, unless the app sends it again." },
            { label: "Order: none", tip: "A later packet can arrive first." },
            { label: "Header: 8 bytes", tip: "Very little extra on each packet." },
          ],
        },
      ],
    },
    {
      kind: "tradeoff",
      tint: "purple",
      kicker: "WHO WINS, WHO LOSES",
      title: "Reliability or speed: which side wins here?",
      lead: "Reliability wins → TCP. Speed wins → UDP. Pick a side for each case.",
      items: [
        {
          left: "Reliability",
          right: "Speed",
          win: "left",
          context: "File download: an app update of 200 MB.",
          yes: "Use TCP. Every byte matters. A few extra seconds are fine.",
          no: "Over plain UDP, lost pieces stay lost. The file is broken and will not install.",
        },
        {
          left: "Reliability",
          right: "Speed",
          win: "left",
          context: "Bank payment: “pay ₹500” sent to the server.",
          yes: "Use TCP (with TLS). The request and the reply must arrive complete. An ID on each payment stops a double charge on retry.",
          no: "Over plain UDP, the request or the reply can vanish. You do not know if the money moved.",
        },
        {
          left: "Reliability",
          right: "Speed",
          win: "right",
          context: "Video call: you are talking to a friend right now.",
          yes: "Use UDP. A small glitch is better than a delay. Old sound is useless.",
          no: "Over TCP, one lost packet holds back everything after it. The call freezes, then lags.",
        },
        {
          left: "Reliability",
          right: "Speed",
          win: "right",
          context: "Live game: player positions, 30 times a second.",
          yes: "Use UDP. The next position replaces the lost one.",
          no: "Over TCP, the game waits to resend an old position. Players jump and lag.",
        },
      ],
    },
  ],
};

export const tcpUdpLesson: Lesson = {
  slug: "networking-protocols",
  title: "TCP vs UDP",
  subtitle: "Reliable and ordered, or fast and simple: which one carries your bytes.",
  level: "Beginner",
  minutes: 10,
  noLegend: true,
  nodes: [
    { id: "sender", label: "Sender", shape: "laptop", color: "client", u: 0, v: 4, size: 1.0 },
    {
      id: "net",
      label: "Internet",
      sub: "routers",
      caption: "packets can be lost",
      shape: "hex",
      color: "cdn",
      icon: "cloud",
      u: 7,
      v: 4,
      size: 1.0,
    },
    { id: "receiver", label: "Receiver", shape: "hex", color: "server", icon: "server", u: 14, v: 4, size: 1.0 },
  ],
  links: [
    { a: "sender", b: "net" },
    { a: "net", b: "receiver" },
    {
      a: "receiver",
      b: "sender",
      via: [
        [14, 9],
        [0, 9],
      ],
      dash: true,
    },
  ],
  metricsSpec: [
    { id: "delivered", label: "Delivered", icon: "heart" },
    { id: "time", label: "Transfer time", icon: "timer" },
    { id: "order", label: "Order", icon: "activity" },
    { id: "setup", label: "Setup", icon: "gauge" },
  ],
  config: {
    rules: "transport",
    controls: [
      { id: "udp", kind: "toggle", label: "Use UDP", help: "Off = TCP." },
      {
        id: "loss",
        kind: "slider",
        label: "Packet loss",
        help: "Share of packets the network drops.",
        values: [0, 1, 5, 10, 20],
        unit: "%",
      },
    ],
  },
  learn: [
    "Say what TCP and UDP each promise",
    "Walk the TCP handshake, ACKs and resends",
    "See what packet loss does to each",
    "Pick the right one for an app",
    "Explain head-of-line blocking and QUIC",
    "Answer “TCP or UDP?” in 30 seconds",
  ],
  steps: [
    base({
      short: "Watch both",
      tag: "PROBLEM",
      title: "Watch TCP and UDP send data",
      text: ["TCP and UDP both carry data between two apps. Watch each one, then compare them."],
      overview: {
        tone: "light",
        title: "TCP or UDP: what happens to your data?",
        context:
          "Data travels in small packets, and the network can lose some. TCP connects, checks and repeats. UDP just sends.",
        stages: [],
        workflow: [
          { name: "Compare", what: "Both side by side, at once.", map: transportCompareWorkflow },
          { name: "TCP", what: "Connects first. Lost data is sent again, and arrives in order.", map: tcpWorkflow },
          { name: "UDP", what: "Just sends. Lost data stays lost, and order can mix.", map: udpWorkflow },
        ],
        infographic: TRANSPORT_INFOGRAPHIC,
      },
      learned: 1,
    }),
    base({
      short: "Two ways",
      tag: "PROBLEM",
      title: "A phone call or a stack of postcards",
      text: [
        "Data crosses the internet in small <b>packets</b>. Routers can drop, delay or reorder them.",
        "<b>TCP</b> is a phone call: connect first, and everything said arrives, in order. <b>UDP</b> is postcards: just send, some may never arrive.",
      ],
      show: ALL,
      flows: [...SEND("packets"), { from: "net", to: "receiver", kind: "fail", count: 1, speed: 0.4 }],
      badges: { net: { text: "drops some packets", tone: "warn", icon: "warn" } },
      metrics: UNKNOWN,
      note: {
        type: "insight",
        title: "Both sit on IP",
        text: "IP gets a packet to the right machine. TCP and UDP sit on top and add ports, and (for TCP) reliability.",
      },
      learned: 1,
    }),
    base({
      short: "TCP",
      tag: "TECHNIQUE",
      title: "How TCP makes a lossy network reliable",
      text: ["TCP numbers every byte, waits for acknowledgements, and resends what's missing.", "Tap each phase."],
      show: ALL,
      flows: [...SEND("SYN", 1), ACK("SYN-ACK")],
      focus: [
        {
          id: "hs",
          label: "1 · Handshake",
          view: {
            flows: [...SEND("SYN", 1), ACK("SYN-ACK")],
            badges: { receiver: { text: "SYN → SYN-ACK → ACK", icon: "route" } },
          },
          text: "Three messages open the connection and agree starting numbers. One round trip before any data moves.",
        },
        {
          id: "send",
          label: "2 · Send",
          view: { flows: [...SEND("segments 1, 2, 3")], badges: { sender: { text: "numbered segments", icon: "layers" } } },
          text: "Data is cut into numbered segments, so the receiver can put them back in order.",
        },
        {
          id: "ack",
          label: "3 · ACK",
          view: {
            flows: [...SEND(undefined, 2), ACK("got up to 3")],
            badges: { receiver: { text: "ACK 3", tone: "good", icon: "heart" } },
          },
          text: "The receiver acknowledges what arrived. The sender only sends as fast as ACKs come back (flow and congestion control).",
        },
        {
          id: "resend",
          label: "4 · Resend",
          view: {
            flows: [
              { from: "sender", to: "net", kind: "request", count: 2, speed: 0.45, label: "resend 4" },
              { from: "net", to: "receiver", kind: "fail", count: 1, speed: 0.4 },
              ACK("still waiting for 4"),
            ],
            badges: { sender: { text: "no ACK for 4 → resend", tone: "warn", icon: "rotate" } },
          },
          text: "No ACK in time? The segment is resent and the sender slows down. Reliable, but loss costs time.",
        },
      ],
      metrics: { delivered: ["100%", "good"], time: ["?", "warn"], order: ["in order", "good"], setup: ["1 round trip", "warn"] },
      note: {
        type: "tip",
        title: "Say “connection-oriented”",
        text: "TCP keeps state on both ends for each connection. That's why a server can hold only so many open connections.",
      },
      learned: 2,
    }),
    base({
      short: "UDP",
      tag: "TECHNIQUE",
      title: "UDP: just send",
      text: [
        "No handshake, no ACKs, no resends, no ordering. Each datagram is on its own, with an 8-byte header (TCP's is 20+).",
        "Lost? Gone. Out of order? The app deals with it. In return: no setup delay and no waiting.",
      ],
      show: ALL,
      flows: [
        { from: "sender", to: "net", kind: "request", count: 4, speed: 0.6, label: "datagrams" },
        { from: "net", to: "receiver", kind: "request", count: 3, speed: 0.6 },
        { from: "net", to: "receiver", kind: "fail", count: 1, speed: 0.5 },
      ],
      badges: {
        sender: { text: "fire and forget", icon: "route" },
        receiver: { text: "1, 3, 2… (4 missing)", tone: "warn", icon: "warn" },
      },
      metrics: { delivered: ["< 100%", "warn"], time: ["?", "warn"], order: ["any order", "warn"], setup: ["none", "good"] },
      note: {
        type: "insight",
        title: "Reliability is optional, not impossible",
        text: "Apps that need some reliability over UDP build exactly what they need on top: games resend only key events.",
      },
      learned: 2,
    }),
    transportView(
      base({
        short: "Packet loss",
        tag: "TECHNIQUE",
        title: "What loss does to each",
        text: [
          "Send 100 packets. With no loss TCP takes ~250 ms (handshake + data) and UDP ~200 ms.",
          "Raise the loss. TCP still delivers everything, but resends and slowing down stretch the time. UDP stays fast and just loses data.",
        ],
        config: { set: {}, try: { control: "loss", text: "Set loss to 10%. Then switch to UDP." } },
        metrics: UNKNOWN,
        note: {
          type: "tip",
          title: "Why calls glitch instead of freezing",
          text: "Video calls use UDP: on a bad network you see a glitch, not a frozen picture waiting for a resend.",
        },
        learned: 3,
      }),
      { udp: false, loss: 0 },
    ),
    base({
      short: "Compare",
      tag: "TECHNIQUE",
      title: "TCP vs UDP, row by row",
      text: ["Press <b>Next</b> to go row by row."],
      board: {
        mode: "columns",
        prompt: "TCP vs UDP",
        compare: {
          rows: ["Connection", "Delivery", "Order", "Speed", "Header", "Used by"],
          reveal: true,
          guided: true,
          notes: [
            "TCP shakes hands before sending anything. UDP just sends.",
            "TCP resends anything lost, so everything arrives. UDP sends once; lost packets stay lost.",
            "TCP hands data over in order. UDP delivers in whatever order packets arrive.",
            "TCP slows down and waits when packets are lost. UDP keeps a steady pace no matter what.",
            "TCP's header is 20–60 bytes, UDP's is 8: less overhead per packet.",
            "TCP: web pages, databases, email, SSH. UDP: DNS, video calls, games, and QUIC (HTTP/3).",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>TCP</b>: reliable and ordered; pays a handshake and waits on loss.",
              "<b>UDP</b>: no handshake, no resends; fast and steady, but may lose or reorder.",
              "The deciding question: is late data still useful? If not, UDP. If every byte matters, TCP.",
            ],
          },
        },
        columns: [
          { id: "tcp", label: "TCP" },
          { id: "udp", label: "UDP" },
        ],
        cards: [
          { id: "t1", text: "Handshake first", col: "tcp", tone: "warn" },
          { id: "t2", text: "Guaranteed (resends)", col: "tcp", tone: "good" },
          { id: "t3", text: "In order", col: "tcp", tone: "good" },
          { id: "t4", text: "Slower under loss", col: "tcp", tone: "warn" },
          { id: "t5", text: "20–60 bytes", col: "tcp" },
          { id: "t6", text: "HTTP/1–2, databases, email, SSH", col: "tcp" },
          { id: "u1", text: "None", col: "udp", tone: "good" },
          { id: "u2", text: "Best effort", col: "udp", tone: "warn" },
          { id: "u3", text: "Any order", col: "udp", tone: "warn" },
          { id: "u4", text: "Fast, steady", col: "udp", tone: "good" },
          { id: "u5", text: "8 bytes", col: "udp" },
          { id: "u6", text: "DNS, video, games, QUIC (HTTP/3)", col: "udp" },
        ],
      },
      metrics: { delivered: ["100% / < 100%"], time: ["slower / faster"], order: ["in / any"], setup: ["1 RTT / none"] },
      note: {
        type: "insight",
        title: "The real question",
        text: "Is late data still useful? If not, UDP. If every byte matters, TCP.",
      },
      learned: 3,
    }),
    base({
      short: "Pick one",
      tag: "TECHNIQUE",
      title: "TCP or UDP?",
      text: ["Sort each app by what it can't live without: every byte, or speed."],
      board: {
        mode: "sort",
        prompt: "Tap an app, then its protocol",
        columns: [
          { id: "tcp", label: "TCP", tone: "good" },
          { id: "udp", label: "UDP", tone: "warn" },
        ],
        cards: APP_CARDS,
      },
      metrics: { delivered: ["100% / < 100%"], time: ["slower / faster"], order: ["in / any"], setup: ["1 RTT / none"] },
      note: {
        type: "tip",
        title: "Default to TCP",
        text: "Unless there's a clear reason (real-time, tiny messages), TCP is the safe answer.",
      },
      learned: 4,
    }),
    base({
      short: "HOL blocking",
      tag: "TECHNIQUE",
      title: "Head-of-line blocking, and QUIC",
      text: [
        "TCP delivers in order, so if segment 4 is lost, segments 5–20 wait even if they arrived. On HTTP/2 that stalls <b>every</b> file sharing the connection.",
        "<b>QUIC</b> (used by HTTP/3) runs over UDP and keeps each stream separate: one lost packet only holds up its own file.",
      ],
      show: ALL,
      state: { receiver: "busy" },
      flows: [
        { from: "sender", to: "net", kind: "request", count: 4, speed: 0.45, label: "5, 6, 7…" },
        { from: "net", to: "receiver", kind: "fail", count: 1, speed: 0.4, label: "4 lost" },
        { from: "net", to: "receiver", kind: "slow", count: 3, speed: 0.25 },
      ],
      badges: {
        receiver: { text: "5–20 waiting for 4", tone: "bad", icon: "clock" },
        sender: { text: "resend 4", tone: "warn", icon: "rotate" },
      },
      metrics: {
        delivered: ["100%", "good"],
        time: ["stalled", "bad"],
        order: ["in order", "good"],
        setup: ["1 round trip", "warn"],
      },
      note: {
        type: "insight",
        title: "QUIC also saves a round trip",
        text: "It merges the connection and TLS handshakes into one, and can resume with zero round trips.",
      },
      learned: 5,
    }),
    base({
      short: "Facts",
      tag: "TECHNIQUE",
      title: "Facts to have ready",
      text: ["Tap each card to check yourself."],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "port",
            text: "Port",
            sub: "what is it?",
            back: "A number that picks the app on a machine: 443 HTTPS, 53 DNS, 5432 Postgres.",
          },
          { id: "hs", text: "TCP handshake", sub: "how many messages?", back: "Three: SYN, SYN-ACK, ACK. Costs one round trip." },
          {
            id: "cc",
            text: "Congestion control",
            sub: "what does it do?",
            back: "TCP starts slow and backs off on loss, so it doesn't flood the network.",
          },
          {
            id: "ka",
            text: "Keep-alive / pooling",
            sub: "why?",
            back: "Reuse open TCP connections to skip the handshake on every request.",
          },
          {
            id: "tw",
            text: "TIME_WAIT",
            sub: "why care?",
            back: "Closed connections linger ~60 s. Opening and closing too many can exhaust ports.",
          },
          {
            id: "mc",
            text: "Multicast",
            sub: "TCP or UDP?",
            back: "UDP only: one packet to many receivers. TCP is strictly one-to-one.",
          },
        ],
      },
      metrics: { delivered: ["100% / < 100%"], time: ["slower / faster"], order: ["in / any"], setup: ["1 RTT / none"] },
      note: {
        type: "tip",
        title: "Connection pools",
        text: "In designs, say “a pool of connections to the database” to show you know handshakes cost.",
      },
      learned: 5,
    }),
    base({
      short: "Say it",
      tag: "SOLUTION",
      title: "“TCP or UDP?” in 30 seconds",
      text: ["Press <b>Next</b> for one line at a time; try to say it before you look."],
      board: {
        mode: "columns",
        prompt: "The answer",
        compare: {
          rows: ["Promise", "Cost", "Pick TCP", "Pick UDP", "Modern twist"],
          reveal: true,
          guided: true,
          notes: [
            "Open with the difference: TCP is reliable and ordered; UDP is best effort. Both add ports on top of IP.",
            "Name the cost: TCP pays a handshake and resends. Reusing connections (pools, keep-alive) avoids paying it again.",
            "Pick TCP when every byte matters: APIs, databases, file transfers.",
            "Pick UDP when late data is useless: calls, games, DNS, metrics.",
            "End with what's new: HTTP/3 runs on QUIC over UDP to avoid head-of-line blocking.",
          ],
          summary: {
            title: "The full 30-second answer",
            points: [
              "TCP: reliable and ordered, at the cost of a handshake and resends. UDP: best effort, fast.",
              "TCP for APIs, databases and files; UDP for calls, games, DNS and metrics.",
              "HTTP/3 uses QUIC over UDP to get reliability without head-of-line blocking.",
            ],
          },
        },
        columns: [
          { id: "what", label: "Say" },
          { id: "plus", label: "Bonus point", tone: "good" },
        ],
        cards: [
          { id: "w1", text: "TCP: reliable, ordered. UDP: best effort.", col: "what" },
          { id: "w2", text: "TCP pays a handshake and resends", col: "what" },
          { id: "w3", text: "When every byte matters", col: "what" },
          { id: "w4", text: "When late data is useless", col: "what" },
          { id: "w5", text: "HTTP/3 runs on QUIC over UDP", col: "what" },
          { id: "p1", text: "Both add ports on top of IP", col: "plus", tone: "good" },
          { id: "p2", text: "Reuse connections to avoid it", col: "plus", tone: "good" },
          { id: "p3", text: "APIs, databases, files", col: "plus", tone: "good" },
          { id: "p4", text: "Calls, games, DNS, metrics", col: "plus", tone: "good" },
          { id: "p5", text: "No head-of-line blocking", col: "plus", tone: "good" },
        ],
      },
      metrics: { delivered: ["100% / < 100%"], time: ["slower / faster"], order: ["in / any"], setup: ["1 RTT / none"] },
      note: { type: "tip", title: "Give an example", text: "“Chat messages over TCP, the live video next to it over UDP.”" },
      learned: 6,
    }),
    base({
      short: "Recap",
      tag: "RECAP",
      title: "Keep this page",
      text: [
        "TCP: connect, number, ACK, resend: reliable and ordered, slower under loss.",
        "UDP: just send: fast and simple, the app handles loss.",
      ],
      board: {
        mode: "columns",
        prompt: "Remember",
        columns: [
          { id: "do", label: "Do", tone: "good" },
          { id: "dont", label: "Mistakes", tone: "bad" },
        ],
        cards: [
          { id: "t1", text: "Ask: is late data still useful?", col: "do" },
          { id: "t2", text: "Reuse TCP connections (pools, keep-alive)", col: "do" },
          { id: "t3", text: "Mention QUIC / HTTP/3 for modern web", col: "do" },
          { id: "t4", text: "UDP for real-time media and tiny lookups", col: "do" },
          { id: "x1", text: "“UDP is always faster, so use it”", col: "dont" },
          { id: "x2", text: "Sending payments over UDP", col: "dont" },
          { id: "x3", text: "A new TCP connection per request", col: "dont" },
          { id: "x4", text: "Forgetting the handshake in latency maths", col: "dont" },
        ],
      },
      metrics: { delivered: ["100% / < 100%"], time: ["slower / faster"], order: ["in / any"], setup: ["1 RTT / none"] },
      note: {
        type: "next",
        title: "Up next",
        text: "HTTP, HTTPS & TLS: the language spoken over that TCP connection, and how it's kept private.",
      },
      learned: 6,
    }),
  ],
};
