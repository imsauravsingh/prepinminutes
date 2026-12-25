import type { InfographicSpec } from "@/components/infographic/types";
import type { BoardCard, Lesson, LessonFlow, LessonStep } from "@/components/lessons/types";
import { transportView } from "@/components/lessons/rules/transport";
import { transportCompareScene } from "./workflows/transport-compare";
import { tcpWorkflow } from "./workflows/tcp";
import { udpWorkflow } from "./workflows/udp";

/*
 * TCP vs UDP (FND). What carries the bytes once you have the address.
 * Engines per step: 1 overview (compare + two workflows + infographic) · 2 diagram · 3 diagram + tap targets · 4 diagram
 * · 5 diagram + Try It (rules: transport) · 6 comparison · 7 sort · 8 diagram (head-of-line blocking) · 9 flip
 * · 10 comparison · 11 columns.
 */

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone !== "info" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;
const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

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
  {
    id: "call",
    text: "Video call / VoIP (Voice over Internet Protocol)",
    col: "udp",
    why: "A late video frame or voice clip is useless in a live conversation. Skip it and play the next one.",
  },
  {
    id: "pay",
    text: "Card payment API (Application Programming Interface)",
    col: "tcp",
    why: "Every single byte must arrive once, complete, and in exact order.",
  },
  {
    id: "dns",
    text: "DNS (Domain Name System) lookup",
    col: "udp",
    why: "One tiny question and one tiny answer. A TCP (Transmission Control Protocol) handshake would double the wait time.",
  },
  { id: "file", text: "File download", col: "tcp", why: "Even one missing byte corrupts the entire file." },
  {
    id: "game",
    text: "Player positions in a shooter",
    col: "udp",
    why: "Only the newest player position matters. Resending an old position wastes time and causes lag.",
  },
  { id: "mail", text: "Sending email", col: "tcp", why: "Messages must arrive complete. Nobody notices an extra 100 ms." },
  {
    id: "web",
    text: "Loading a web page (HTTP/1.1, HTTP/2)",
    col: "tcp",
    why: "HTML, CSS, and JavaScript must arrive complete. (HTTP/3 (Hypertext Transfer Protocol version 3) runs on UDP (User Datagram Protocol) with its own reliability layer: QUIC (Quick UDP Internet Connections).)",
  },
  {
    id: "metrics",
    text: "Server metrics every second",
    col: "udp",
    why: "Losing one sample out of thousands is fine. Monitoring tools like StatsD use UDP (User Datagram Protocol) for this.",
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
      lead: "First, TCP (Transmission Control Protocol). Tap any chip to see what it means.",
      sides: [
        {
          label: "FUNCTIONAL",
          title: "What TCP does",
          sub: "The jobs it takes on.",
          tint: "blue",
          svg: pic("Connect, send, confirm, close", "#cfe0f5", ["connect", "send", "confirm", "close"]),
          chips: [
            {
              label: "Opens a connection",
              tip: "Three handshake messages — SYN (Synchronize), SYN-ACK, ACK (Acknowledge) — before any data moves, and FIN (Finish) to close.",
            },
            { label: "Confirms data", tip: "The receiver sends an ACK (Acknowledge) receipt saying what arrived." },
            { label: "Sends lost data again", tip: "No ACK (Acknowledge) in time triggers retransmission of the missing piece." },
            { label: "Keeps order", tip: "The app reads the data in the exact order it was sent." },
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
            { label: "Start: slower", tip: "The 3-way handshake costs one RTT (Round-Trip Time) before data moves." },
            { label: "On loss: waits", tip: "Later data is held back (HOL (Head-of-Line) blocking) until the missing piece arrives." },
            { label: "Header: 20+ bytes", tip: "Each segment carries sequence numbers, ACK (Acknowledge) numbers, and control flags." },
          ],
        },
      ],
    },
    {
      kind: "split",
      tint: "pink",
      kicker: "UDP IN TWO LISTS",
      title: "The same two lists for UDP",
      lead: "UDP (User Datagram Protocol) does much less. That is the point.",
      sides: [
        {
          label: "FUNCTIONAL",
          title: "What UDP does",
          sub: "The jobs it takes on.",
          tint: "blue",
          svg: pic("Add a port and send", "#cfe0f5", ["add port", "send"]),
          chips: [
            { label: "Sends one message", tip: "Each message (datagram) travels on its own — fire-and-forget." },
            { label: "Picks the app", tip: "The port number says which app on the machine gets it." },
            { label: "Drops damaged data", tip: "A checksum catches corruption. The damaged packet is thrown away, not retransmitted." },
          ],
        },
        {
          label: "NON-FUNCTIONAL",
          title: "How well it does it",
          sub: "The quality you get, and what it costs.",
          tint: "pink",
          svg: pic("Quick, may be lost, any order", "#f5d3e1", ["quick", "may lose", "any order"]),
          chips: [
            { label: "Start: at once", tip: "No handshake, zero RTT (Round-Trip Time) setup wait. The first packet carries data." },
            { label: "Reliability: none", tip: "A lost packet stays lost unless the app chooses to resend it." },
            { label: "Order: none", tip: "A later packet can arrive before an earlier one." },
            { label: "Header: 8 bytes", tip: "Tiny overhead on each packet — just ports, length, and checksum." },
          ],
        },
      ],
    },
    {
      kind: "tradeoff",
      tint: "purple",
      kicker: "WHO WINS, WHO LOSES",
      title: "Reliability or speed: which side wins here?",
      lead: "Reliability wins → TCP (Transmission Control Protocol). Speed wins → UDP (User Datagram Protocol). Pick a side for each case.",
      items: [
        {
          left: "Reliability",
          right: "Speed",
          win: "left",
          context: "File download: an app update of 200 MB.",
          yes: "Use TCP (Transmission Control Protocol). Every byte matters. A few extra seconds are fine.",
          no: "Over plain UDP (User Datagram Protocol), lost pieces stay lost. The file is broken and will not install.",
        },
        {
          left: "Reliability",
          right: "Speed",
          win: "left",
          context: "Bank payment: “pay ₹500” sent to the server.",
          yes: "Use TCP (Transmission Control Protocol) with TLS (Transport Layer Security). The request and reply must arrive complete. An ID on each payment stops a double charge on retry.",
          no: "Over plain UDP (User Datagram Protocol), the request or reply can vanish. You do not know if the money moved.",
        },
        {
          left: "Reliability",
          right: "Speed",
          win: "right",
          context: "Video call: you are talking to a friend right now.",
          yes: "Use UDP (User Datagram Protocol). For VoIP (Voice over Internet Protocol) and live video, a tiny glitch is better than a freeze.",
          no: "Over TCP (Transmission Control Protocol), one lost packet triggers HOL (Head-of-Line) blocking. The call freezes, then lags.",
        },
        {
          left: "Reliability",
          right: "Speed",
          win: "right",
          context: "Live game: player positions, 30 times a second.",
          yes: "Use UDP (User Datagram Protocol). The next position immediately replaces the lost one.",
          no: "Over TCP (Transmission Control Protocol), the game waits to retransmit an old position. Players rubber-band and lag.",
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
      { id: "udp", kind: "toggle", label: "Use UDP", help: "Off = TCP (Transmission Control Protocol)." },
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
      text: [
        rpPill("TRANSPORT LAYER · TWO DELIVERY STYLES", "info") +
          rpFlow("App data over IP", "TCP (checked) or UDP (instant)", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Mailing a parcel with a <b>signature required</b> versus dropping a <b>postcard</b> in the mailbox. Both travel on the same roads — <b>IP (Internet Protocol)</b> — but one checks every box arrived and the other just sends it fast.",
          ) +
          rpCard(
            "what",
            "What you are watching",
            "Play the <b>Compare</b>, <b>TCP (Transmission Control Protocol)</b>, and <b>UDP (User Datagram Protocol)</b> tabs on the left to see what happens when packet 2 gets lost on the internet.",
          ) +
          rpCard(
            "why",
            "Why every engineer learns this",
            "Choosing the wrong transport protocol either <b>freezes a live video call</b> (waiting to resend old frames) or <b>corrupts a payment or download</b> (silently losing bytes).",
          ),
      ],
      overview: {
        tone: "light",
        title: "TCP or UDP: what happens to your data?",
        context:
          "Data travels in small packets over IP (Internet Protocol), and the network can lose some. TCP (Transmission Control Protocol) connects, checks, and repeats. UDP (User Datagram Protocol) just sends.",
        stages: [],
        workflow: [
          { name: "Compare", what: "Both side by side, at once.", scene: transportCompareScene },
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
        rpPill("PACKET NETWORKS · UNRELIABLE ROADS", "warn") +
          rpFlow("Big message", "Small packets (MTU) over IP", "warn") +
          rpCard(
            "tip",
            "Think of it like…",
            "Tearing a 10-page letter into separate envelopes so each fits through the mail slot — the network's <b>MTU (Maximum Transmission Unit)</b>, typically 1,500 bytes. Along the way, busy routers can drop, delay, or shuffle envelopes.",
          ) +
          rpCard(
            "what",
            "Two ways to handle messy roads",
            "<b>TCP (Transmission Control Protocol)</b> works like a phone call: connect first, confirm every piece, and deliver in exact order. <b>UDP (User Datagram Protocol)</b> works like postcards: drop them in the box and move on.",
          ) +
          rpCard(
            "why",
            "Where IP (Internet Protocol) fits",
            "<b>IP (Internet Protocol)</b> only gets a packet to the right computer. <b>TCP</b> and <b>UDP</b> sit on top of IP to pick the exact app using a <b>port number</b> — and for TCP, add reliability.",
          ),
      ],
      flowOverview: {
        buttonLabel: "View packet journey",
        title: "From app message to network packets",
        subtitle: "How your data crosses an unreliable internet.",
        chain: ["App message", "Slice to fit MTU", "IP routers (may drop)", "TCP or UDP at receiver"],
        items: [
          {
            badge: "1",
            label: "Slice into packets",
            detail: "Large payloads are split to fit the network's MTU (Maximum Transmission Unit) so routers can forward them.",
            tone: "info",
          },
          {
            badge: "2",
            label: "Routers do best-effort",
            detail: "IP (Internet Protocol) routers forward each packet independently — packets can be dropped, delayed, or reordered.",
            tone: "warn",
          },
          {
            badge: "3",
            label: "Transport layer decides",
            detail: "TCP (Transmission Control Protocol) fixes losses and ordering; UDP (User Datagram Protocol) hands whatever arrives straight to the app.",
            tone: "ok",
          },
        ],
      },
      show: ALL,
      flows: [...SEND("packets"), { from: "net", to: "receiver", kind: "fail", count: 1, speed: 0.4 }],
      badges: { net: { text: "drops some packets", tone: "warn", icon: "warn" } },
      metrics: UNKNOWN,
      note: {
        type: "insight",
        title: "Both sit on IP (Internet Protocol)",
        text: "IP (Internet Protocol) gets a packet to the right machine. TCP (Transmission Control Protocol) and UDP (User Datagram Protocol) sit on top and add ports — and for TCP, reliability.",
      },
      learned: 1,
    }),
    base({
      short: "TCP",
      tag: "TECHNIQUE",
      title: "How TCP makes a lossy network reliable",
      promoteFocus: true,
      sectionLabel: "TCP (Transmission Control Protocol)",
      text: [
        rpPill("TCP · RELIABLE & ORDERED", "ok") +
          rpFlow("3-way handshake", "Number → ACK → Retransmit", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Calling a friend to read out a bank account number: you confirm they can hear you first, read the digits in order, wait for them to say “got it”, and repeat any digit lost to static.",
          ) +
          rpCard(
            "what",
            "Tap each of the 4 phases",
            "Walk through the <b>3-way handshake</b>, <b>numbered segments</b>, <b>ACK (Acknowledge)</b> receipts with <b>congestion control</b>, and <b>retransmission</b>.",
          ),
      ],
      flowOverview: {
        buttonLabel: "View full TCP lifecycle",
        title: "TCP (Transmission Control Protocol) lifecycle",
        subtitle: "How TCP turns a lossy IP (Internet Protocol) network into a clean, ordered byte stream.",
        chain: ["SYN → SYN-ACK → ACK", "Numbered Segments", "ACK + Congestion Control", "Retransmit Loss", "Close (FIN)"],
        items: [
          {
            badge: "1",
            label: "3-Way Handshake",
            detail: "SYN (Synchronize), SYN-ACK, and ACK (Acknowledge) open the connection and agree starting numbers. Costs 1 RTT (Round-Trip Time).",
            tone: "info",
          },
          {
            badge: "2",
            label: "Numbered segments",
            detail: "Data is sliced to fit the MTU (Maximum Transmission Unit) and numbered so the receiver reassembles bytes in exact order.",
            tone: "info",
          },
          {
            badge: "3",
            label: "ACK & congestion control",
            detail: "The receiver sends ACK (Acknowledge) receipts; the sender ramps speed up gradually and slows down if packets drop.",
            tone: "ok",
          },
          {
            badge: "4",
            label: "Retransmission on loss",
            detail: "If no ACK (Acknowledge) arrives in time, TCP resends the missing segment from its send buffer.",
            tone: "warn",
          },
          {
            badge: "5",
            label: "Clean close (FIN)",
            detail: "When finished, both sides exchange FIN (Finish) and ACK (Acknowledge) messages to tear down the connection cleanly.",
            tone: "info",
          },
        ],
      },
      show: ALL,
      flows: [...SEND("SYN", 1), ACK("SYN-ACK")],
      focus: [
        {
          id: "hs",
          label: "1 · Handshake",
          title: "3-Way Handshake: SYN → SYN-ACK → ACK",
          view: {
            flows: [...SEND("SYN", 1), ACK("SYN-ACK")],
            badges: { receiver: { text: "SYN → SYN-ACK → ACK", icon: "route" } },
          },
          html: true,
          text:
            rpPill("PHASE 1 · CONNECTION SETUP", "info") +
            rpFlow("SYN → SYN-ACK → ACK", "1 RTT before data", "warn") +
            rpCard(
              "tip",
              "Think of it like…",
              "Starting a phone call: “Hello, can you hear me?” (<b>SYN</b>) → “Yes, I hear you! Can you hear me?” (<b>SYN-ACK</b>) → “Loud and clear, let's talk!” (<b>ACK</b>).",
            ) +
            rpCard(
              "what",
              "What the 3 messages do",
              "<b>SYN (Synchronize)</b> picks a starting sequence number, <b>SYN-ACK</b> confirms it and picks the receiver's number, and <b>ACK (Acknowledge)</b> locks both sides in. Later, <b>FIN (Finish)</b> closes the call cleanly.",
            ) +
            rpCard(
              "bad",
              "The cost",
              "No app data moves until this finishes — paying one full <b>RTT (Round-Trip Time)</b> on every brand-new connection.",
            ),
        },
        {
          id: "send",
          label: "2 · Send",
          title: "Slice and number every segment",
          view: { flows: [...SEND("segments 1, 2, 3")], badges: { sender: { text: "numbered segments", icon: "layers" } } },
          html: true,
          text:
            rpPill("PHASE 2 · NUMBERED SEGMENTS", "info") +
            rpFlow("Byte stream", "Segments 1, 2, 3 (fit MTU)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Numbering every page of a manuscript before mailing it in separate envelopes. Even if page 3 arrives before page 2, the reader puts them right back in order.",
            ) +
            rpCard(
              "what",
              "How TCP (Transmission Control Protocol) tracks bytes",
              "TCP cuts your data into pieces that fit the network's <b>MTU (Maximum Transmission Unit)</b> and stamps each segment with a <b>sequence number</b>.",
            ) +
            rpCard(
              "good",
              "Why numbering matters",
              "The receiver immediately spots any gap (like 1, 3 — where is 2?) and never hands out-of-order garbage to your app.",
            ),
        },
        {
          id: "ack",
          label: "3 · ACK",
          title: "ACK receipts & Congestion Control",
          view: {
            flows: [...SEND(undefined, 2), ACK("got up to 3")],
            badges: { receiver: { text: "ACK 3", tone: "good", icon: "heart" } },
          },
          html: true,
          text:
            rpPill("PHASE 3 · CONFIRM & PACE", "ok") +
            rpFlow("Segments 1, 2, 3", "ACK 3 (safe to send more)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Texting “Got boxes 1–3, send the next batch!” — and driving slowly in fog until you know the road ahead is clear.",
            ) +
            rpCard(
              "what",
              "ACK (Acknowledge) + Flow & Congestion Control",
              "The receiver sends an <b>ACK (Acknowledge)</b> confirming everything received with no gaps. <b>Flow control</b> stops the sender from flooding a slow receiver, while <b>congestion control</b> starts slow and only speeds up while the network handles it cleanly.",
            ) +
            rpCard(
              "good",
              "Big win",
              "The internet doesn't melt down under traffic spikes because every TCP sender automatically paces itself.",
            ),
        },
        {
          id: "resend",
          label: "4 · Resend",
          title: "Retransmission when a packet vanishes",
          view: {
            flows: [
              { from: "sender", to: "net", kind: "request", count: 2, speed: 0.45, label: "resend 4" },
              { from: "net", to: "receiver", kind: "fail", count: 1, speed: 0.4 },
              ACK("still waiting for 4"),
            ],
            badges: { sender: { text: "no ACK for 4 → resend", tone: "warn", icon: "rotate" } },
          },
          html: true,
          text:
            rpPill("PHASE 4 · RETRANSMISSION", "warn") +
            rpFlow("No ACK for 4", "Resend 4 + slow down", "warn") +
            rpCard(
              "tip",
              "Think of it like…",
              "Keeping a photocopy of every page you mail until your friend confirms it arrived. If page 4 gets lost in the rain, you mail a fresh copy and slow down.",
            ) +
            rpCard(
              "what",
              "How retransmission works",
              "TCP keeps a copy of unconfirmed segments in memory. When no <b>ACK (Acknowledge)</b> returns in time (or the receiver repeats “still waiting for 4”), TCP <b>retransmits</b> segment 4.",
            ) +
            rpCard(
              "bad",
              "The trade-off",
              "Loss also tells <b>congestion control</b> the road is jammed, so TCP cuts its sending speed. Data arrives 100% intact, but packet loss costs extra <b>RTT (Round-Trip Time)</b>.",
            ),
        },
      ],
      metrics: { delivered: ["100%", "good"], time: ["?", "warn"], order: ["in order", "good"], setup: ["1 round trip", "warn"] },
      note: {
        type: "tip",
        title: "Say “connection-oriented”",
        text: "TCP (Transmission Control Protocol) keeps state on both ends for every open connection until FIN (Finish) closes it. That is why a server can hold only so many open connections.",
      },
      learned: 2,
    }),
    base({
      short: "UDP",
      tag: "TECHNIQUE",
      title: "UDP: fire and forget",
      text: [
        rpPill("UDP · FIRE-AND-FORGET", "warn") +
          rpFlow("App message + 8-byte header", "Send now (0 RTT setup)", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Tossing postcards into a mailbox or speaking on a live walkie-talkie. You don't wait for a handshake, you don't keep a copy, and if a word drops in static, you just keep talking.",
          ) +
          rpCard(
            "what",
            "What UDP (User Datagram Protocol) skips",
            "No <b>SYN (Synchronize)</b> handshake, no <b>ACK (Acknowledge)</b> receipts, no <b>retransmission</b>, and no ordering. Each message (called a <b>datagram</b>) carries only an <b>8-byte header</b> (versus 20+ bytes for TCP).",
          ) +
          rpCard(
            "good",
            "Big win",
            "Zero <b>RTT (Round-Trip Time)</b> setup wait and zero stalling on loss — ideal for <b>VoIP (Voice over Internet Protocol)</b> calls, live video, multiplayer games, and quick <b>DNS (Domain Name System)</b> lookups.",
          ) +
          rpCard(
            "bad",
            "Watch out",
            "Lost packets stay lost and packets can arrive out of order (1, 3, 2…). If an app wants any reliability over UDP, the app itself has to build it.",
          ),
      ],
      flowOverview: {
        buttonLabel: "View UDP fire-and-forget",
        title: "UDP (User Datagram Protocol) flow",
        subtitle: "Minimal header, zero waiting, app owns any recovery.",
        chain: ["App data", "Add 8-byte UDP header (port)", "Send immediately", "Receiver gets what arrives"],
        items: [
          {
            badge: "1",
            label: "Zero handshake",
            detail: "No SYN (Synchronize) / ACK (Acknowledge) setup — the very first packet carries real app data.",
            tone: "ok",
          },
          {
            badge: "2",
            label: "Tiny 8-byte header",
            detail: "Only source port, destination port, length, and checksum — far lighter than TCP's 20–60 byte header.",
            tone: "info",
          },
          {
            badge: "3",
            label: "No resend, no stall",
            detail: "If packet 4 drops, UDP never pauses packet 5. Great when fresh data beats old data.",
            tone: "warn",
          },
        ],
      },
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
        text: "Apps that need selective reliability over UDP (User Datagram Protocol) build just what they need on top — for example, games resend only key events like a player scoring.",
      },
      learned: 2,
    }),
    transportView(
      base({
        short: "Packet loss",
        tag: "TECHNIQUE",
        title: "What loss does to each",
        text: [
          rpPill("TRY IT · PACKET LOSS SIMULATOR", "info") +
            rpFlow("10% packet loss", "TCP slows down · UDP drops 10", "warn") +
            rpCard(
              "tip",
              "Think of it like…",
              "Driving a delivery van down a bumpy road: <b>TCP (Transmission Control Protocol)</b> stops and goes back for every dropped box, while <b>UDP (User Datagram Protocol)</b> arrives right on time with a few boxes missing.",
            ) +
            rpCard(
              "what",
              "Baseline with 0% loss (example 100-packet transfer)",
              "With zero loss, <b>TCP</b> takes about <code>250 ms</code> (handshake + data) and <b>UDP</b> takes about <code>200 ms</code> (no handshake).",
            ) +
            rpCard(
              "why",
              "Raise Packet loss to 10%, then toggle UDP",
              "<b>TCP</b> still delivers <b>100%</b> of packets, but <b>retransmission</b> and <b>congestion control</b> stretch the transfer time. <b>UDP</b> stays fast at <code>200 ms</code> and simply loses ~10 packets.",
            ),
        ],
        flowOverview: {
          buttonLabel: "Compare under loss",
          title: "How TCP and UDP react to packet loss",
          subtitle: "Same 100-packet example transfer as packet loss rises.",
          chain: ["0% loss (250 ms vs 200 ms)", "Raise loss to 10%", "TCP: 100% delivered, slower", "UDP: ~90% delivered, steady"],
          items: [
            {
              badge: "0%",
              label: "Clean network",
              detail: "TCP (Transmission Control Protocol) pays 1 RTT (Round-Trip Time) for the handshake (~250 ms); UDP (User Datagram Protocol) starts immediately (~200 ms).",
              tone: "info",
            },
            {
              badge: "TCP",
              label: "10% loss on TCP",
              detail: "Missing packets trigger retransmission and congestion control backoff — 100/100 arrive, but transfer time climbs.",
              tone: "warn",
            },
            {
              badge: "UDP",
              label: "10% loss on UDP",
              detail: "No resends and no slowing down — transfer finishes fast, with ~90/100 packets delivered.",
              tone: "ok",
            },
          ],
        },
        config: { set: {}, try: { control: "loss", text: "Set loss to 10%. Then switch to UDP." } },
        metrics: UNKNOWN,
        note: {
          type: "tip",
          title: "Why calls glitch instead of freezing",
          text: "Video and VoIP (Voice over Internet Protocol) calls use UDP (User Datagram Protocol): on weak Wi-Fi you hear a tiny glitch instead of a frozen picture waiting for a resend.",
        },
        learned: 3,
      }),
      { udp: false, loss: 0 },
    ),
    base({
      short: "Compare",
      tag: "TECHNIQUE",
      title: "TCP vs UDP, row by row",
      text: [
        rpPill("SIDE-BY-SIDE COMPARISON", "info") +
          rpFlow("Every byte matters → TCP", "Freshness matters → UDP", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Comparing a <b>signed courier</b> against <b>express postcards</b> across 6 everyday criteria before you choose one for your system.",
          ) +
          rpCard(
            "what",
            "Walk through the table",
            "Press <b>Next</b> to reveal one row at a time comparing <b>TCP (Transmission Control Protocol)</b> and <b>UDP (User Datagram Protocol)</b> on setup, delivery, order, speed, header size, and real-world apps.",
          ),
      ],
      board: {
        mode: "columns",
        prompt: "TCP vs UDP",
        compare: {
          rows: ["Connection", "Delivery", "Order", "Speed", "Header", "Used by"],
          reveal: true,
          guided: true,
          notes: [
            "TCP (Transmission Control Protocol) runs a 3-way handshake — SYN (Synchronize), SYN-ACK, ACK (Acknowledge) — before sending anything. UDP (User Datagram Protocol) just sends.",
            "TCP retransmits anything lost so 100% arrives. UDP sends once; lost packets stay lost.",
            "TCP hands bytes to the app in exact order. UDP delivers packets in whatever order they arrive.",
            "TCP slows down (congestion control) and waits when packets drop. UDP keeps a steady pace no matter what.",
            "TCP's header is 20–60 bytes; UDP's is just 8 bytes — less overhead on every packet.",
            "TCP: HTTP/1.1 & HTTP/2 (Hypertext Transfer Protocol), databases, email, SSH (Secure Shell). UDP: DNS (Domain Name System), VoIP (Voice over Internet Protocol) calls, games, and QUIC (Quick UDP Internet Connections) for HTTP/3.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>TCP (Transmission Control Protocol)</b>: reliable and ordered; pays a 1 RTT (Round-Trip Time) handshake and waits on loss.",
              "<b>UDP (User Datagram Protocol)</b>: no handshake, no resends; fast and steady, but may lose or reorder packets.",
              "The deciding question: <b>is late data still useful?</b> If not, UDP. If every byte matters, TCP.",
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
        text: "Is late data still useful? If not, pick UDP (User Datagram Protocol). If every byte matters, pick TCP (Transmission Control Protocol).",
      },
      learned: 3,
    }),
    base({
      short: "Pick one",
      tag: "TECHNIQUE",
      title: "TCP or UDP?",
      text: [
        rpPill("PRACTICE · PICK THE PROTOCOL", "info") +
          rpFlow("Late data still useful?", "Yes → TCP · No → UDP", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Asking one plain question before every card: “If this piece arrives 2 seconds late, would the user still want it, or has the moment already passed?”",
          ) +
          rpCard(
            "good",
            "Choose TCP (Transmission Control Protocol)",
            "When missing even one byte breaks the feature — payments, file downloads, email, and classic <b>HTTP (Hypertext Transfer Protocol)</b> web pages.",
          ) +
          rpCard(
            "what",
            "Choose UDP (User Datagram Protocol)",
            "When speed and freshness beat perfection — <b>VoIP (Voice over Internet Protocol)</b> calls, live games, tiny <b>DNS (Domain Name System)</b> queries, and per-second metrics.",
          ),
      ],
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
        title: "Default to TCP (Transmission Control Protocol)",
        text: "Unless there is a clear reason (live media, real-time games, tiny DNS lookups), TCP (Transmission Control Protocol) is the safe default.",
      },
      learned: 4,
    }),
    base({
      short: "HOL blocking",
      tag: "TECHNIQUE",
      title: "Head-of-line blocking, and QUIC",
      text: [
        rpPill("MODERN WEB · HOL BLOCKING & QUIC", "bad") +
          rpFlow("Packet 4 lost on TCP", "Packets 5–20 stalled", "bad") +
          rpCard(
            "tip",
            "Think of it like…",
            "A <b>single-lane grocery checkout</b>: if shopper #4 forgot their wallet, shoppers #5 through #20 stand frozen behind them even though their groceries are already bagged. That is <b>HOL (Head-of-Line) blocking</b>.",
          ) +
          rpCard(
            "bad",
            "Why TCP (Transmission Control Protocol) stalls",
            "Because TCP promises strict byte order, losing segment 4 forces the receiver to hold segments 5–20 until segment 4 is retransmitted. On <b>HTTP/2 (Hypertext Transfer Protocol version 2)</b>, one lost packet stalls <b>every</b> file sharing that connection.",
          ) +
          rpCard(
            "good",
            "How QUIC & HTTP/3 solve it",
            "<b>QUIC (Quick UDP Internet Connections)</b> — the transport under <b>HTTP/3 (Hypertext Transfer Protocol version 3)</b> — runs over <b>UDP (User Datagram Protocol)</b> and opens independent lanes (streams). One lost packet only pauses its own file, and QUIC merges the connection + <b>TLS (Transport Layer Security)</b> handshake to save a full <b>RTT (Round-Trip Time)</b>.",
          ),
      ],
      flowOverview: {
        buttonLabel: "TCP vs QUIC under loss",
        title: "Head-of-Line (HOL) blocking vs QUIC streams",
        subtitle: "Why HTTP/3 moved from TCP to QUIC over UDP.",
        chain: ["Segment 4 lost", "TCP: 5–20 wait (HOL blocking)", "QUIC over UDP: other streams keep moving"],
        items: [
          {
            badge: "TCP",
            label: "Single ordered lane",
            detail: "TCP (Transmission Control Protocol) cannot deliver segments 5–20 until missing segment 4 is retransmitted — causing HOL (Head-of-Line) blocking.",
            tone: "bad",
          },
          {
            badge: "QUIC",
            label: "Independent streams on UDP",
            detail: "QUIC (Quick UDP Internet Connections) adds per-stream reliability on top of UDP (User Datagram Protocol), so a lost image packet never stalls your CSS or API call.",
            tone: "ok",
          },
          {
            badge: "0-RTT",
            label: "Faster secure startup",
            detail: "QUIC combines transport setup with TLS (Transport Layer Security) into 1 RTT (Round-Trip Time) — and 0 RTT when reconnecting.",
            tone: "ok",
          },
        ],
      },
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
        title: "QUIC (Quick UDP Internet Connections) also saves a round trip",
        text: "It merges the connection and TLS (Transport Layer Security) handshakes into one RTT (Round-Trip Time), and can resume repeat visits in zero round trips.",
      },
      learned: 5,
    }),
    base({
      short: "Facts",
      tag: "TECHNIQUE",
      title: "Facts to have ready",
      text: [
        rpPill("INTERVIEW FLASHCARDS · 6 MUST-KNOWS", "info") +
          rpFlow("Tap a card", "Check your answer", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "The 6 quick follow-up questions interviewers love to ask right after “TCP or UDP?” — test yourself before flipping each card.",
          ) +
          rpCard(
            "what",
            "What these 6 cards cover",
            "<b>Port numbers</b>, the <b>3-way handshake</b>, <b>congestion control</b>, <b>connection pooling / keep-alive</b>, <b>TIME_WAIT</b> after <b>FIN (Finish)</b>, and <b>multicast</b>.",
          ),
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "port",
            text: "Port",
            sub: "what is it?",
            back: "A number that picks the app on a machine: 443 HTTPS (Hypertext Transfer Protocol Secure), 53 DNS (Domain Name System), 5432 Postgres.",
          },
          {
            id: "hs",
            text: "TCP handshake",
            sub: "how many messages?",
            back: "Three: SYN (Synchronize), SYN-ACK, ACK (Acknowledge). Costs one RTT (Round-Trip Time).",
          },
          {
            id: "cc",
            text: "Congestion control",
            sub: "what does it do?",
            back: "TCP (Transmission Control Protocol) starts slow and backs off on packet loss so it does not flood the network.",
          },
          {
            id: "ka",
            text: "Keep-alive / pooling",
            sub: "why?",
            back: "Reuse open TCP (Transmission Control Protocol) connections to skip the 3-way handshake on every request.",
          },
          {
            id: "tw",
            text: "TIME_WAIT",
            sub: "why care?",
            back: "After FIN (Finish), closed TCP connections linger ~60 s so stray packets clear. Opening and closing too many can exhaust ports.",
          },
          {
            id: "mc",
            text: "Multicast",
            sub: "TCP or UDP?",
            back: "UDP (User Datagram Protocol) only: one packet to many receivers. TCP (Transmission Control Protocol) is strictly one-to-one.",
          },
        ],
      },
      metrics: { delivered: ["100% / < 100%"], time: ["slower / faster"], order: ["in / any"], setup: ["1 RTT / none"] },
      note: {
        type: "tip",
        title: "Connection pools",
        text: "In designs, say “a pool of TCP (Transmission Control Protocol) connections to the database” to show you know 3-way handshakes cost an RTT (Round-Trip Time).",
      },
      learned: 5,
    }),
    base({
      short: "Say it",
      tag: "SOLUTION",
      title: "“TCP or UDP?” in 30 seconds",
      text: [
        rpPill("INTERVIEW SCRIPT · 5 BEATS", "ok") +
          rpFlow("Promise → Cost → Examples", "Close with QUIC / HTTP/3", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "A clean 5-line movie trailer: state the core difference in one breath, name the trade-off, give two crisp examples, and drop the modern <b>QUIC (Quick UDP Internet Connections)</b> / <b>HTTP/3 (Hypertext Transfer Protocol version 3)</b> bonus.",
          ) +
          rpCard(
            "what",
            "Practice out loud",
            "Press <b>Next</b> to reveal one row at a time — try saying your answer aloud before peeking at the card.",
          ),
      ],
      board: {
        mode: "columns",
        prompt: "The answer",
        compare: {
          rows: ["Promise", "Cost", "Pick TCP", "Pick UDP", "Modern twist"],
          reveal: true,
          guided: true,
          notes: [
            "Open with the difference: TCP (Transmission Control Protocol) is reliable and ordered; UDP (User Datagram Protocol) is best effort. Both add ports on top of IP (Internet Protocol).",
            "Name the cost: TCP pays a 3-way handshake and resends. Reusing connections (pools, keep-alive) avoids paying that RTT (Round-Trip Time) again.",
            "Pick TCP when every byte matters: APIs (Application Programming Interfaces), databases, file transfers.",
            "Pick UDP when late data is useless: VoIP (Voice over Internet Protocol) calls, games, DNS (Domain Name System), metrics.",
            "End with what's new: HTTP/3 (Hypertext Transfer Protocol version 3) runs on QUIC (Quick UDP Internet Connections) over UDP to eliminate HOL (Head-of-Line) blocking.",
          ],
          summary: {
            title: "The full 30-second answer",
            points: [
              "TCP (Transmission Control Protocol): reliable and ordered, at the cost of a handshake and resends. UDP (User Datagram Protocol): best effort, fast.",
              "TCP for APIs, databases, and files; UDP for live calls, games, DNS (Domain Name System), and metrics.",
              "HTTP/3 (Hypertext Transfer Protocol version 3) uses QUIC (Quick UDP Internet Connections) over UDP to get reliability without HOL (Head-of-Line) blocking.",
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
      note: {
        type: "tip",
        title: "Give an example",
        text: "“Chat messages over TCP (Transmission Control Protocol), the live video next to it over UDP (User Datagram Protocol).”",
      },
      learned: 6,
    }),
    base({
      short: "Recap",
      tag: "RECAP",
      title: "Keep this page",
      text: [
        rpPill("CHEAT SHEET · TCP VS UDP", "ok") +
          rpFlow("Every byte → TCP", "Live speed → UDP · Modern web → QUIC", "ok") +
          rpCard(
            "good",
            "TCP (Transmission Control Protocol)",
            "Connect via <b>SYN / SYN-ACK / ACK</b>, number segments, confirm with <b>ACK (Acknowledge)</b>, <b>retransmit</b> losses, pace with <b>congestion control</b>, and close with <b>FIN (Finish)</b>.",
          ) +
          rpCard(
            "what",
            "UDP (User Datagram Protocol)",
            "<b>Fire-and-forget</b>: 8-byte header, zero setup <b>RTT (Round-Trip Time)</b>, steady speed — the app handles any missing packets.",
          ) +
          rpCard(
            "tip",
            "Think of it like…",
            "Default to <b>TCP</b> for correctness, switch to <b>UDP</b> when late data is useless, and remember <b>QUIC (Quick UDP Internet Connections)</b> / <b>HTTP/3 (Hypertext Transfer Protocol version 3)</b> gives you independent reliable streams without <b>HOL (Head-of-Line) blocking</b>.",
          ),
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
        text: "HTTP (Hypertext Transfer Protocol), HTTPS (Hypertext Transfer Protocol Secure) & TLS (Transport Layer Security): the language spoken over that TCP connection, and how it is kept private.",
      },
      learned: 6,
    }),
  ],
};
