import { at, detailed, makeMap, trip, type Step } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * TCP at four levels: placing an order in a food delivery app. Three messages go out, the middle one is lost, TCP sends it
 * again, and the order arrives complete, a little later. All timings are illustrative.
 */
const HOP = { travel: 0.6 };

/** A card from the phone to the Order Service. `stage` is the TCP stage it passes. */
const out = (start: number, label: string, stage: number, say: string[], land: Step[3] = {}, keep?: string): MapTrip =>
  trip(start, label, label, [
    ["app", 0.1],
    [`tcp.${stage}`, 0.7, say, { travel: 0.5, mark: "ok", ...(keep ? { push: { copies: keep } } : {}) }],
    ["net", 0.15, undefined, HOP],
    ["server", 0.5, undefined, { ...HOP, ...land }],
  ]);

/** An OK from the Order Service's side back to the phone. */
const back = (start: number, label: string, say: string[], land: Step[3] = {}, onTheWay: Step[3] = {}): MapTrip =>
  trip(
    start,
    label,
    label,
    [
      ["server", 0.1],
      ["net", 0.15, undefined, { ...HOP, ...onTheWay }],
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
  out(0.4, "hello?", 0, ["n: TCP first says hello to the other side.", "f: TCP connects before it sends the order."]),
  back(3.2, "hello!", ["n: The other side says hello back."]),
  out(5.6, "start", 0, ["n: Your phone answers once more. The connection is open."]),

  out(8.6, "2 biryani", 1, ["n: Message 1 is “2 biryani”. TCP marks it as first."], got(1, { 0: "biryani" }), "biryani"),
  back(11.4, "got 1", ["n: The other side says OK: message 1 arrived.", "f: “2 biryani” arrived and got an OK."], {
    pull: { copies: "biryani" },
  }),

  trip(
    13.8,
    "home address",
    "home address",
    [
      ["app", 0.1],
      ["tcp.1", 0.7, "n: Message 2 is “home address”. TCP keeps a copy.", { travel: 0.5, push: { copies: "address" } }],
      [
        "net",
        1,
        "!: “home address” is lost on the internet.",
        { ...HOP, tone: "bad", label: "lost", mark: "bad", set: { net: { status: "down" } } },
      ],
    ],
    [0, 3],
  ),
  out(
    16,
    "pay ₹500",
    1,
    ["n: Message 3, “pay ₹500”, is already on its way.", "f!: “pay ₹500” came early. TCP holds it: the address is missing."],
    { set: { order: { 2: "wait" }, net: { status: "up" } } },
    "₹500",
  ),
  back(18.8, "got 1", ["!: The other side still says: I only have message 1."]),

  out(21.6, "home address", 3, ["n!: No OK for the address, so TCP sends it again.", "f!: TCP sends the address again."], {
    add: { server: { count: 2 }, resends: { count: 1 } },
    set: { order: { 1: "address", 2: "₹500" } },
  }),
  back(
    24.6,
    "got all 3",
    ["n: OK for all three. The order is complete.", "f: The order arrived complete and in order."],
    { pull: { copies: "₹500" } },
    { pull: { copies: "address" } },
  ),

  trip(
    27.6,
    "pay ₹500",
    "pay ₹500",
    [
      ["server", 0.3, "f: Order Service asks Payment Service to take ₹500."],
      ["pay", 1.2, "f: This call between services rides on TCP too.", { travel: 1, set: { pay: { text: "₹500 paid" } } }],
    ],
    [2, 3],
  ),
];

const map = makeMap({
  title: "TCP, placing a food order",
  manual: true,
  begin: "You tap “Place order” in a food delivery app.",
  follow: "tcp",
  nodes: {
    app: { title: "Your Phone", icon: "phone", show: [2, 3] },
    tcp: {
      title: "TCP (on your phone)",
      short: "TCP",
      icon: "shield",
      w: 460,
      show: [0, 3],
      body: {
        type: "stages",
        reply: "OK messages come back",
        items: [
          { name: "Connect", note: "say hello" },
          { name: "Number", note: "1, 2, 3" },
          { name: "Confirm", note: "wait for OK" },
          { name: "Resend", note: "if no OK" },
        ],
      },
    },
    hello: { title: "Hello first", icon: "key", w: 112, body: { type: "fact", text: "3 messages" }, show: [1, 1] },
    seq: { title: "Order mark", icon: "page", w: 112, body: { type: "fact", text: "1, 2, 3" }, show: [1, 1] },
    ok: { title: "OK comes back", icon: "event", w: 112, body: { type: "fact", text: "“got it”" }, show: [1, 1] },
    copies: { title: "Waiting for OK", short: "No OK yet", icon: "timer", w: 140, body: { type: "slots", size: 2 }, show: [1, 3] },
    resends: { title: "Sent again", icon: "chart", body: { type: "count", unit: "resent" }, show: [2, 3] },
    net: { title: "Internet", icon: "route", body: { type: "fact", text: "can lose data" }, show: [2, 3] },
    server: { title: "Order Service", icon: "service", body: { type: "count", unit: "received" }, show: [2, 3] },
    order: {
      title: "Your order",
      icon: "storage",
      w: 230,
      body: { type: "blocks", cols: 3, cells: ["", "", ""] },
      show: [2, 3],
    },
    pay: { title: "Payment Service", short: "Payment", icon: "lock", body: { type: "fact", text: "takes money" }, show: [2, 3] },
  },
  wide: ["app", "_|tcp|hello seq ok copies", "_|net|resends", "order|server|pay"],
  tall: ["app / hello seq", "tcp", "ok copies / resends copies", "net", "server order*2", "pay _*2"],
  gaps: [70, 40],
  links: [
    "app>tcp@3-4",
    "tcp>net",
    "net>server",
    "server>pay",
    "hello~tcp.0",
    "seq~tcp.1",
    "ok~tcp.2",
    "copies~tcp.3",
    "server~order",
  ],
  trips,
  events: [at(31, "Order placed and paid. The lost message only made it a little late.")],
  talks: [
    { t: 0, at: "tcp" },
    { t: 1, at: "tcp" },
    { t: 4.65, at: "tcp" },
    { t: 6.2, at: "tcp" },
    { t: 9.2, at: "copies" },
    { t: 12.85, at: "tcp" },
    { t: 14.4, at: "copies" },
    { t: 15.6, at: "net" },
    { t: 16.6, at: "tcp" },
    { t: 20.25, at: "tcp" },
    { t: 22.2, at: "copies" },
    { t: 26.05, at: "tcp" },
    { t: 27.6, at: "server" },
    { t: 28.9, at: "pay" },
    { t: 31, at: "tcp" },
  ],
  levels: [
    {
      name: "One order",
      short: "Order",
      text: "TCP connects, numbers your messages, waits for an OK, and sends again if no OK comes.",
      notes: ["With UDP here: a lost address would never come again."],
      parts: [
        { at: "tcp.0", name: "Connect", text: "Your phone and the server say hello.", watch: "It happens before the order." },
        {
          at: "tcp.1",
          name: "Number",
          text: "Marks which message is first, second, third.",
          watch: "TCP really numbers bytes; we number messages to keep it simple.",
        },
        {
          at: "tcp.2",
          name: "Confirm",
          text: "The other side says OK for what arrived.",
          watch: "No OK means: not sure it got there.",
        },
        { at: "tcp.3", name: "Resend", text: "Sends the missing message again.", watch: "Here it is the home address." },
      ],
    },
    {
      name: "Inside TCP",
      short: "TCP",
      adds: "Open it up",
      text: "TCP remembers what it sent. It keeps a copy of each message until the OK comes back.",
      notes: ["With UDP here: no copy is kept, so nothing can be sent again."],
      parts: [
        {
          at: ["hello", "tcp.0"],
          name: "Hello first",
          text: "Three short messages open the connection.",
          watch: "Your order waits for this.",
        },
        {
          at: ["seq", "tcp.1"],
          name: "Order mark",
          text: "Lets the other side put messages in order.",
          watch: "A gap in the marks shows a loss.",
        },
        {
          at: ["ok", "tcp.2"],
          name: "OK comes back",
          text: "It says how much has arrived, with no gaps.",
          watch: "“got 1” repeats while 2 is missing.",
        },
        {
          at: ["copies", "tcp.3"],
          name: "Waiting for OK",
          text: "Holds what has no OK yet.",
          watch: "The address stays here until it arrives.",
        },
      ],
    },
    {
      name: "The services",
      short: "Services",
      adds: "Add the services",
      text: "Your order crosses the internet to the Order Service. When it is complete, the Order Service asks the Payment Service for ₹500.",
      notes: ["With UDP here: the order could reach the service with no address."],
      parts: [
        { at: "app", name: "Your Phone", text: "Sends the three parts of your order.", watch: "The app waits for the answer." },
        {
          at: "net",
          name: "Internet",
          text: "Carries the messages. It may drop or delay them.",
          watch: "It turns red when the address is lost.",
        },
        {
          at: "server",
          name: "Order Service",
          text: "Takes the order, in the right sequence.",
          watch: "It reads “pay ₹500” only after the address.",
        },
        {
          at: "pay",
          name: "Payment Service",
          text: "Takes ₹500 when the Order Service asks.",
          watch: "Services usually talk over TCP too.",
        },
      ],
    },
    {
      name: "A lost message",
      short: "Loss",
      adds: "Break it",
      text: "The order still arrives complete, only a little later. “pay ₹500” has to wait behind the address.",
      notes: ["With UDP here: faster, but the address would be gone."],
      parts: [
        {
          at: "copies",
          name: "Kept copy",
          text: "This is why TCP can send the address again.",
          watch: "It is removed once the OK comes.",
        },
        { at: "resends", name: "Sent again", text: "Only the lost message goes again.", watch: "One loss, one resend here." },
        {
          at: "order",
          name: "Held back",
          text: "“pay ₹500” arrived but is not handed over yet.",
          watch: "This is called head-of-line blocking.",
        },
      ],
    },
  ],
});

export const tcpWorkflow = detailed(map, "Placing an order: TCP", {
  Connect: ["A lost hello is sent again, so ordering starts late.", "netstat shows SYN_SENT."],
  Number: ["Data after a gap has to wait.", "Sequence numbers in Wireshark."],
  Confirm: ["A lost OK is covered by a later OK, or a resend.", "ACK in Wireshark."],
  Resend: ["Many losses make ordering slow; it may time out.", "The phone’s operating system does it."],
  "Hello first": ["On a slow network, every new connection is slow.", "Keep-alive reuses a connection."],
  "Order mark": ["A missing mark stops later data from moving on.", "The TCP header."],
  "OK comes back": ["A slow OK makes TCP wait, then send again.", "ACK in Wireshark."],
  "Waiting for OK": ["If it fills up, TCP stops and waits.", "The send buffer."],
  "Your Phone": ["On weak signal the order spins longer.", "The app shows “Placing order…”."],
  Internet: ["A lost packet means a resend, so a delay.", "ping and traceroute."],
  "Order Service": ["If it is slow, you wait for “Order placed”.", "An HTTP service."],
  "Payment Service": ["If it is slow or lost for too long, retry with the same order ID.", "A payment API."],
  "Kept copy": ["After many failed tries, the connection breaks.", "The kernel send buffer."],
  "Sent again": ["A high count points to a bad network.", "netstat -s shows retransmits."],
  "Held back": ["One lost message delays all behind it.", "HTTP/3 (QUIC) avoids it across streams."],
});
