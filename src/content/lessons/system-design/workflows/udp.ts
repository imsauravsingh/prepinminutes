import { at, detailed, makeMap, trip, type Step } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * UDP at four levels: four packets are just sent. Packet 2 is lost and stays lost, and packet 4 overtakes packet 3.
 * All timings are illustrative.
 */
const send = (start: number, label: string, say: string[], land: Step[3], slow = 0.6): MapTrip =>
  trip(start, label, label, [
    ["app", 0.1],
    ["udp.0", 0.4, undefined, { travel: 0.5 }],
    ["udp.1", 0.5, say, { travel: 0.3, mark: "ok" }],
    ["net", 0.15, undefined, { travel: 0.6 }],
    ["server", 0.6, undefined, { travel: slow, ...land }],
  ]);

const got = (cell: number, n: string): Step[3] => ({ add: { server: { count: 1 } }, set: { order: { [cell]: n } } });

const trips: MapTrip[] = [
  send(0.4, "packet 1", ["n: No handshake. Packet 1 just goes.", "f: UDP sends at once."], got(0, "1")),
  trip(4.2, "packet 2", "packet 2", [
    ["app", 0.1],
    ["udp.0", 0.4, undefined, { travel: 0.5 }],
    ["udp.1", 0.5, "n: Packet 2 goes. No copy is kept.", { travel: 0.3 }],
    [
      "net",
      1.2,
      "!: Packet 2 is lost. Nobody sends it again.",
      {
        travel: 0.6,
        tone: "bad",
        label: "lost",
        mark: "bad",
        add: { lost: { count: 1 } },
        set: { net: { status: "down", text: "dropped 2" } },
      },
    ],
  ]),
  // packet 3 takes a slower road, so packet 4 gets there first
  send(8.4, "packet 3", ["n: Packet 3 goes. It takes a slow road."], got(2, "3"), 4.2),
  send(9.8, "packet 4", ["n: Packet 4 goes right after it.", "f!: Packet 4 gets there before packet 3."], got(1, "4")),
  send(17, "packet 5", ["n: The sender never waits. It keeps the same pace.", "f: No goodbye either. It just stops."], {
    add: { server: { count: 1 } },
  }),
];

const map = makeMap({
  title: "UDP, from one packet to a lost one",
  begin: "A game sends the player’s position again and again.",
  follow: "udp",
  nodes: {
    app: { title: "Sender app", icon: "browser", show: [2, 3] },
    udp: {
      title: "UDP (sender)",
      short: "UDP",
      icon: "route",
      w: 300,
      show: [0, 3],
      body: {
        type: "stages",
        reply: "nothing comes back",
        items: [
          { name: "Label", note: "add port" },
          { name: "Send", note: "right now" },
          { name: "Forget", note: "no copy" },
        ],
      },
    },
    header: { title: "Header", icon: "page", body: { type: "fact", text: "8 bytes" }, show: [1, 1] },
    hello: { title: "Handshake", icon: "key", body: { type: "fact", text: "none" }, show: [1, 1] },
    copies: { title: "Copy kept", icon: "storage", body: { type: "fact", text: "none" }, show: [1, 1] },
    lost: { title: "Lost for good", icon: "chart", body: { type: "count", unit: "packets" }, show: [2, 3] },
    net: { title: "Network", icon: "route", body: { type: "fact", text: "can lose data" }, show: [2, 3] },
    server: { title: "Receiver", icon: "service", body: { type: "count", unit: "packets" }, show: [2, 3] },
    order: { title: "Arrival order", icon: "timer", body: { type: "blocks", cols: 3, cells: ["", "", ""] }, show: [2, 3] },
  },
  wide: ["app", "header hello|udp|copies / _|udp|lost", "net", "server|order"],
  tall: ["app / header hello", "udp", "copies / lost", "net", "server order*2"],
  gaps: [70, 40],
  links: ["app>udp@3-4", "udp>net", "net>server", "header~udp.0", "hello~udp.1", "copies~udp.2", "server~order"],
  trips,
  events: [at(21, "Done: one packet is missing, and the order was mixed.")],
  levels: [
    {
      name: "One packet",
      short: "Packet",
      text: "UDP adds a port number and sends. It does not connect, wait or check.",
      parts: [
        { at: "udp.0", name: "Label", text: "Adds which app should get it.", watch: "This is the port number." },
        { at: "udp.1", name: "Send", text: "Goes out at once.", watch: "No handshake comes first." },
        { at: "udp.2", name: "Forget", text: "UDP keeps nothing.", watch: "So it cannot send it again." },
      ],
    },
    {
      name: "Inside UDP",
      short: "UDP",
      adds: "Open it up",
      text: "There is very little inside. No handshake, no copies, no numbers for order. That is why it is quick.",
      parts: [
        { at: ["header", "udp.0"], name: "Header", text: "Only 8 bytes.", watch: "TCP needs 20 bytes or more." },
        { at: ["hello", "udp.1"], name: "Handshake", text: "There is none.", watch: "The first packet carries data." },
        { at: ["copies", "udp.2"], name: "Copy kept", text: "There is none.", watch: "A lost packet cannot be repeated." },
      ],
    },
    {
      name: "Both ends",
      short: "Ends",
      adds: "Add the network",
      text: "The receiving app gets each packet as it arrives. No answer goes back to the sender.",
      parts: [
        { at: "net", name: "Network", text: "Routers may drop or delay packets.", watch: "It turns red when packet 2 is lost." },
        { at: "server", name: "Receiver", text: "Takes what comes.", watch: "It sends no confirmation." },
        { at: "order", name: "Arrival order", text: "What the app saw, in order.", watch: "4 comes before 3." },
      ],
    },
    {
      name: "Loss stays lost",
      short: "Loss",
      adds: "Break it",
      text: "If order or loss matters, the app must handle it itself. A game simply uses the newest position.",
      parts: [
        { at: "lost", name: "Lost for good", text: "Nobody sends it again.", watch: "It counts packet 2." },
        { at: "order", name: "No order", text: "UDP does not sort packets.", watch: "The app sees 1, 4, 3." },
        {
          at: "net",
          name: "No slowing",
          text: "UDP alone does not slow down on loss.",
          watch: "Packet 5 goes at the same pace.",
        },
      ],
    },
  ],
});

export const udpWorkflow = detailed(map, "UDP", {
  "Label": ["No app on that port: the data is dropped.", "DNS uses port 53."],
  "Send": ["Sending too fast can flood the network.", "sendto() on a socket."],
  "Forget": ["A lost packet is gone unless the app resends.", "Voice calls skip the gap."],
  "Header": ["A bad checksum: the packet is dropped.", "Wireshark shows its 4 fields."],
  "Handshake": ["The sender cannot tell if anyone listens.", "A DNS query is sent directly."],
  "Copy kept": ["The app must keep its own copy if needed.", "QUIC does this over UDP."],
  "Network": ["Some firewalls block UDP.", "Video apps then fall back to TCP."],
  "Receiver": ["If it is slow, extra packets are dropped.", "A game server."],
  "Arrival order": ["Old data may arrive after new data.", "RTP adds its own numbers."],
  "Lost for good": ["A glitch in sound or picture.", "The app may conceal it."],
  "No order": ["The app may show stale positions.", "Games ignore older updates."],
  "No slowing": ["It can crowd out other traffic.", "QUIC adds congestion control."],
});
