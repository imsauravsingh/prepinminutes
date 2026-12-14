import { at, detailed, makeMap, trip, type Step } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * TCP at four levels: one small file sent as three pieces. Piece 2 is lost on the way, sent again, and the receiving app still
 * gets 1, 2, 3 in order. All timings are illustrative.
 */
const HOP = { travel: 0.6 };

/** A card from the sender's side to the receiver. `stage` is the TCP stage it passes. */
const out = (start: number, label: string, stage: number, say: string[], land: Step[3] = {}): MapTrip =>
  trip(start, label, label, [
    ["app", 0.1],
    [`tcp.${stage}`, 0.7, say, { travel: 0.5, mark: "ok" }],
    ["net", 0.15, undefined, HOP],
    ["server", 0.5, undefined, { ...HOP, ...land }],
  ]);

/** An answer from the receiver back to the sender. */
const back = (start: number, label: string, say: string[], land: Step[3] = {}): MapTrip =>
  trip(
    start,
    label,
    label,
    [
      ["server", 0.1],
      ["net", 0.15, undefined, HOP],
      ["tcp.back", 0.6, say, { ...HOP, ...land }],
    ],
    [0, 3],
    "ok",
  );

const got = (count: number, cells: Record<string, string>): Step[3] => ({
  add: { server: { count } },
  set: { order: cells },
});

const trips: MapTrip[] = [
  out(0.4, "SYN", 0, ["n: Handshake 1 of 3. SYN: can we talk?", "f: TCP connects before it sends any data."]),
  back(3.2, "SYN-ACK", ["n: Handshake 2 of 3. SYN-ACK: yes, I hear you."]),
  out(5.6, "ACK", 0, ["n: Handshake 3 of 3. ACK: good. The connection is open."]),

  out(8.6, "piece 1", 1, ["n: The file is cut into pieces. This one is number 1."], got(1, { 0: "1" })),
  back(11.4, "got 1", ["n: The receiver confirms piece 1.", "f: Piece 1 arrived and was confirmed."]),

  trip(
    13.8,
    "piece 2",
    "piece 2",
    [
      ["app", 0.1],
      ["tcp.2", 0.7, "n: TCP keeps a copy of piece 2 until it is confirmed.", { travel: 0.5, push: { copies: "2" } }],
      [
        "net",
        1,
        "!: Piece 2 is lost in the network.",
        { ...HOP, tone: "bad", label: "lost", mark: "bad", set: { net: { status: "down", text: "dropped 2" } } },
      ],
    ],
    [0, 3],
  ),
  out(16, "piece 3", 1, ["n: Piece 3 is already on its way.", "f!: Piece 3 came early. TCP holds it: 2 is missing."], {
    set: { order: { 2: "wait" }, net: { status: "up", text: "" } },
  }),
  back(18.8, "got 1", ["!: The receiver still says: I only have up to 1."]),

  out(21.6, "piece 2", 2, ["n!: No confirmation for 2, so TCP sends its copy again.", "f!: TCP sends piece 2 again."], {
    add: { server: { count: 2 }, resends: { count: 1 } },
    set: { order: { 1: "2", 2: "3" } },
  }),
  back(24.6, "got 3", ["n: The receiver confirms everything up to 3.", "f: The app got 1, 2, 3. Nothing missing."], {
    pull: { copies: "2" },
  }),

  out(27.4, "FIN", 3, ["n: FIN: I have nothing more to send.", "f: Both sides close the connection."]),
  back(30.2, "FIN + ACK", ["n: The other side agrees and closes too."]),
  out(32.6, "ACK", 3, ["n: Last ACK. The connection is closed."]),
];

const map = makeMap({
  title: "TCP, from one piece to a lost packet",
  begin: "An app has a small file to send.",
  follow: "tcp",
  nodes: {
    app: { title: "Sender app", icon: "browser", show: [2, 3] },
    tcp: {
      title: "TCP (sender)",
      short: "TCP",
      icon: "shield",
      w: 368,
      show: [0, 3],
      body: {
        type: "stages",
        reply: "confirmations (ACK) come back",
        items: [
          { name: "Connect", note: "handshake" },
          { name: "Number", note: "1, 2, 3" },
          { name: "Resend", note: "if lost" },
          { name: "Close", note: "say bye" },
        ],
      },
    },
    hello: { title: "Handshake", icon: "key", body: { type: "fact", text: "3 messages" }, show: [1, 1] },
    seq: { title: "Numbers", icon: "page", body: { type: "fact", text: "for order" }, show: [1, 1] },
    copies: { title: "Not confirmed", icon: "timer", body: { type: "slots", size: 2 }, show: [1, 3] },
    bye: { title: "Goodbye", icon: "lock", body: { type: "fact", text: "FIN + ACK" }, show: [1, 1] },
    resends: { title: "Sent again", icon: "chart", body: { type: "count", unit: "pieces" }, show: [2, 3] },
    net: { title: "Network", icon: "route", body: { type: "fact", text: "can lose data" }, show: [2, 3] },
    server: { title: "Receiver", icon: "service", body: { type: "count", unit: "pieces" }, show: [2, 3] },
    order: { title: "App gets", icon: "storage", body: { type: "blocks", cols: 3, cells: ["", "", ""] }, show: [2, 3] },
  },
  wide: ["app", "hello seq|tcp|copies bye / _|tcp|copies resends", "net", "server|order"],
  tall: ["app / hello seq", "tcp", "copies bye / copies resends", "net", "server order*2"],
  gaps: [70, 40],
  links: ["app>tcp@3-4", "tcp>net", "net>server", "hello~tcp.0", "seq~tcp.1", "copies~tcp.2", "bye~tcp.3", "server~order"],
  trips,
  events: [at(36, "The file arrived complete and in order.")],
  levels: [
    {
      name: "One piece",
      short: "Piece",
      text: "TCP first connects. Then it numbers each piece, waits for a confirmation, and sends again if none comes.",
      parts: [
        { at: "tcp.0", name: "Connect", text: "SYN, SYN-ACK, ACK.", watch: "It happens before any data." },
        { at: "tcp.1", name: "Number", text: "Each piece gets a number.", watch: "The numbers put pieces back in order." },
        { at: "tcp.2", name: "Resend", text: "A lost piece is sent again.", watch: "Only the missing piece 2 comes here." },
        { at: "tcp.3", name: "Close", text: "Both sides say they are done.", watch: "It is the last thing that happens." },
      ],
    },
    {
      name: "Inside TCP",
      short: "TCP",
      adds: "Open it up",
      text: "TCP remembers things. It knows the next number, and keeps a copy of every piece that is not confirmed yet.",
      parts: [
        { at: ["hello", "tcp.0"], name: "Handshake", text: "Three messages open the line.", watch: "It costs one round trip." },
        { at: ["seq", "tcp.1"], name: "Numbers", text: "Real TCP numbers bytes.", watch: "We number pieces to keep it simple." },
        {
          at: ["copies", "tcp.2"],
          name: "Not confirmed",
          text: "Copies waiting for an ACK.",
          watch: "2 stays until it is confirmed.",
        },
        { at: ["bye", "tcp.3"], name: "Goodbye", text: "Each side closes with FIN.", watch: "The other side confirms it." },
      ],
    },
    {
      name: "Both ends",
      short: "Ends",
      adds: "Add the network",
      text: "Between the two apps is a network that can lose data. The receiving app never sees the mess: it gets the pieces in order.",
      parts: [
        { at: "net", name: "Network", text: "Routers may drop or delay packets.", watch: "It turns red when piece 2 is lost." },
        { at: "server", name: "Receiver", text: "Confirms what has arrived.", watch: "Its answers travel back to the sender." },
        { at: "order", name: "App gets", text: "Data given to the app.", watch: "Piece 3 waits until 2 is there." },
      ],
    },
    {
      name: "A lost packet",
      short: "Loss",
      adds: "Break it",
      text: "Nothing is missing at the end, but it takes longer. That is the price TCP pays: it waits for piece 2.",
      parts: [
        { at: "copies", name: "The copy", text: "Why TCP can send 2 again.", watch: "It is removed once 2 is confirmed." },
        { at: "resends", name: "Sent again", text: "Counts the repeats.", watch: "One lost piece means one repeat." },
        { at: "order", name: "Waiting", text: "Later data is held back.", watch: "This is called head-of-line blocking." },
      ],
    },
  ],
});

export const tcpWorkflow = detailed(map, "TCP", {
  "Connect": ["No SYN-ACK: retries, then a timeout.", "netstat shows SYN_SENT."],
  "Number": ["Without numbers, order could not be fixed.", "Wireshark shows sequence numbers."],
  "Resend": ["Many losses make the transfer slow.", "The operating system does it."],
  "Close": ["Unclosed connections use up server resources.", "netstat shows TIME_WAIT."],
  "Handshake": ["A slow network makes every new connection slow.", "Keep-alive reuses a connection."],
  "Numbers": ["Data past a gap has to wait.", "Sequence numbers in the TCP header."],
  "Not confirmed": ["A full window makes the sender stop and wait.", "The send buffer."],
  "Goodbye": ["A crash sends no FIN; timeouts clean up.", "close() on the socket."],
  "Network": ["Loss makes TCP slow down its sending.", "ping and traceroute."],
  "Receiver": ["If it is slow, TCP tells the sender to slow down.", "A web server’s socket."],
  "App gets": ["The app waits while a gap is open.", "recv() on the socket."],
  "The copy": ["No ACK after many tries: the connection breaks.", "The kernel send buffer."],
  "Sent again": ["A high count points to a bad link.", "netstat -s shows retransmits."],
  "Waiting": ["One loss delays everything behind it.", "HTTP/3 (QUIC) avoids it across streams."],
});
